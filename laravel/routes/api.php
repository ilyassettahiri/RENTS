<?php


use App\Http\Controllers\Api\V2\Auth\LoginController;
use App\Http\Controllers\Api\V2\Auth\LoginSellerController;

use App\Http\Controllers\Api\V2\Auth\LogoutController;
use App\Http\Controllers\Api\V2\Auth\RegisterController;
use App\Http\Controllers\Api\V2\Auth\RegisterSellerController;
use App\Http\Controllers\Api\V2\Auth\EmailVerificationController;
use App\Http\Controllers\Api\V2\MeController;
use App\Http\Controllers\Api\V2\UserController;
use App\Http\Controllers\Api\V2\Auth\BecomeSellerController;


use Illuminate\Support\Facades\Route;
use LaravelJsonApi\Laravel\Facades\JsonApiRoute;
use LaravelJsonApi\Laravel\Http\Controllers\JsonApiController;
use LaravelJsonApi\Laravel\Routing\ResourceRegistrar;
use App\Http\Controllers\Api\V2\Auth\ForgotPasswordController;
use App\Http\Controllers\Api\V2\Auth\ResetPasswordController;
use App\Http\Controllers\UploadController;


use Illuminate\Http\Request;
use Illuminate\Support\Facades\Password;

use Illuminate\Support\Facades\Broadcast;


use Illuminate\Foundation\Auth\EmailVerificationRequest;


// Admin

use App\Http\Controllers\Api\V2\Admin\AccountC\AccountController;
use App\Http\Controllers\Api\V2\Admin\AccountC\DetailAccountController;
use App\Http\Controllers\Api\V2\Admin\AnalyticsC\DetailAnalyticsController;
use App\Http\Controllers\Api\V2\Admin\AnalyticsC\AnalyticsController;
use App\Http\Controllers\Api\V2\Admin\BoostedC\DetailBoostedController;
use App\Http\Controllers\Api\V2\Admin\BoostedC\BoostedController;
use App\Http\Controllers\Api\V2\Admin\ReservationEndingToday\DetailReservationEndingTodayController;
use App\Http\Controllers\Api\V2\Admin\ReservationEndingToday\ReservationEndingTodayController;
use App\Http\Controllers\Api\V2\Admin\CollectionC\DetailCollectionController;
use App\Http\Controllers\Api\V2\Admin\CollectionC\CollectionController;
use App\Http\Controllers\Api\V2\Admin\ReservationCompleted\DetailReservationCompletedController;
use App\Http\Controllers\Api\V2\Admin\ReservationCompleted\ReservationCompletedController;
use App\Http\Controllers\Api\V2\Admin\ReservationActive\DetailReservationActiveController;
use App\Http\Controllers\Api\V2\Admin\ReservationActive\ReservationActiveController;
use App\Http\Controllers\Api\V2\Admin\CustomerC\CustomerController;
use App\Http\Controllers\Api\V2\Admin\CustomerC\DetailCustomerController;
use App\Http\Controllers\Api\V2\Admin\DashboardC\DashboardController;
use App\Http\Controllers\Api\V2\Admin\DashboardC\DetailDashboardController;
use App\Http\Controllers\Api\V2\Admin\DiscountC\DetailDiscountController;
use App\Http\Controllers\Api\V2\Admin\DiscountC\DiscountController;
use App\Http\Controllers\Api\V2\Admin\DraftC\DetailDraftController;
use App\Http\Controllers\Api\V2\Admin\DraftC\DraftController;
use App\Http\Controllers\Api\V2\Admin\FinanceC\DetailFinanceController;
use App\Http\Controllers\Api\V2\Admin\FinanceC\FinanceController;
use App\Http\Controllers\Api\V2\Admin\HelpC\DetailHelpController;
use App\Http\Controllers\Api\V2\Admin\HelpC\HelpController;
use App\Http\Controllers\Api\V2\Admin\InvoiceC\DetailInvoiceController;
use App\Http\Controllers\Api\V2\Admin\InvoiceC\InvoiceController;
use App\Http\Controllers\Api\V2\Admin\ListingC\DetailListingController;
use App\Http\Controllers\Api\V2\Admin\ListingC\EditListingController;
use App\Http\Controllers\Api\V2\Admin\ListingC\ListingController;
use App\Http\Controllers\Api\V2\Admin\MessageC\DetailMessageController;
use App\Http\Controllers\Api\V2\Admin\MessageC\MessageController;
use App\Http\Controllers\Api\V2\Admin\OnlinestoreC\DetailOnlinestoreController;
use App\Http\Controllers\Api\V2\Admin\OnlinestoreC\OnlinestoreController;
use App\Http\Controllers\Api\V2\Admin\PaymentC\DetailPaymentController;
use App\Http\Controllers\Api\V2\Admin\PaymentC\PaymentController;
use App\Http\Controllers\Api\V2\Admin\PlanC\DetailPlanController;
use App\Http\Controllers\Api\V2\Admin\PlanC\PlanController;
use App\Http\Controllers\Api\V2\Admin\ReservationC\DetailReservationController;
use App\Http\Controllers\Api\V2\Admin\ReservationC\ReservationController;
use App\Http\Controllers\Api\V2\Admin\ReviewC\DetailReviewController;
use App\Http\Controllers\Api\V2\Admin\ReviewC\ReviewController;
use App\Http\Controllers\Api\V2\Admin\SecurityC\DetailSecurityController;
use App\Http\Controllers\Api\V2\Admin\SecurityC\SecurityController;
use App\Http\Controllers\Api\V2\Admin\TeamC\DetailTeamController;
use App\Http\Controllers\Api\V2\Admin\TeamC\TeamController;
use App\Http\Controllers\Api\V2\Admin\TrackingC\DetailTrackingController;
use App\Http\Controllers\Api\V2\Admin\TrackingC\TrackingController;
use App\Http\Controllers\Api\V2\Admin\ReservationUpcoming\DetailReservationUpcomingController;
use App\Http\Controllers\Api\V2\Admin\ReservationUpcoming\ReservationUpcomingController;


