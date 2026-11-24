<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Foundation\Support\Providers\RouteServiceProvider as ServiceProvider;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Facades\Route;

class RouteServiceProvider extends ServiceProvider
{
    /**
     * The path to the "home" route for your application.
     *
     * This is used by Laravel authentication to redirect users after login.
     *
     * @var string
     */
    public const HOME = '/home';

    /**
     * Define your route model bindings, pattern filters, etc.
     *
     * @return void
     */
    public function boot()
    {
        $this->configureRateLimiting();

        $this->routes(function () {
            Route::middleware('api')
                ->prefix('api')
                ->group(base_path('routes/api.php'));

            Route::middleware('web')
                ->group(base_path('routes/web.php'));
        });
    }

    /**
     * Configure the rate limiters for the application.
     *
     * @return void
     */
    protected function configureRateLimiting()
    {
        RateLimiter::for('api', function (Request $request) {
            // The Next.js server renders every page from one IP, so all visitors and Googlebot
            // would share 60 requests/minute and get errors (pages turned into 404s).
            // Requests carrying the server key get their own, much higher limit.
            $serverKey = config('services.rents_server.key');
            $sentKey = (string) $request->header('X-Rents-Server-Key', '');

            if ($serverKey && $sentKey !== '' && hash_equals($serverKey, $sentKey)) {
                return Limit::perMinute(3000)->by('rents-next-server');
            }

            return Limit::perMinute(60)->by($request->user()?->id ?: $request->ip());
        });

        // Creating bookings: generous for real guests, stops scripted floods of fake bookings.
        // Cloudflare's CF-Connecting-IP is the visitor's address (the server itself only sees
        // Cloudflare's), so visitors don't share one counter.
        RateLimiter::for('bookings', function (Request $request) {
            $visitor = (string) ($request->header('CF-Connecting-IP') ?: $request->ip());
            return [
                Limit::perMinute(10)->by('bookings-min:' . $visitor),
                Limit::perHour(30)->by('bookings-hour:' . $visitor),
            ];
        });
    }
}
