<?php

namespace App\JsonApi\V2;

use App\JsonApi\V2\Categories\CategorySchema;
use App\JsonApi\V2\Collections\CollectionSchema;
use App\JsonApi\V2\Discounts\DiscountSchema;
use App\JsonApi\V2\Customers\CustomerSchema;
use App\JsonApi\V2\Listings\ListingSchema;



use App\JsonApi\V2\Items\ItemSchema;
use App\JsonApi\V2\Permissions\PermissionSchema;
use App\JsonApi\V2\Roles\RoleSchema;
use App\JsonApi\V2\Tags\TagSchema;
use App\JsonApi\V2\Users\UserSchema;
use LaravelJsonApi\Core\Document\JsonApi;
use LaravelJsonApi\Core\Server\Server as BaseServer;


use App\JsonApi\V2\Reviews\ReviewSchema;

use App\JsonApi\V2\Favorites\FavoriteSchema;
use App\JsonApi\V2\Favoritestores\FavoritestoreSchema;

use App\JsonApi\V2\Conversations\ConversationSchema;


use App\JsonApi\V2\Reviewreplys\ReviewreplySchema;


use App\JsonApi\V2\Checkingouts\CheckingoutSchema;
use App\JsonApi\V2\Upcomings\UpcomingSchema;

use App\JsonApi\V2\Currentlyhostings\CurrentlyhostingSchema;


use App\JsonApi\V2\Reservations\ReservationSchema;
use App\JsonApi\V2\Activities\ActivitySchema;
use App\JsonApi\V2\Apartments\ApartmentSchema;
use App\JsonApi\V2\Boats\BoatSchema;
use App\JsonApi\V2\Cameras\CameraSchema;
use App\JsonApi\V2\Caravans\CaravanSchema;
use App\JsonApi\V2\Cars\CarSchema;
use App\JsonApi\V2\Electricaltools\ElectricaltoolSchema;
use App\JsonApi\V2\Mechanicaltools\MechanicaltoolSchema;
use App\JsonApi\V2\Motos\MotoSchema;
use App\JsonApi\V2\Riads\RiadSchema;
use App\JsonApi\V2\Scooters\ScooterSchema;
use App\JsonApi\V2\Services\ServiceSchema;
use App\JsonApi\V2\Surfs\SurfSchema;
use App\JsonApi\V2\Taxiaeroports\TaxiaeroportSchema;
use App\JsonApi\V2\Transportations\TransportationSchema;
use App\JsonApi\V2\Velos\VeloSchema;
use App\JsonApi\V2\Villas\VillaSchema;

use App\JsonApi\V2\Onlinestores\OnlinestoreSchema;


use App\JsonApi\V2\Activitiesimg\ActivityimgSchema;
use App\JsonApi\V2\Apartmentsimg\ApartmentimgSchema;
use App\JsonApi\V2\Carsimg\CarimgSchema;
use App\JsonApi\V2\Mechanicaltoolsimg\MechanicaltoolimgSchema;
use App\JsonApi\V2\Motosimg\MotoimgSchema;
use App\JsonApi\V2\Riadsimg\RiadimgSchema;
use App\JsonApi\V2\Scootersimg\ScooterimgSchema;
use App\JsonApi\V2\Servicesimg\ServiceimgSchema;
use App\JsonApi\V2\Surfsimg\SurfimgSchema;
use App\JsonApi\V2\Taxiaeroportsimg\TaxiaeroportimgSchema;
use App\JsonApi\V2\Transportationsimg\TransportationimgSchema;
use App\JsonApi\V2\Velosimg\VeloimgSchema;
use App\JsonApi\V2\Villasimg\VillaimgSchema;



