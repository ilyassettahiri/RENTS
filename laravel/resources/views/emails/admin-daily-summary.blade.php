<!DOCTYPE html>
<html lang="{{ ($lang ?? 'fr') === 'fr' ? 'fr' : 'en' }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>RENTS.ma</title>
    <style>
        body {
            font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
            background-color: #f4f7f6;
            margin: 0;
            padding: 0;
            color: #333333;
        }
        .container {
            max-width: 600px;
            margin: 30px auto;
            background: #ffffff;
            border-radius: 12px;
            overflow: hidden;
            box-shadow: 0 4px 15px rgba(0,0,0,0.05);
        }
        .header {
            background-color: #1e90ff;
            padding: 25px 30px;
            text-align: center;
        }
        .header h1 {
            color: #ffffff;
            margin: 0;
            font-size: 24px;
            font-weight: 700;
        }
        .header h1 span {
            color: #2563eb;
        }
        .content {
            padding: 35px 30px;
        }
        .badge-new {
            display: inline-block;
            background-color: #dcfce7;
            color: #15803d;
            padding: 6px 14px;
            border-radius: 20px;
            font-size: 13px;
            font-weight: bold;
            margin-bottom: 20px;
        }
        .details-box {
            background-color: #f8fafc;
            border: 1px solid #e2e8f0;
            border-radius: 8px;
            padding: 20px;
            margin: 20px 0;
        }
        .details-row {
            display: flex;
            justify-content: space-between;
            margin-bottom: 10px;
            font-size: 14px;
        }
        .details-row:last-child {
            margin-bottom: 0;
        }
        .label {
            color: #64748b;
            font-weight: 500;
        }
        .value {
            color: #0f172a;
            font-weight: 600;
        }
        .btn-wrapper {
            text-align: center;
            margin: 30px 0 10px;
        }
        .btn {
            background-color: #2563eb;
            color: #ffffff !important;
            padding: 12px 28px;
            text-decoration: none;
            font-weight: bold;
            border-radius: 8px;
            display: inline-block;
            font-size: 15px;
        }
        .footer {
            background-color: #f8fafc;
            padding: 20px;
            text-align: center;
            font-size: 12px;
            color: #9ca3af;
            border-top: 1px solid #e5e7eb;
        }
        .badge-ok { display:inline-block; background:#dcfce7; color:#15803d; padding:6px 14px; border-radius:20px; font-size:13px; font-weight:bold; margin-bottom:20px; }
        .badge-bad { display:inline-block; background:#fef2f2; color:#dc2626; padding:6px 14px; border-radius:20px; font-size:13px; font-weight:bold; margin-bottom:20px; }
        .reason-box { background:#fef2f2; border-left:4px solid #dc2626; border-radius:0 8px 8px 0; padding:16px 20px; margin:20px 0; color:#991b1b; font-size:14px; line-height:1.5; }
            .section { margin: 24px 0 8px; font-size: 16px; font-weight: 700; color: #0f172a; }
        .item { font-size: 14px; padding: 6px 0; border-bottom: 1px solid #f1f5f9; }
        .item a { color: #2563eb; text-decoration: none; }
        .muted { color: #64748b; font-size: 13px; }
        .stats td { padding: 6px 10px 6px 0; font-size: 14px; }
        .stats td.v { font-weight: 700; text-align: right; }
    </style>
</head>
<body>
    @php
        $fr = ($lang ?? 'fr') === 'fr';
        $tr = fn ($en, $frText) => $fr ? $frText : $en;
        $a = $summary['action']; $y = $summary['yesterday']; $sec = $summary['security'];
        $admin = 'https://admin.rents.ma/dashboard';
        $dh = fn ($v) => number_format((float) $v, 0, ',', ' ') . ' DH';
        // "5 December at 04:15 UTC" (times are stored in UTC)
        $utcTime = fn ($t) => \Illuminate\Support\Carbon::parse($t)->locale($fr ? 'fr' : 'en')->translatedFormat('j F') . ' ' . $tr('at', 'à') . ' ' . \Illuminate\Support\Carbon::parse($t)->format('H:i') . ' UTC';
    @endphp
    <div class="container">
        <div class="header"><h1>RENTS</h1></div>
        <div class="content">
            <h2 style="margin-top:0;">{{ $tr('Daily summary', 'Résumé du jour') }}</h2>
            <p class="muted">{{ \Illuminate\Support\Carbon::parse($summary['day'])->locale($fr ? 'fr' : 'en')->translatedFormat('l j F Y') }}</p>

            @if(count($a['reports'] ?? []) || count($a['documents'] ?? []) || count($a['receipts'] ?? []) || count($a['pending']) || count($a['ending']) || count($a['overdue']) || count($a['hidden']) || count($a['low_reviews']) || count($a['dates_ending'] ?? []))
            <div class="section">{{ $tr('Needs action', 'À traiter') }}</div>
            @foreach($a['reports'] ?? [] as $r)
                <div class="item">{{ $tr('Problem reported:', 'Signalement :') }} <a href="{{ $admin }}/reports/">{{ $r['name'] ?: $tr('a company', 'une société') }}</a> <span class="muted">{{ $fr ? (\App\Models\Report::LABELS_FR[$r['reason']] ?? $r['reason']) : str_replace('_', ' ', $r['reason']) }} · {{ $tr('since', 'depuis le') }} {{ $r['since'] }}</span></div>
            @endforeach
            @foreach($a['documents'] ?? [] as $d)
                <div class="item">{{ $tr('Documents to review:', 'Documents à vérifier :') }} <a href="{{ $admin }}/companies/{{ $d['id'] }}/">{{ $d['name'] ?: $tr('Unnamed store', 'Boutique sans nom') }}</a> <span class="muted">{{ $d['documents'] }} {{ $tr('document(s)', 'document(s)') }} · {{ $tr('since', 'depuis le') }} {{ $d['since'] }}</span></div>
            @endforeach
            @foreach($a['receipts'] ?? [] as $r)
                <div class="item">{{ $tr('Payment to confirm:', 'Paiement à confirmer :') }} <a href="{{ $admin }}/payments/">{{ $r['name'] }}</a> <span class="muted">{{ $dh($r['amount']) }} · {{ $r['months'] }} {{ $tr('month(s)', 'mois') }}</span></div>
            @endforeach
            @foreach($a['pending'] as $s)
                <div class="item">{{ $tr('Waiting for review:', 'En attente de validation :') }} <a href="{{ $admin }}/companies/{{ $s['id'] }}/">{{ $s['name'] ?: $tr('Unnamed store', 'Boutique sans nom') }}</a> <span class="muted">{{ $s['city'] }} · {{ $tr('since', 'depuis le') }} {{ $s['since'] }}</span></div>
            @endforeach
            @foreach($a['hidden'] as $s)
                <div class="item">{{ $tr('Unpaid, listings hidden:', 'Impayé, annonces masquées :') }} <a href="{{ $admin }}/companies/{{ $s['id'] }}/">{{ $s['name'] }}</a> <span class="muted">{{ $tr('ended', 'terminé le') }} {{ $s['ends_at'] }}</span></div>
            @endforeach
            @foreach($a['overdue'] as $s)
                <div class="item">{{ $tr('Payment due:', 'Paiement en retard :') }} <a href="{{ $admin }}/companies/{{ $s['id'] }}/">{{ $s['name'] }}</a> <span class="muted">{{ $tr('ended', 'terminé le') }} {{ $s['ends_at'] }}</span></div>
            @endforeach
            @foreach($a['ending'] as $s)
                <div class="item">{{ $tr('Ends soon:', 'Se termine bientôt :') }} <a href="{{ $admin }}/companies/{{ $s['id'] }}/">{{ $s['name'] }}</a> <span class="muted">{{ $s['ends_at'] }}</span></div>
            @endforeach
            @foreach($a['dates_ending'] ?? [] as $l)
                @php($when = $l['days_left'] === 0 ? $tr('today', "aujourd'hui") : ($l['days_left'] === 1 ? $tr('tomorrow', 'demain') : $tr("in {$l['days_left']} days", "dans {$l['days_left']} jours")))
                <div class="item">{{ $tr('Booking dates end:', 'Fin des dates de réservation :') }} <a href="{{ $admin }}/companies/{{ $l['store_id'] }}/">{{ $l['title'] ?: $tr('a listing', 'une annonce') }}</a> <span class="muted">{{ $l['store'] }} · {{ $l['enddate'] }} ({{ $when }})</span></div>
            @endforeach
            @foreach($a['low_reviews'] as $r)
                <div class="item">{{ str_repeat('★', $r['rating']) }} {{ $tr('review on', 'avis sur') }} <a href="{{ $admin }}/reviews/">{{ $r['listing'] ?: $tr('a listing', 'une annonce') }}</a> <span class="muted">{{ $r['store'] }}</span><br><span class="muted">“{{ $r['text'] }}”</span></div>
            @endforeach
            @endif

            <div class="section">{{ $tr('Yesterday on RENTS.ma', 'Hier sur RENTS.ma') }}</div>
            <table class="stats">
                <tr><td>{{ $tr('New bookings', 'Nouvelles réservations') }}</td><td class="v"><a href="{{ $admin }}/bookings/">{{ $y['bookings'] }}</a> · {{ $dh($y['booking_value']) }}</td></tr>
                <tr><td>{{ $tr('Cancellations', 'Annulations') }}</td><td class="v">{{ $y['cancellations'] }}</td></tr>
                <tr><td>{{ $tr('New customers', 'Nouveaux clients') }}</td><td class="v"><a href="{{ $admin }}/customers/">{{ $y['new_customers'] }}</a></td></tr>
                <tr><td>{{ $tr('New store accounts', 'Nouveaux comptes partenaires') }}</td><td class="v"><a href="{{ $admin }}/sellers/">{{ $y['new_sellers'] }}</a></td></tr>
                <tr><td>{{ $tr('New listings', 'Nouvelles annonces') }}</td><td class="v"><a href="{{ $admin }}/listings/">{{ $y['new_listings'] }}</a></td></tr>
                <tr><td>{{ $tr('Subscription payments', 'Paiements d\'abonnement') }}</td><td class="v"><a href="{{ $admin }}/payments/">{{ $y['payments'] }}</a> · {{ $dh($y['payments_amount']) }}</td></tr>
            </table>

            @if(count($sec['failed']) || $sec['blocked'])
            <div class="section">{{ $tr('Security', 'Sécurité') }}</div>
            @foreach($sec['failed'] as $f)
                <div class="item">{{ $f['attempts'] }} {{ $tr('failed sign-ins on', 'connexions échouées sur') }} {{ $f['name'] ?: $f['email'] }} <span class="muted">({{ $f['ips'] }} IP)</span></div>
            @endforeach
            @if($sec['blocked'])
                <div class="item">{{ $sec['blocked'] }} {{ $tr('sign-in attempts by suspended accounts', 'tentatives de connexion de comptes suspendus') }}</div>
            @endif
            <p class="muted"><a href="{{ $admin }}/activity/">{{ $tr('See the activity', "Voir l'activité") }}</a></p>
            @endif

            @php($sys = $summary['system'] ?? ['failed_jobs' => [], 'failed_total' => 0, 'queue_waiting' => 0, 'queue_stuck' => false])
            @if($sys['failed_total'] || $sys['queue_stuck'])
            <div class="section">{{ $tr('Emails and background tasks', 'E-mails et tâches automatiques') }}</div>
            @if($sys['failed_total'])
                <div class="item">{{ $sys['failed_total'] }} {{ $tr('failed (not sent):', 'en échec (non envoyés) :') }}
                    @foreach($sys['failed_jobs'] as $j){{ $loop->first ? '' : ', ' }}{{ $j['job'] }} × {{ $j['count'] }}@endforeach
                </div>
            @endif
            @if($sys['queue_stuck'])
                <div class="item">{{ $sys['queue_waiting'] < 0
                    ? $tr('The queue could not be reached: emails may not be going out.', "La file d'attente est injoignable : les e-mails ne partent peut-être pas.")
                    : $sys['queue_waiting'] . ' ' . $tr('emails or tasks still waiting: the queue worker may be stopped.', "e-mails ou tâches encore en attente : le traitement de la file est peut-être arrêté.") }}</div>
            @endif
            <p class="muted">{{ $tr('On the server: php artisan queue:failed to see them, php artisan queue:retry all to send them again.', 'Sur le serveur : php artisan queue:failed pour les voir, php artisan queue:retry all pour les renvoyer.') }}</p>
            @endif

            @php($errs = $sys['errors'] ?? null)
            @if($errs && $errs['total'])
            <div class="section">{{ $tr('Server errors', 'Erreurs du serveur') }} ({{ $errs['total'] }})</div>
            @foreach($errs['groups'] as $g)
                <div class="item">{{ $g['count'] }} × {{ $g['message'] !== '' ? $g['message'] : $tr('(no message)', '(sans message)') }}
                    <span class="muted">· {{ $g['class'] ?: $g['level'] }} · {{ $tr('last at', 'dernière à') }} {{ substr($g['last_at'], 11, 5) }} UTC</span></div>
            @endforeach
            @if($errs['more'])
                <div class="item muted">{{ $tr('and ' . $errs['more'] . ' other kind(s) of error', 'et ' . $errs['more'] . " autre(s) type(s) d'erreur") }}</div>
            @endif
            <p class="muted">{{ $tr('Details on the server, in storage/logs/laravel.log (search for the time).', "Détails sur le serveur, dans storage/logs/laravel.log (cherchez l'heure).") }}</p>
            @endif

            @php($bk = $sys['backup'] ?? null)
            @if($bk)
            <div class="section">{{ $tr('Database backup', 'Sauvegarde de la base de données') }}</div>
            @if($bk['status'] === 'ok')
                <div class="item">{{ $tr('Last copy off the server:', 'Dernière copie hors du serveur :') }} {{ $utcTime($bk['last_copy_at']) }}
                    <span class="muted">· {{ \App\Support\OffsiteBackup::humanSize($bk['size'], $fr) }}@if($bk['copies']) · {{ $bk['copies'] }} {{ $bk['copies'] === 1 ? $tr('copy kept', 'copie conservée') : $tr('copies kept', 'copies conservées') }}@endif</span></div>
            @elseif($bk['status'] === 'missing')
                <div class="item" style="color:#b91c1c;font-weight:600;">{{ $bk['last_copy_at']
                    ? $tr('No copy off the server since', 'Aucune copie hors du serveur depuis le') . ' ' . $utcTime($bk['last_copy_at']) . '.'
                    : $tr('No copy off the server has been made yet.', "Aucune copie hors du serveur n'a encore été faite.") }}</div>
                @if($bk['reason'])
                    <div class="item">{{ $tr(...(\App\Support\OffsiteBackup::REASONS[$bk['reason']] ?? [$bk['reason'], $bk['reason']])) }}
                        @if($bk['message'])<br><span class="muted">{{ $bk['message'] }}</span>@endif</div>
                @endif
                <p class="muted">{{ $tr('On the server: sudo -u www-data php artisan backup:offsite to try again (log: storage/logs/backup-offsite.log).', 'Sur le serveur : sudo -u www-data php artisan backup:offsite pour réessayer (journal : storage/logs/backup-offsite.log).') }}</p>
            @else
                <div class="item muted">{{ $tr('Copies off the server are not set up yet (BACKUP_R2_* settings in the server .env).', 'Les copies hors du serveur ne sont pas encore configurées (réglages BACKUP_R2_* dans le .env du serveur).') }}</div>
            @endif
            @endif

            @php($fb = $sys['file_backup'] ?? null)
            @if($fb && $fb['status'] !== 'not_configured')
            <div class="section">{{ $tr('Photos and documents backup', 'Sauvegarde des photos et documents') }}</div>
            @if($fb['status'] === 'ok')
                <div class="item">{{ $tr('Last copy off the server:', 'Dernière copie hors du serveur :') }} {{ $utcTime($fb['last_copy_at']) }}
                    <span class="muted">· {{ $fb['files'] }} {{ $fb['files'] === 1 ? $tr('file', 'fichier') : $tr('files', 'fichiers') }}@if($fb['copied']) · {{ $fb['copied'] }} {{ $tr('new or changed', 'nouveaux ou modifiés') }}@endif</span></div>
            @else
                <div class="item" style="color:#b91c1c;font-weight:600;">{{ $fb['last_copy_at']
                    ? $tr('Photos and documents not copied since', 'Photos et documents non copiés depuis le') . ' ' . $utcTime($fb['last_copy_at']) . '.'
                    : $tr('Photos and documents have not been copied off the server yet.', "Les photos et documents n'ont pas encore été copiés hors du serveur.") }}</div>
                @if($fb['message'])<div class="item muted">{{ $fb['message'] }}</div>@endif
                <p class="muted">{{ $tr('On the server: sudo -u www-data php artisan backup:files to try again (log: storage/logs/backup-files.log).', 'Sur le serveur : sudo -u www-data php artisan backup:files pour réessayer (journal : storage/logs/backup-files.log).') }}</p>
            @endif
            @endif

            @php($disk = $sys['disk'] ?? null)
            @if($disk && $disk['total'])
            <div class="section">{{ $tr('Server disk', 'Disque du serveur') }}</div>
            <div class="item"@if($disk['low']) style="color:#b91c1c;font-weight:600;"@endif>{{ \App\Support\OffsiteBackup::humanSize($disk['free'], $fr) }} {{ $tr('free of', 'libres sur') }} {{ \App\Support\OffsiteBackup::humanSize($disk['total'], $fr) }} ({{ $disk['free_percent'] . ($fr ? "\u{00A0}%" : '%') }})
                <span class="muted" style="font-weight:400;">· {{ $tr('logs', 'journaux') }} {{ \App\Support\OffsiteBackup::humanSize($disk['logs'], $fr) }}</span></div>
            @if($disk['low'])
                <p class="muted">{{ $tr('Under ' . \App\Support\ServerDisk::LOW_PERCENT . '% free: a full disk stops the database and the backups. On the server, df -h shows the disk and du -sh /var/www/RENTS/laravel/storage/logs the logs.', 'Moins de ' . \App\Support\ServerDisk::LOW_PERCENT . "\u{00A0}% libres\u{00A0}: un disque plein arrête la base de données et les sauvegardes. Sur le serveur, df -h montre le disque et du -sh /var/www/RENTS/laravel/storage/logs les journaux.") }}</p>
            @endif
            @endif

            <div class="btn-wrapper"><a href="{{ $admin }}/" class="btn">{{ $tr('Open the dashboard', 'Ouvrir le tableau de bord') }}</a></div>
        </div>
        <div class="footer">
            <p>{{ $tr('Switch this email off in Settings on admin.rents.ma.', 'Désactivez cet e-mail dans Paramètres sur admin.rents.ma.') }}</p>
        </div>
    </div>
</body>
</html>
