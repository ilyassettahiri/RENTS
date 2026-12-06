<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     *
     * @return void
     */
    public function register()
    {
        // Subscription terms (price, free month, grace days, how to pay), read once per request or job
        $this->app->scoped(\App\Support\SubscriptionSettings::class);
    }

    /**
     * Bootstrap any application services.
     *
     * @return void
     */
    public function boot()
    {
        // Activity history (admin.rents.ma > Activity): changes to the main records
        foreach ([\App\Models\Listing::class, \App\Models\Reservation::class, \App\Models\Onlinestore::class, \App\Models\Review::class,
                  \App\Models\Payment::class, \App\Models\User::class, \App\Models\Article::class] as $model) {
            $model::observe(\App\Observers\ActivityObserver::class);
        }

        // Suspended / banned accounts (admin.rents.ma): their tokens no longer authenticate, on every
        // route that reads the signed-in user (protected or optional). Suspending also deletes them.
        \Laravel\Sanctum\Sanctum::authenticateAccessTokensUsing(
            fn ($accessToken, bool $isValid) => $isValid && !($accessToken->tokenable instanceof \App\Models\User && $accessToken->tokenable->isBlocked())
        );

        // Watchdog: once a web request has been answered, at most every 5 minutes, email the
        // super-admins if the scheduler or the queue workers have stopped, or migrations wait
        // (App\Support\Watchdog, production only).
        $this->app->terminating(fn () => \App\Support\Watchdog::afterRequest());

        // Never email the placeholder addresses of customers booked without an email
        // (App\Support\GuestEmail): drop those recipients, and cancel the message if none is left.
        // Covers every mail (confirmation, reminders, cancellations, review requests), queued or not.
        \Illuminate\Support\Facades\Event::listen(\Illuminate\Mail\Events\MessageSending::class, function ($event) {
            $message = $event->message;
            $keep = fn (array $list) => array_values(array_filter($list, fn ($a) => !\App\Support\GuestEmail::isPlaceholder($a->getAddress())));
            $to = $keep($message->getTo());
            if (!$to && !$message->getCc() && !$message->getBcc()) {
                return false;
            }
            if ($to && count($to) !== count($message->getTo())) {
                $message->to(...$to);
            }
        });
    }
}