use App\Http\Requests\CustomEmailVerificationRequest;


// Front

use App\Http\Controllers\Api\V2\Front\AboutC\AboutController;
use App\Http\Controllers\Api\V2\Front\AboutC\DetailAboutController;
use App\Http\Controllers\Api\V2\Front\AccountFrontC\AccountFrontController;
use App\Http\Controllers\Api\V2\Front\AccountFrontC\DetailAccountFrontController;
use App\Http\Controllers\Api\V2\Front\ArticleC\ArticleController;
use App\Http\Controllers\Api\V2\Front\ArticleC\DetailArticleController;
use App\Http\Controllers\Api\V2\Front\BlogC\BlogController;
use App\Http\Controllers\Api\V2\Front\BlogC\DetailBlogController;
use App\Http\Controllers\Api\V2\Front\BusinessC\BusinessController;
use App\Http\Controllers\Api\V2\Front\BusinessC\DetailBusinessController;
use App\Http\Controllers\Api\V2\Front\BusinessC\SearchBusinessController;
use App\Http\Controllers\Api\V2\Front\CancelledC\CancelledController;
use App\Http\Controllers\Api\V2\Front\CancelledC\DetailCancelledController;
use App\Http\Controllers\Api\V2\Front\CheckoutC\CheckoutController;
use App\Http\Controllers\Api\V2\Front\CheckoutC\DetailCheckoutController;
use App\Http\Controllers\Api\V2\Front\CompletedFrontC\CompletedFrontController;
use App\Http\Controllers\Api\V2\Front\CompletedFrontC\DetailCompletedFrontController;
use App\Http\Controllers\Api\V2\Front\ContactC\ContactController;
use App\Http\Controllers\Api\V2\Front\ContactC\DetailContactController;
use App\Http\Controllers\Api\V2\Front\CurrentlyHostingFrontC\CurrentlyHostingFrontController;
use App\Http\Controllers\Api\V2\Front\CurrentlyHostingFrontC\DetailCurrentlyHostingFrontController;
use App\Http\Controllers\Api\V2\Front\DashboardFrontC\DashboardFrontController;
use App\Http\Controllers\Api\V2\Front\DashboardFrontC\DetailDashboardFrontController;
use App\Http\Controllers\Api\V2\Front\FaqC\DetailFaqController;
use App\Http\Controllers\Api\V2\Front\FaqC\FaqController;
use App\Http\Controllers\Api\V2\Front\FavoriteC\DetailFavoriteController;
use App\Http\Controllers\Api\V2\Front\FavoriteC\FavoriteController;
use App\Http\Controllers\Api\V2\Front\HomeC\DetailHomeController;
use App\Http\Controllers\Api\V2\Front\HomeC\HomeController;
use App\Http\Controllers\Api\V2\Front\HomeC\SearchController;
use App\Http\Controllers\Api\V2\Front\InvoiceFrontC\DetailInvoiceFrontController;
use App\Http\Controllers\Api\V2\Front\InvoiceFrontC\InvoiceFrontController;
use App\Http\Controllers\Api\V2\Front\ListingFrontC\DetailListingFrontController;
use App\Http\Controllers\Api\V2\Front\ListingFrontC\ListingFrontController;
use App\Http\Controllers\Api\V2\Front\MessageFrontC\DetailMessageFrontController;
use App\Http\Controllers\Api\V2\Front\MessageFrontC\MessageFrontController;
use App\Http\Controllers\Api\V2\Front\PaymentFrontC\DetailPaymentFrontController;
use App\Http\Controllers\Api\V2\Front\PaymentFrontC\PaymentFrontController;
use App\Http\Controllers\Api\V2\Front\ReservationFrontC\DetailReservationFrontController;
use App\Http\Controllers\Api\V2\Front\ReservationFrontC\ReservationFrontController;
use App\Http\Controllers\Api\V2\Front\ReviewFrontC\DetailReviewFrontController;
use App\Http\Controllers\Api\V2\Front\ReviewFrontC\ReviewFrontController;
use App\Http\Controllers\Api\V2\Front\ServiceC\DetailServiceController;
use App\Http\Controllers\Api\V2\Front\ServiceC\SearchServiceController;
use App\Http\Controllers\Api\V2\Front\ServiceC\ServiceController;
use App\Http\Controllers\Api\V2\Front\ServicePageC\DetailServicePageController;
use App\Http\Controllers\Api\V2\Front\ServicePageC\ServicePageController;





