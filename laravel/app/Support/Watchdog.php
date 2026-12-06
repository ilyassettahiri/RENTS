<?php

namespace App\Support;

use App\Mail\AdminNoticeMail;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

/**
 * Emails the super-admins when something behind the website stops while the site itself still
 * answers. On 2026-12-05 the scheduler and the queue workers were down for 14 hours, unnoticed.
 * - The scheduler (cron) has stopped: booking statuses no longer change, no reminders, morning
 *   email or off-server backup copies.
 * - The queue workers have stopped: booking, reminder and cancellation emails wait in the queue.
 * - Migration files copied to the server were still not run 10 minutes later: pages and actions
 *   using the new tables or columns fail.
 * Same heartbeat rules as GET /api/v2/health (App\Support\Heartbeat).
 *
 * Runs after a web request has been answered (AppServiceProvider, app()->terminating), at most
 * every 5 minutes, on production only. Sent at once, not through the queue (it may be the broken
 * part). One email per problem, a reminder every 6 hours while it lasts, then a "back to normal"
 * email. The state lives in the cache: a deploy (optimize:clear) can repeat an alert or skip a
 * "back to normal" email. It can't report the whole server being down: that needs an outside
 * monitor on /api/v2/health.
 */
class Watchdog
{
    public const CHECK_EVERY_SECONDS = 300;
    public const REMIND_AFTER_HOURS = 6;
    public const MIGRATIONS_GRACE_MINUTES = 10;

    private const PROBLEMS = ['scheduler', 'queue', 'migrations'];
    private const LINK = 'https://admin.rents.ma/dashboard';

    /** Tests: true / false forces it on / off. null: production web requests only. */
    public static ?bool $enabled = null;

    /** Tests: folder of the migration files (database/migrations otherwise). */
    public static ?string $migrationsPath = null;

    /** Called once the response has been sent. Never throws: the next check tries again. */
    public static function afterRequest(): void
    {
        try {
            $on = self::$enabled ?? (app()->isProduction() && !app()->runningInConsole());
            if (!$on || !Cache::add('watchdog:checked', true, self::CHECK_EVERY_SECONDS)) {
                return;
            }
            self::check();
        } catch (\Throwable $e) {
            Log::warning('Watchdog check failed: ' . $e->getMessage());
        }
    }

    /**
     * Compares what is wrong now with what was already reported, and emails the difference.
     *
     * @return array<string, array> the problems found now
     */
    public static function check(): array
    {
        $now = now()->getTimestamp();
        $found = self::problems($now);

        foreach (self::PROBLEMS as $problem) {
            // The queue's heartbeat is a job the scheduler sends: while the scheduler is down, the
            // queue can't be judged, so its state stays as it was (no alert, no "back to normal").
            if ($problem === 'queue' && isset($found['scheduler'])) {
                continue;
            }
            $key = "watchdog:open:{$problem}";
            $open = Cache::get($key);

            if (isset($found[$problem])) {
                if (!$open) {
                    $info = $found[$problem] + ['since' => null];
                    self::notify($problem, 'alert', $info, $now);
                    Cache::forever($key, ['since' => $info['since'], 'alerted_at' => $now]);
                } elseif ($now - $open['alerted_at'] >= self::REMIND_AFTER_HOURS * 3600) {
                    self::notify($problem, 'reminder', ['since' => $open['since']] + $found[$problem], $now);
                    Cache::forever($key, ['alerted_at' => $now] + $open);
                }
            } elseif ($open) {
                self::notify($problem, 'recovered', ['since' => $open['since']], $now);
                Cache::forget($key);
            }
        }

        return $found;
    }

    /** Migration files of database/migrations that the database hasn't run (as in migrate:status). */
    public static function pendingMigrations(): array
    {
        $migrator = app('migrator');
        if (!$migrator->repositoryExists()) {
            return [];
        }
        $files = array_keys($migrator->getMigrationFiles([self::$migrationsPath ?? database_path('migrations')]));

        return array_values(array_diff($files, $migrator->getRepository()->getRan()));
    }