use App\JsonApi\V2\Abouts\AboutSchema;
use App\JsonApi\V2\Accountfronts\AccountfrontSchema;
use App\JsonApi\V2\Accounts\AccountSchema;
use App\JsonApi\V2\Analytics\AnalyticsSchema;
use App\JsonApi\V2\Articles\ArticleSchema;
use App\JsonApi\V2\Blogs\BlogSchema;
use App\JsonApi\V2\Boosteds\BoostedSchema;
use App\JsonApi\V2\Businesslists\BusinesslistSchema;
use App\JsonApi\V2\Cancelleds\CancelledSchema;
use App\JsonApi\V2\Checkouts\CheckoutSchema;
use App\JsonApi\V2\Completedfronts\CompletedfrontSchema;
use App\JsonApi\V2\Completeds\CompletedSchema;
use App\JsonApi\V2\Contacts\ContactSchema;
use App\JsonApi\V2\Currentlyhostingfronts\CurrentlyhostingfrontSchema;
use App\JsonApi\V2\Dashboardfronts\DashboardfrontSchema;
use App\JsonApi\V2\Dashboards\DashboardSchema;
use App\JsonApi\V2\Drafts\DraftSchema;
use App\JsonApi\V2\Faqs\FaqSchema;
use App\JsonApi\V2\Finances\FinanceSchema;
use App\JsonApi\V2\Helps\HelpSchema;
use App\JsonApi\V2\Homes\HomeSchema;
use App\JsonApi\V2\Invoicefronts\InvoicefrontSchema;
use App\JsonApi\V2\Invoices\InvoiceSchema;
use App\JsonApi\V2\Listingfronts\ListingfrontSchema;
use App\JsonApi\V2\Messagefronts\MessagefrontSchema;
use App\JsonApi\V2\Messages\MessageSchema;
use App\JsonApi\V2\Paymentfronts\PaymentfrontSchema;
use App\JsonApi\V2\Payments\PaymentSchema;
use App\JsonApi\V2\Plans\PlanSchema;
use App\JsonApi\V2\Reservationfronts\ReservationfrontSchema;
use App\JsonApi\V2\Reviewfronts\ReviewfrontSchema;
use App\JsonApi\V2\Servicepages\ServicepageSchema;
use App\JsonApi\V2\Stores\StoreSchema;
use App\JsonApi\V2\Termconditions\TermconditionSchema;
use App\JsonApi\V2\Thankyous\ThankyouSchema;
use App\JsonApi\V2\Trackings\TrackingSchema;
use App\JsonApi\V2\Upcomingfronts\UpcomingfrontSchema;
use App\JsonApi\V2\Teams\TeamSchema;
use App\JsonApi\V2\Securities\SecuritySchema;
use App\JsonApi\V2\Pricings\PricingSchema;









class Server extends BaseServer
{
    /**
     * The base URI namespace for this server.
     *
     * @var string
     */
    protected string $baseUri = '/api/v2';

    /**
     * Bootstrap the server when it is handling an HTTP request.
     *
     * @return void
     */
    public function serving(): void
    {
        // no-op
    }

    /**
     * Get the server's list of schemas.
     *
     * @return array
     */
    protected function allSchemas(): array
    {
        return [
            CategorySchema::class,


            CollectionSchema::class,
            DiscountSchema::class,
            CustomerSchema::class,
            ItemSchema::class,
            PermissionSchema::class,
            RoleSchema::class,
            TagSchema::class,
            UserSchema::class,

            UpcomingSchema::class,

            CheckingoutSchema::class,

            CurrentlyhostingSchema::class,

            ReservationSchema::class,
            ReviewSchema::class,
            ReviewreplySchema::class,

            FavoriteSchema::class,
            FavoritestoreSchema::class,

            ConversationSchema::class,

            OnlinestoreSchema::class,


            TeamSchema::class,

            ListingSchema::class,
            ActivitySchema::class,
            ApartmentSchema::class,
            BoatSchema::class,
            CameraSchema::class,
            CaravanSchema::class,
            CarSchema::class,
            ElectricaltoolSchema::class,
            MechanicaltoolSchema::class,
            MotoSchema::class,
            RiadSchema::class,
            ScooterSchema::class,
            ServiceSchema::class,
            SurfSchema::class,
            TaxiaeroportSchema::class,
            TransportationSchema::class,
            VeloSchema::class,
            VillaSchema::class,



            ActivityimgSchema::class,
            ApartmentimgSchema::class,
            CarimgSchema::class,
            MechanicaltoolimgSchema::class,
            MotoimgSchema::class,
            RiadimgSchema::class,
            ScooterimgSchema::class,
            ServiceimgSchema::class,
            SurfimgSchema::class,
            TaxiaeroportimgSchema::class,
            TransportationimgSchema::class,
            VeloimgSchema::class,
            VillaimgSchema::class,



            AboutSchema::class,
            AccountfrontSchema::class,
            AccountSchema::class,
            AnalyticsSchema::class,
            ArticleSchema::class,
            BlogSchema::class,
            BoostedSchema::class,
            BusinesslistSchema::class,
            CancelledSchema::class,
            CheckoutSchema::class,
            CompletedfrontSchema::class,
            CompletedSchema::class,
            ContactSchema::class,
            CurrentlyhostingfrontSchema::class,
            DashboardfrontSchema::class,
            DashboardSchema::class,
            DraftSchema::class,
            FaqSchema::class,
            FinanceSchema::class,
            HelpSchema::class,
            HomeSchema::class,
            InvoicefrontSchema::class,
            InvoiceSchema::class,
            ListingfrontSchema::class,
            MessagefrontSchema::class,
            MessageSchema::class,
            PaymentfrontSchema::class,
            PaymentSchema::class,
            PlanSchema::class,
            ReservationfrontSchema::class,
            ReviewfrontSchema::class,
            SecuritySchema::class,
            ServicepageSchema::class,
            StoreSchema::class,
            TermconditionSchema::class,
            ThankyouSchema::class,
            TrackingSchema::class,
            UpcomingfrontSchema::class,

            PricingSchema::class,



        ];
    }

    public function jsonApi(): JsonApi
    {
        return JsonApi::make('2.0');
    }
}