use App\Http\Controllers\Api\V2\Front\ActivitieC\DetailActivitieController;
use App\Http\Controllers\Api\V2\Front\ActivitieC\SearchActivitieController;
use App\Http\Controllers\Api\V2\Front\ActivitieC\ActivitieController;
use App\Http\Controllers\Api\V2\Front\ActivitiePageC\DetailActivitiePageController;
use App\Http\Controllers\Api\V2\Front\ActivitiePageC\ActivitiePageController;



use App\Http\Controllers\Api\V2\Front\TourC\DetailTourController;
use App\Http\Controllers\Api\V2\Front\TourC\SearchTourController;
use App\Http\Controllers\Api\V2\Front\TourC\TourController;
use App\Http\Controllers\Api\V2\Front\TourPageC\DetailTourPageController;
use App\Http\Controllers\Api\V2\Front\TourPageC\TourPageController;



use App\Http\Controllers\Api\V2\Front\StoreC\DetailStoreController;
use App\Http\Controllers\Api\V2\Front\StoreC\StoreController;
use App\Http\Controllers\Api\V2\Front\TermConditionC\DetailTermConditionController;
use App\Http\Controllers\Api\V2\Front\TermConditionC\TermConditionController;
use App\Http\Controllers\Api\V2\Front\ThankYouC\DetailThankYouController;
use App\Http\Controllers\Api\V2\Front\ThankYouC\ThankYouController;
use App\Http\Controllers\Api\V2\Front\UpcomingFrontC\DetailUpcomingFrontController;
use App\Http\Controllers\Api\V2\Front\UpcomingFrontC\UpcomingFrontController;
use App\Http\Controllers\Api\V2\Front\PricingC\DetailPricingController;
use App\Http\Controllers\Api\V2\Front\PricingC\PricingController;




/*
|--------------------------------------------------------------------------
| 1. AUTHENTICATION (Guest Throttle Group)
|--------------------------------------------------------------------------
*/
Route::prefix('v2')->group(function () {
    // Public: subscription price, free month and grace days (partner page)
    Route::get('currency-rates', [\App\Http\Controllers\Api\V2\Admin\AdminSettingsController::class, 'rates']);
    Route::get('subscription-terms', [\App\Http\Controllers\Api\V2\Admin\AdminSettingsController::class, 'terms']);
    // Public: one-tap review page from the review email (signed link, no sign-in; App\Support\ReviewInvite)
    Route::get('review-invite/{id}', [\App\Http\Controllers\Api\V2\Front\ReviewInviteC\ReviewInviteController::class, 'show'])->whereNumber('id')->middleware('throttle:30,1');
    Route::post('review-invite/{id}', [\App\Http\Controllers\Api\V2\Front\ReviewInviteC\ReviewInviteController::class, 'store'])->whereNumber('id')->middleware('throttle:10,1');
    // Public: "Report a problem" about a company or listing (guests and accounts; RateLimiter 'report')
    Route::post('reports', [\App\Http\Controllers\Api\V2\Front\ReportC\ReportController::class, 'store'])->middleware('throttle:report');
    // Public: uptime check for an outside monitor (database + scheduler and queue heartbeats; 503 when one fails)
    Route::get('health', \App\Http\Controllers\Api\V2\HealthController::class);

    Route::middleware('throttle:10,1')->group(function () {
        Route::post('/login', LoginController::class)->name('login');
        Route::post('/loginseller', LoginSellerController::class)->name('loginseller');
        Route::post('/register', RegisterController::class);
        Route::post('/registerseller', RegisterSellerController::class);
        Route::post('/password-forgot', ForgotPasswordController::class);
        Route::post('/password-reset', ResetPasswordController::class)->name('password.reset');
    });

    Route::middleware('auth:sanctum')->group(function () {
        Route::post('/logout', LogoutController::class);
    });
});






