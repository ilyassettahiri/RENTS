<?php

namespace App\Providers;

use Illuminate\Auth\Notifications\VerifyEmail;
use Illuminate\Support\Facades\Gate; // FIXED: Imported the Gate facade

use App\Models\Category;
use App\Models\Discount;
use App\Models\Customer;
use App\Models\Listing;
use App\Models\Reservation;
use App\Models\Onlinestore;
use App\Models\Collection;
use App\Models\Review;
use App\Models\Item;
use App\Models\Tag;
use App\Models\User;

use App\Policies\CategoryPolicy;
use App\Policies\ListingPolicy;
use App\Policies\OnlinestorePolicy;
use App\Policies\CollectionPolicy;
use App\Policies\DiscountPolicy;
use App\Policies\CustomerPolicy;
use App\Policies\ReviewPolicy;
use App\Policies\ItemPolicy;
use App\Policies\PermissionPolicy;
use App\Policies\ReservationPolicy;

use App\Policies\RolePolicy;
use App\Policies\TagPolicy;
use App\Policies\UserPolicy;

use Illuminate\Foundation\Support\Providers\AuthServiceProvider as ServiceProvider;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

class AuthServiceProvider extends ServiceProvider
{
    /**
     * The policy mappings for the application.
     *
     * @var array<class-string, class-string>
     */
    protected $policies = [
        Category::class   => CategoryPolicy::class,
        Listing::class    => ListingPolicy::class,
        Reservation::class => ReservationPolicy::class,
        Collection::class => CollectionPolicy::class,
        Onlinestore::class => OnlinestorePolicy::class,
        Customer::class   => CustomerPolicy::class,
        Review::class     => ReviewPolicy::class,
        Discount::class   => DiscountPolicy::class,
        Item::class       => ItemPolicy::class,
        Permission::class => PermissionPolicy::class,
        Role::class       => RolePolicy::class,
        Tag::class        => TagPolicy::class,
        User::class       => UserPolicy::class,
    ];

    /**
     * Register any authentication / authorization services.
     *
     * @return void
     */
    public function boot()
    {
        $this->registerPolicies();

        // FIXED: Intercept all policy checks globally for Super Admins
        // Using 'api' explicitly ensures it matches your frontend guard definitions
        Gate::before(function ($user, $ability) {
            return $user->hasRole('super-admin', 'api') ? true : null;
        });

        // if (!$this->app->routesAreCached()) {
        //     Passport::routes();
        // }

        VerifyEmail::toMailUsing(function ($notifiable, $url) {
            return (new \Illuminate\Notifications\Messages\MailMessage)
                ->subject('Verify Your Email Address')
                ->line('Please click the button below to verify your email address.')
                ->action('Verify Email', $url)
                ->line('If you did not create this account, no further action is required.');
        });

        //Passport::tokensExpireIn(now()->addDay());
    }
}