    private static function problems(int $now): array
    {
        $found = [];
        if (!Heartbeat::fresh(Heartbeat::SCHEDULER)) {
            $found['scheduler'] = ['since' => self::lastBeat(Heartbeat::SCHEDULER, $now)];
        } elseif (!Heartbeat::fresh(Heartbeat::QUEUE)) {
            $found['queue'] = ['since' => self::lastBeat(Heartbeat::QUEUE, $now)];
        }

        // A deploy copies the files first and runs migrate a moment later: only report migrations
        // still waiting 10 minutes after they were first seen.
        $pending = self::pendingMigrations();
        if ($pending) {
            $seen = Cache::get('watchdog:migrations-seen');
            if (!$seen) {
                Cache::forever('watchdog:migrations-seen', $seen = $now);
            }
            if ($now - $seen >= self::MIGRATIONS_GRACE_MINUTES * 60) {
                $found['migrations'] = ['since' => $seen, 'names' => $pending];
            }
        } else {
            Cache::forget('watchdog:migrations-seen');
        }

        return $found;
    }

    /** Time of the last heartbeat; null when there has never been one. */
    private static function lastBeat(string $name, int $now): ?int
    {
        $age = Heartbeat::age($name);

        return $age === null ? null : $now - $age;
    }

    private static function notify(string $problem, string $kind, array $info, int $now): void
    {
        $admins = User::role('super-admin')->whereNotNull('email')->get();
        $sent = 0;
        foreach ($admins as $admin) {
            $lang = $admin->sellerLocale() === 'en' ? 'en' : 'fr';
            [$subject, $text] = self::message($problem, $kind, $info, $now, $lang);
            try {
                Mail::to($admin->email)->sendNow(new AdminNoticeMail($subject, $text, self::LINK, $lang));
                $sent++;
            } catch (\Throwable $e) {
                Log::warning("Watchdog: {$problem} {$kind} email to super-admin #{$admin->id} failed: " . $e->getMessage());
            }
        }
        if ($admins->isNotEmpty() && $sent === 0) {
            // nothing went out: not recorded as reported, so the next check tries again
            throw new \RuntimeException("no {$problem} {$kind} email could be sent");
        }
        Log::log($kind === 'recovered' ? 'info' : 'warning', "Watchdog: {$problem} {$kind}, emailed {$sent} super-admin(s)");
    }