JsonApiRoute::server('v2')
    ->prefix('v2')
    ->middleware('auth:sanctum')
    ->resources(function (ResourceRegistrar $server) {
        // Identity Management
        $server->resource('users', UserController::class);
        $server->resource('permissions', JsonApiController::class)->only('index');
        $server->resource('roles', JsonApiController::class);

        // Seller Dashboards
        $server->resource('listings', ListingController::class);
        $server->resource('discounts', DiscountController::class);
        $server->resource('collections', CollectionController::class);
        $server->resource('onlinestores', OnlinestoreController::class);
        // Security (2026-11-30): the template's create / edit actions of these resources all wrote
        // to the "collections" table: any signed-in account could edit anyone's collection (and
        // delete its picture) or upload images without limit. No app writes through them, so
        // ->readOnly() keeps reading as before and refuses create / edit / delete. Teams keep
        // their edit (the store app uses it) but not the template create.
        $server->resource('drafts', DraftController::class)->readOnly();
        $server->resource('boosteds', BoostedController::class)->readOnly();

        // Booking Pipelines (Seller/Admin Engine)
        $server->resource('reservations', ReservationController::class);
        $server->resource('reservationupcomings', ReservationUpcomingController::class);
        $server->resource('reservationactives', ReservationActiveController::class);
        $server->resource('reservationendingtodays', ReservationEndingTodayController::class);
        $server->resource('reservationcompleteds', ReservationCompletedController::class);
        $server->resource('customers', CustomerController::class);
        $server->resource('reviews', ReviewController::class);
        $server->resource('dashboards', DashboardController::class);
        $server->resource('analytics', AnalyticsController::class);

        // Core Finances & Platform Utilities
        $server->resource('accounts', AccountController::class)->readOnly();
        $server->resource('finances', FinanceController::class)->readOnly();
        $server->resource('invoices', InvoiceController::class)->readOnly();
        $server->resource('payments', PaymentController::class)->readOnly();
        $server->resource('plans', PlanController::class)->readOnly();
        $server->resource('securities', SecurityController::class)->readOnly();
        $server->resource('teams', TeamController::class)->except('store');
        $server->resource('trackings', TrackingController::class)->readOnly();
        $server->resource('helps', HelpController::class)->readOnly();



        // Client Panel Private Views
        $server->resource('accountfronts', AccountFrontController::class)->readOnly();
        $server->resource('checkouts', CheckoutController::class)->readOnly();
        // $server->resource('completedfronts', CompletedFrontController::class); // off: see note below
        // $server->resource('currentlyhostingfronts', CurrentlyHostingFrontController::class); // off: see note below
        // $server->resource('dashboardfronts', DashboardFrontController::class); // off: see note below
        // Off: FavoriteController has none of the JSON:API methods (show/store/update/destroy), so
        // POST /favorites and GET|PATCH|DELETE /favorites/{id} always answered 500. The site and
        // the store app use the plain routes below (favorite/{category}/{id} toggles, GET favorites).
        // $server->resource('favorites', FavoriteController::class);
        $server->resource('invoicefronts', InvoiceFrontController::class)->readOnly();
        // Off: a template leftover that served listing collections (not messages) under another name.
        // $server->resource('messagefronts', MessageFrontController::class);
        $server->resource('paymentfronts', PaymentFrontController::class)->readOnly();
        // Off: ReservationFrontController has none of the JSON:API methods (index/show/store/update/destroy),
        // so all five routes answered 500. Bookings use the plain checkout/... and customerreservation/... routes.
        // $server->resource('reservationfronts', ReservationFrontController::class);
        $server->resource('reviewfronts', ReviewFrontController::class)->readOnly();
        // $server->resource('upcomingfronts', UpcomingFrontController::class); // off: see note below
        // Security: completedfronts, currentlyhostingfronts, dashboardfronts and upcomingfronts
        // returned every booking / every customer of the platform (names, emails, phones,
        // addresses, confirmation codes) to any signed-in account, including a new guest
        // account. Neither the site nor the seller app calls them, so they are switched off.
    });

