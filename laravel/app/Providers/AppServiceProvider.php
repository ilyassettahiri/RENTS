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