    /** @return array{0: string, 1: string} subject and text */
    private static function message(string $problem, string $kind, array $info, int $now, string $lang): array
    {
        $fr = $lang === 'fr';
        $since = $info['since'] ?? null;
        $for = $since !== null ? self::duration($now - $since, $fr) : null;
        $at = $since !== null
            ? Carbon::createFromTimestamp($since)->setTimezone('Africa/Casablanca')->format('d/m H:i') . ($fr ? ' heure du Maroc' : ' Morocco time')
            : null;

        if ($kind === 'recovered') {
            return match ($problem) {
                'scheduler' => $fr
                    ? ['Rétabli : le planificateur tourne de nouveau', "Le planificateur tourne de nouveau" . ($for ? " (arrêté pendant environ {$for})" : '') . ".\n\nLes tâches quotidiennes manquées pendant l'arrêt ne sont pas rattrapées automatiquement (liste : php artisan schedule:list)."]
                    : ['Back to normal: the scheduler runs again', "The scheduler runs again" . ($for ? " (stopped for about {$for})" : '') . ".\n\nDaily tasks missed while it was stopped are not caught up automatically (list: php artisan schedule:list)."],
                'queue' => $fr
                    ? ["Rétabli : la file d'attente tourne de nouveau", "Les workers traitent de nouveau la file d'attente" . ($for ? " (arrêtés pendant environ {$for})" : '') . " : les emails en attente partent maintenant."]
                    : ['Back to normal: the queue runs again', "The queue workers process the queue again" . ($for ? " (stopped for about {$for})" : '') . ": waiting emails are going out now."],
                default => $fr
                    ? ['Rétabli : migrations lancées', 'Toutes les migrations du serveur ont été lancées.']
                    : ['Back to normal: migrations run', 'All migrations on the server have been run.'],
            };
        }

        $lastSignal = $fr
            ? ($at ? "depuis {$for} (dernier signal : {$at})" : '(aucun signal enregistré)')
            : ($at ? "for {$for} (last signal: {$at})" : '(no signal recorded)');

        [$subject, $text] = match ($problem) {
            'scheduler' => $fr
                ? ['le planificateur est arrêté', "Le planificateur (la tâche cron qui lance les commandes chaque minute) ne tourne plus {$lastSignal}.\n\nTant qu'il est arrêté, les réservations ne changent plus de statut, et ni les rappels, ni l'email du matin, ni les copies des sauvegardes hors du serveur ne partent.\n\nLe site, lui, répond normalement : ce message vient de lui.\n\nÀ lancer sur le serveur pour voir l'erreur :\ncd /var/www/RENTS/laravel && sudo -u www-data php artisan schedule:run\nSans erreur, vérifiez la ligne cron de www-data : crontab -u www-data -l"]
                : ['the scheduler has stopped', "The scheduler (the cron task that runs the commands every minute) hasn't run {$lastSignal}.\n\nWhile it is stopped, booking statuses don't change, and no reminders, morning email or off-server backup copies go out.\n\nThe website itself answers normally: this message comes from it.\n\nRun this on the server to see the error:\ncd /var/www/RENTS/laravel && sudo -u www-data php artisan schedule:run\nIf there is no error, check www-data's cron line: crontab -u www-data -l"],
            'queue' => $fr
                ? ["les emails ne partent plus (file d'attente arrêtée)", "Les workers de la file d'attente (supervisor « rents-worker ») ne traitent plus rien {$lastSignal}.\n\nLes emails de réservation, de rappel et d'annulation attendent dans la file : ils partiront dès que les workers redémarreront.\n\nSur le serveur :\nsupervisorctl status\nSi rents-worker est FATAL ou STOPPED : supervisorctl start rents-worker:*\n(après des plantages répétés, supervisor ne les relance plus tout seul)"]
                : ['emails are not going out (queue stopped)', "The queue workers (supervisor \"rents-worker\") haven't processed anything {$lastSignal}.\n\nBooking, reminder and cancellation emails are waiting in the queue: they go out as soon as the workers restart.\n\nOn the server:\nsupervisorctl status\nIf rents-worker is FATAL or STOPPED: supervisorctl start rents-worker:*\n(after repeated crashes, supervisor stops restarting them by itself)"],
            default => (function () use ($info, $fr, $for) {
                $names = $info['names'] ?? [];
                $list = '- ' . implode("\n- ", $names);
                $n = count($names);

                $waiting = $fr
                    ? ($n === 1 ? "1 migration n'a pas été lancée" : "{$n} migrations n'ont pas été lancées")
                    : ($n === 1 ? "1 migration hasn't been run" : "{$n} migrations haven't been run");

                return $fr
                    ? ['migrations à lancer sur le serveur', "Du nouveau code est sur le serveur, mais {$waiting} (en attente depuis au moins {$for}) :\n{$list}\n\nLes pages et actions qui utilisent ces nouvelles tables ou colonnes peuvent échouer.\n\nSur le serveur :\ncd /var/www/RENTS/laravel && php artisan migrate --force"]
                    : ['migrations to run on the server', "New code is on the server, but {$waiting} (waiting for at least {$for}):\n{$list}\n\nPages and actions that use these new tables or columns may fail.\n\nOn the server:\ncd /var/www/RENTS/laravel && php artisan migrate --force"];
            })(),
        };

        $prefix = $kind === 'reminder' ? ($fr ? 'Rappel : ' : 'Reminder: ') : ($fr ? 'Alerte : ' : 'Alert: ');

        return [$prefix . $subject, $text];
    }

    /** "20 min", "3 h 05", "2 jours" */
    private static function duration(int $seconds, bool $fr): string
    {
        $minutes = intdiv(max(0, $seconds), 60);
        if ($minutes < 60) {
            return $minutes . ' min';
        }
        $hours = intdiv($minutes, 60);
        if ($hours < 48) {
            return $hours . ' h' . ($minutes % 60 ? ' ' . str_pad((string) ($minutes % 60), 2, '0', STR_PAD_LEFT) : '');
        }

        return intdiv($hours, 24) . ($fr ? ' jours' : ' days');
    }
}