/*
|--------------------------------------------------------------------------
| 3. CUSTOM PRIVATE LARAVEL ROUTES (Requires Sanctum Auth)
|--------------------------------------------------------------------------
*/
Route::prefix('v2')->middleware('auth:sanctum')->group(function () {
    // Lifecycle Updaters
    Route::patch('reservations/{id}/status', [ReservationController::class, 'updateStatus']);
    Route::get('reservation-counts', [ReservationController::class, 'counts']);
    Route::get('recent-bookings', [ReservationController::class, 'recentBookings']);
    Route::get('today-schedule', [ReservationController::class, 'todaySchedule']);
    Route::post('seller-listings/{id}/duplicate', [\App\Http\Controllers\Api\V2\Admin\ListingC\DuplicateListingController::class, 'store']);
    Route::get('seller-listings/tips', [\App\Http\Controllers\Api\V2\Admin\ListingC\ListingTipsController::class, 'index']);
    Route::post('seller-listings/prices', [\App\Http\Controllers\Api\V2\Admin\ListingC\BulkPriceController::class, 'update']);
    Route::post('seller-customers', [\App\Http\Controllers\Api\V2\Admin\CustomerC\SellerCustomerController::class, 'store']);
    Route::patch('seller-customers/{id}', [\App\Http\Controllers\Api\V2\Admin\CustomerC\SellerCustomerController::class, 'update']);
    // Settings > Sessions: the user's own login tokens
    Route::get('my-sessions', [\App\Http\Controllers\Api\V2\Auth\SessionController::class, 'index']);
    Route::post('my-sessions/sign-out-others', [\App\Http\Controllers\Api\V2\Auth\SessionController::class, 'destroyOthers']);
    Route::delete('my-sessions/{id}', [\App\Http\Controllers\Api\V2\Auth\SessionController::class, 'destroy']);
    Route::post('seller-reservations', [\App\Http\Controllers\Api\V2\Admin\ReservationC\SellerReservationController::class, 'store']);
    Route::patch('seller-reservations/{id}', [\App\Http\Controllers\Api\V2\Admin\ReservationC\SellerReservationController::class, 'update']);
    Route::get('finance-overview', [\App\Http\Controllers\Api\V2\Admin\FinanceC\FinanceOverviewController::class, 'index']);
    Route::patch('collections/{id}/status', [CollectionController::class, 'updateStatus']);
    Route::put('seller-collections/{id}/listings', [\App\Http\Controllers\Api\V2\Admin\CollectionC\CollectionListingsController::class, 'update']);
    Route::patch('listings/{id}/status', [DetailListingController::class, 'updateStatus']);
    Route::patch('discounts/{id}/status', [DiscountController::class, 'updateStatus']);
    Route::delete('deletediscounts/{id}', [DiscountController::class, 'delete']);
    Route::patch('customers/{id}/status', [CustomerController::class, 'updateStatus']);
    Route::patch('reviews/{id}/status', [ReviewController::class, 'updateStatus']);
    Route::patch('stores/{id}/status', [OnlinestoreController::class, 'updateStatus']);

    // Phase 3A: store approval (super-admin only, checked in the controller)
    // The signed-in company's own subscription (store app "Subscription" page)
    // Verified businesses only: the company's documents (partner portal) and their review (admin)
    Route::get('my-terms', [\App\Http\Controllers\Api\V2\Admin\OnlinestoreC\PartnerTermsController::class, 'show']);
    Route::post('my-terms/accept', [\App\Http\Controllers\Api\V2\Admin\OnlinestoreC\PartnerTermsController::class, 'accept'])->middleware('throttle:10,1');
    Route::get('my-verification', [\App\Http\Controllers\Api\V2\Admin\OnlinestoreC\StoreVerificationController::class, 'show']);
    Route::put('my-verification', [\App\Http\Controllers\Api\V2\Admin\OnlinestoreC\StoreVerificationController::class, 'update']);
    Route::post('my-verification/documents', [\App\Http\Controllers\Api\V2\Admin\OnlinestoreC\StoreVerificationController::class, 'upload'])->middleware('throttle:30,1');
    Route::delete('my-verification/documents/{id}', [\App\Http\Controllers\Api\V2\Admin\OnlinestoreC\StoreVerificationController::class, 'destroy'])->whereNumber('id');
    Route::post('my-verification/submit', [\App\Http\Controllers\Api\V2\Admin\OnlinestoreC\StoreVerificationController::class, 'submit']);
    Route::get('store-documents/{id}/file', [\App\Http\Controllers\Api\V2\Admin\OnlinestoreC\StoreVerificationController::class, 'file'])->whereNumber('id');
    Route::get('admin/stores/{id}/verification', [\App\Http\Controllers\Api\V2\Admin\AdminVerificationController::class, 'show'])->whereNumber('id');
    Route::patch('admin/store-documents/{id}', [\App\Http\Controllers\Api\V2\Admin\AdminVerificationController::class, 'review'])->whereNumber('id');
    // Payment receipts: declared by the company, confirmed by rents.ma
    Route::get('my-subscription/receipts', [\App\Http\Controllers\Api\V2\Admin\OnlinestoreC\PaymentReceiptController::class, 'index']);
    Route::post('my-subscription/receipts', [\App\Http\Controllers\Api\V2\Admin\OnlinestoreC\PaymentReceiptController::class, 'store'])->middleware('throttle:10,1');
    Route::get('payment-receipts/{id}/file', [\App\Http\Controllers\Api\V2\Admin\OnlinestoreC\PaymentReceiptController::class, 'file'])->whereNumber('id');
    Route::get('admin/payment-receipts', [\App\Http\Controllers\Api\V2\Admin\AdminPaymentReceiptController::class, 'index']);
    Route::post('admin/payment-receipts/{id}/confirm', [\App\Http\Controllers\Api\V2\Admin\AdminPaymentReceiptController::class, 'confirm'])->whereNumber('id');
    Route::post('admin/payment-receipts/{id}/reject', [\App\Http\Controllers\Api\V2\Admin\AdminPaymentReceiptController::class, 'reject'])->whereNumber('id');
    Route::get('admin/reports', [\App\Http\Controllers\Api\V2\Admin\AdminReportController::class, 'index']);
    Route::patch('admin/reports/{id}', [\App\Http\Controllers\Api\V2\Admin\AdminReportController::class, 'update'])->whereNumber('id');
    Route::get('my-subscription', [\App\Http\Controllers\Api\V2\Admin\OnlinestoreC\MySubscriptionController::class, 'show']);
    Route::get('admin/stores', [\App\Http\Controllers\Api\V2\Admin\OnlinestoreC\StoreApprovalController::class, 'index']);
    Route::post('admin/stores/{id}/approve', [\App\Http\Controllers\Api\V2\Admin\OnlinestoreC\StoreApprovalController::class, 'approve']);
    Route::post('admin/stores/{id}/reject', [\App\Http\Controllers\Api\V2\Admin\OnlinestoreC\StoreApprovalController::class, 'reject']);
    Route::post('admin/stores/{id}/suspend', [\App\Http\Controllers\Api\V2\Admin\OnlinestoreC\StoreApprovalController::class, 'suspend']);
    // Phase 3B: subscription payment received (bank transfer / cash)
    Route::post('admin/stores/{id}/payments', [\App\Http\Controllers\Api\V2\Admin\OnlinestoreC\StoreApprovalController::class, 'recordPayment']);
    // Admin dashboard (admin.rents.ma): send a subscription reminder now, marketplace overview
    Route::get('admin/settings', [\App\Http\Controllers\Api\V2\Admin\AdminSettingsController::class, 'show']);
    Route::put('admin/settings', [\App\Http\Controllers\Api\V2\Admin\AdminSettingsController::class, 'update']);
    Route::post('admin/stores/{id}/message', [\App\Http\Controllers\Api\V2\Admin\OnlinestoreC\StoreApprovalController::class, 'message'])->middleware('throttle:5,1');
    Route::post('admin/stores/{id}/remind', [\App\Http\Controllers\Api\V2\Admin\OnlinestoreC\StoreApprovalController::class, 'remind']);
    Route::get('admin/overview', [\App\Http\Controllers\Api\V2\Admin\AdminOverviewController::class, 'show']);
    Route::get('admin/bookings/{id}', [\App\Http\Controllers\Api\V2\Admin\AdminBookingController::class, 'show'])->whereNumber('id');
    Route::patch('admin/bookings/{id}/status', [\App\Http\Controllers\Api\V2\Admin\AdminBookingController::class, 'status'])->whereNumber('id');
    Route::get('admin/bookings', [\App\Http\Controllers\Api\V2\Admin\AdminMarketplaceController::class, 'bookings']);
    Route::get('admin/customers', [\App\Http\Controllers\Api\V2\Admin\AdminMarketplaceController::class, 'customers']);
    Route::get('admin/sellers', [\App\Http\Controllers\Api\V2\Admin\AdminMarketplaceController::class, 'sellers']);
    Route::get('admin/reviews', [\App\Http\Controllers\Api\V2\Admin\AdminMarketplaceController::class, 'reviews']);
    Route::patch('admin/reviews/{id}/status', [\App\Http\Controllers\Api\V2\Admin\AdminMarketplaceController::class, 'reviewStatus']);
    Route::get('admin/listings', [\App\Http\Controllers\Api\V2\Admin\AdminMarketplaceController::class, 'listings']);
    Route::get('admin/listings/{id}', [\App\Http\Controllers\Api\V2\Admin\AdminMarketplaceController::class, 'listing'])->whereNumber('id');
    Route::patch('admin/listings/{id}/moderation', [\App\Http\Controllers\Api\V2\Admin\AdminMarketplaceController::class, 'moderateListing']);
    Route::get('admin/payments', [\App\Http\Controllers\Api\V2\Admin\AdminMarketplaceController::class, 'payments']);
    // Blog articles (admin dashboard)
    Route::get('admin/activity', [\App\Http\Controllers\Api\V2\Admin\AdminActivityController::class, 'index']);
    Route::post('admin/users/{id}/suspend', [\App\Http\Controllers\Api\V2\Admin\AdminAccountController::class, 'suspend'])->whereNumber('id');
    Route::post('admin/users/{id}/reactivate', [\App\Http\Controllers\Api\V2\Admin\AdminAccountController::class, 'reactivate'])->whereNumber('id');
    Route::get('admin/blog-setup', [\App\Http\Controllers\Api\V2\Admin\AdminBlogSetupController::class, 'index']);
    Route::post('admin/blog-setup/{kind}', [\App\Http\Controllers\Api\V2\Admin\AdminBlogSetupController::class, 'store'])->whereIn('kind', ['categories', 'authors', 'tags']);
    Route::post('admin/blog-setup/{kind}/{id}', [\App\Http\Controllers\Api\V2\Admin\AdminBlogSetupController::class, 'update'])->whereIn('kind', ['categories', 'authors', 'tags'])->whereNumber('id');
    Route::delete('admin/blog-setup/{kind}/{id}', [\App\Http\Controllers\Api\V2\Admin\AdminBlogSetupController::class, 'destroy'])->whereIn('kind', ['categories', 'authors', 'tags'])->whereNumber('id');
    Route::get('admin/articles', [\App\Http\Controllers\Api\V2\Admin\AdminArticleController::class, 'index']);
    Route::get('admin/articles/{id}', [\App\Http\Controllers\Api\V2\Admin\AdminArticleController::class, 'show']);
    Route::post('admin/articles', [\App\Http\Controllers\Api\V2\Admin\AdminArticleController::class, 'store']);
    Route::post('admin/articles/{id}', [\App\Http\Controllers\Api\V2\Admin\AdminArticleController::class, 'update']);
    Route::delete('admin/articles/{id}', [\App\Http\Controllers\Api\V2\Admin\AdminArticleController::class, 'destroy']);
    Route::patch('becomeseller/{id}', [BecomeSellerController::class, 'updateSeller']);

    // Destructive Actions
    Route::delete('deletelistings/{id}', [ListingController::class, 'deleteListing']);
    Route::delete('deletecollections/{id}', [CollectionController::class, 'deleteCollection']);
    Route::delete('deletestores/{id}', [OnlinestoreController::class, 'deleteStore']);

    // Session Profiles
    Route::get('me', [MeController::class, 'readProfile']);
    Route::patch('me', [MeController::class, 'updateProfile']);
    Route::put('me/locale', [MeController::class, 'updateLocale'])->middleware('throttle:20,1');

    // Throttled File Upload Gateways (Protects against storage floods)
    Route::middleware('throttle:30,1')->group(function () {
        Route::post('/uploads', [UploadController::class, 'upload']);
        Route::post('/uploads/collections', [UploadController::class, 'uploadcollection']);
        Route::post('/uploads/listings', [UploadController::class, 'uploadlisting']);
        Route::post('/uploads/store', [UploadController::class, 'uploadstore']);
    });

    // Content Utilities
    Route::get('listings/edit-listing/{id}', [EditListingController::class, 'getListing']);
    Route::get('listings/detail-listing/{id}', [DetailListingController::class, 'showDetailListing']);
    Route::get('discount/discount-data', [DiscountController::class, 'getDiscountData']);

    // Engagement Interactivity
    Route::post('reviews/{category}/{url}', [DetailListingFrontController::class, 'createReview']);
    Route::get('reviews/{category}/{url}/eligibility', [DetailListingFrontController::class, 'reviewEligibility']);
    Route::post('helpful/{category}/{url}/reviews/{reviewId}/like', [DetailListingFrontController::class, 'createReviewHelpful']);
    Route::post('reviews/{category}/{url}/reviews/{reviewId}/reply', [DetailListingFrontController::class, 'createReviewReply']);

    // Favorites Mechanics
    Route::post('favorite/{category}/{id}', [FavoriteController::class, 'createFavorite']);
    Route::post('favoritestore/{id}', [FavoriteController::class, 'createFavoriteStore']);
    // The Wishlist lists only what is online (same rule as search and store pages): a listing of a
    // suspended, unpaid or unapproved company, or a paused listing, left a link that opened a 404.
    // The favourite itself is kept and shows again when the listing is back online.
    Route::get('/favorites', [FavoriteController::class, 'getFavorites'])->middleware('public.listings');
    Route::get('/favoritestores', [FavoriteController::class, 'getFavoritestore'])->middleware('public.listings');

    // Real-Time Chat Engine
    // Chat switched off for launch (2026-12-01): no page can start a conversation (creating one
    // failed: conversations.seller_id was never set), travellers contact companies by WhatsApp or
    // phone, and createConversation accepted any user id and returned that user's email, address
    // and phone. Rebuild with checks on who may message whom before switching these back on.
    // Route::get('chat/conversations', [MessageFrontController::class, 'getConversations']);
    // Route::get('chat/check', [MessageFrontController::class, 'checkConversation']);
    // Route::get('chat/conversation', [MessageFrontController::class, 'getConversation']);
    // Route::get('chat/clickconversation', [MessageFrontController::class, 'clickConversation']);
    // Route::post('chat/sendmessage', [MessageFrontController::class, 'sendMessage']);
    // Route::post('chat/createconversation', [MessageFrontController::class, 'createConversation']);

    // Checkout Transitions
    Route::get('customer/reservations', [ReservationFrontController::class, 'getCustomerReservations']);

    Route::get('customerreservation/{id}', [ReservationFrontController::class, 'getCustomerReservation']);
    Route::post('customerreservation/{id}/cancel', [ReservationFrontController::class, 'cancelCustomerReservation'])->middleware('throttle:10,1');

    // Interactive CMS Content Creators
    Route::post('blogs/category', [DetailBlogController::class, 'createBlogCategory']);
    Route::post('blogs/tag', [DetailBlogController::class, 'createBlogTag']);
    Route::post('blogs/author', [DetailBlogController::class, 'createBlogAuthor']);
    Route::post('blogs/policypage', [DetailBlogController::class, 'createPolicyPage']);
    Route::post('blogs/generaleinfo', [DetailBlogController::class, 'createGeneraleInfo']);
    Route::post('blogs/about', [DetailBlogController::class, 'createAbout']);
});

/*
|--------------------------------------------------------------------------
| 4. PUBLIC JSON:API SERVER (No Authentication Required)
|--------------------------------------------------------------------------
*/
JsonApiRoute::server('v2')
    ->prefix('v2')
    ->middleware('public.listings')
    ->resources(function (ResourceRegistrar $server) {
        // Content pages are read-only here. Their controllers' store/update methods (copied from
        // the collections controller) had no sign-in check and edited any seller's collection
        // (PATCH /abouts/{id}, /articles/{id}, /blogs/{id}, /faqs/{id}, /cancelleds/{id},
        // /termconditions/{id}). The site only reads them; the contact form still posts to contacts.
        $server->resource('categories', JsonApiController::class);
        $server->resource('items', JsonApiController::class);
        $server->resource('tags', JsonApiController::class);
        $server->resource('abouts', AboutController::class)->only('index', 'show');
        $server->resource('articles', ArticleController::class)->only('index', 'show');
        $server->resource('blogs', BlogController::class)->only('index', 'show');
        $server->resource('contacts', ContactController::class)
            ->middleware(['store' => 'throttle:contact']); // contact form: see RateLimiter 'contact'
        $server->resource('faqs', FaqController::class)->only('index', 'show');
        $server->resource('cancelleds', CancelledController::class)->only('index', 'show');

        // Only index exists in HomeController: POST /homes and GET|PATCH|DELETE /homes/{id} answered 500
        $server->resource('homes', HomeController::class)->only('index');
        $server->resource('listingfronts', ListingFrontController::class);

        $server->resource('stores', StoreController::class);
        $server->resource('termconditions', TermConditionController::class)->only('index', 'show');
        $server->resource('thankyous', ThankYouController::class);
        // Read-only: store/update had no auth check, so anyone could rename any seller's
        // collection or replace its picture (PATCH /pricings/{id}). Nothing on the site uses them.
        $server->resource('pricings', PricingController::class)->only('index', 'show');
        $server->resource('businesslists', BusinessController::class);
    });

/*
|--------------------------------------------------------------------------
| 5. CUSTOM PUBLIC LARAVEL ROUTES (No Authentication Required)
|--------------------------------------------------------------------------
| public.listings: paused listings are hidden here (see HidePausedListings).
*/
Route::prefix('v2')->middleware('public.listings')->group(function () {

    // HIGH-TRAFFIC STATIC FEEDS: Safe for public HTTP browser caching
    Route::middleware('cache.headers:public;max_age=600;etag')->group(function () {
        Route::get('home', [HomeController::class, 'index']);
        Route::get('service', [ServiceController::class, 'index']);
        Route::get('activitie', [ActivitieController::class, 'index']);
        Route::get('tour', [TourController::class, 'index']);

        Route::get('business', [BusinessController::class, 'index']);
    });

    // DYNAMIC SEARCH ROUTES: Publicly accessible without HTTP proxy header caching
    Route::get('search', [SearchController::class, 'getSearchListings']);
    Route::get('service/search', [SearchServiceController::class, 'getSearchServiceListings']);
    Route::get('activitie/search', [SearchActivitieController::class, 'getSearchActivitieListings']);
    Route::get('tour/search', [SearchTourController::class, 'getSearchTourListings']);
    Route::get('business/search', [SearchBusinessController::class, 'getSearchBusinessListings']);

    // Localized geo-searches
    Route::get('search/{city}', [SearchController::class, 'getSearchCity']);
    Route::get('search/{city}/{category}', [SearchController::class, 'getSearchCategory']);

    Route::get('searchactivitie/{city}', [SearchActivitieController::class, 'getSearchActivitieCity']);

    Route::get('searchtour/{city}', [SearchTourController::class, 'getSearchTourCity']);


    Route::get('searchservice/{city}', [SearchServiceController::class, 'getSearchServiceCity']);
    // The search{,activitie,tour,service}/{city}/.../{type} routes were removed: their controller
    // methods don't exist (every call was a 500) and nothing on the site uses them.

    // Catalog details & profiles
    Route::get('listings/{category}/{url}', [ListingFrontController::class, 'getListingsFront']);
    Route::get('listingpic/{category}/{url}', [DetailListingFrontController::class, 'getListingpic']);
    Route::get('stores/{url}', [StoreController::class, 'getStore']);

    // CMS & Dynamic SEO content hubs
    Route::get('article/{url}', [ArticleController::class, 'getArticle']);
    Route::get('blogfetsh', [BlogController::class, 'getBlogFetsh']);
    Route::get('blogsdata', [DetailBlogController::class, 'getblogsdata']);

    Route::get('checkoutdetails/{category}/{url}', [ReservationFrontController::class, 'getCheckoutDetails']);
    // Rate-limited (see 'bookings' in RouteServiceProvider): without a limit a script could flood
    // a store with fake bookings that block its calendar and fill its inbox.
    Route::post('checkout/{category}/{url}', [ReservationFrontController::class, 'createReservation'])->middleware('throttle:bookings');
    // Public like the booking above: guests can book, but "Apply" needed a login (401), so their
    // promo codes were refused. Rate-limited so codes can't be guessed in bulk.
    Route::post('checkout/discount', [ReservationFrontController::class, 'checkDiscount'])->middleware('throttle:20,1');

    Route::get('services/{url}', [ServicePageController::class, 'getService']);
    Route::get('servicepic/{url}', [ServicePageController::class, 'getServicepic']);

    Route::get('activities/{url}', [ActivitiePageController::class, 'getActivitie']);
    Route::get('activitiepic/{url}', [ActivitiePageController::class, 'getActivitiepic']);

    Route::get('tours/{url}', [TourPageController::class, 'getTour']);
    Route::get('tourpic/{url}', [TourPageController::class, 'getTourpic']);



    Route::get('thank-you/{checkout_id}', [ThankYouController::class, 'getThankYou']);
});




Broadcast::routes([
    'middleware' => ['auth:sanctum'],
    'prefix' => 'api/v2',
]);

Route::prefix('v2')->group(function () {
    // Stateless Secure Verification Links (No Closures -> Fully Cacheable)
    Route::get('/email/verify/{id}/{hash}', [EmailVerificationController::class, 'verify'])
        ->middleware(['signed', 'throttle:6,1'])
        ->name('verification.verify');

    // Resend Link (No Closures -> Fully Cacheable)
    Route::post('/email/verification-notification', [EmailVerificationController::class, 'resend'])
        ->middleware(['auth:sanctum', 'throttle:6,1'])
        ->name('verification.send');
});
