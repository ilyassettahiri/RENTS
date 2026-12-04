import { Navigate } from "react-router-dom";
import lazyPage from "lazy-page";
import Shop from "examples/Icons/Shop";
import Office from "examples/Icons/Office";
import SettingsIcon from "examples/Icons/Settings";
import Basket from "examples/Icons/Basket";
import Document from "examples/Icons/Document";
import SpaceShip from "examples/Icons/SpaceShip";
import CustomerSupport from "examples/Icons/CustomerSupport";
import CreditCard from "examples/Icons/CreditCard";


 // Admin


const Dashboard = lazyPage(() => import("admin/dashboard"));

const BecomeSeller = lazyPage(() => import("auth/become-seller"));


 // reservation

const ListReservation = lazyPage(() => import("admin/reservation/all"));
const ReservationCalendar = lazyPage(() => import("admin/reservation/calendar"));
const CreateReservation = lazyPage(() => import("admin/reservation/all/create-reservation"));
const DetailReservation = lazyPage(() => import("admin/reservation/all/detail-reservation"));
























  // message

const Message = lazyPage(() => import("admin/message"));









  // listing
const ListListing = lazyPage(() => import("admin/listing/all"));
const CreateListing = lazyPage(() => import("admin/listing/all/create-listing"));
const EditListing = lazyPage(() => import("admin/listing/all/edit-listing"));
const DetailListing = lazyPage(() => import("admin/listing/all/detail-listing"));


const ListBoosted = lazyPage(() => import("admin/listing/boosted"));



const ListCollection = lazyPage(() => import("admin/listing/collection"));
const CreateCollection = lazyPage(() => import("admin/listing/collection/create-collection"));
const Verification = lazyPage(() => import("admin/verification"));

const DetailCollection = lazyPage(() => import("admin/listing/collection/detail-collection"));





const ListDiscount = lazyPage(() => import("admin/listing/discount"));

const CreateDiscount = lazyPage(() => import("admin/listing/discount/create-discount"));
const DetailDiscount = lazyPage(() => import("admin/listing/discount/detail-discount"));



const ListDraft = lazyPage(() => import("admin/listing/draft"));













  // Customers
const ListCustomer = lazyPage(() => import("admin/customer/customer"));
const CreateCustomer = lazyPage(() => import("admin/customer/customer/create-customer"));
const DetailCustomer = lazyPage(() => import("admin/customer/customer/detail-customer"));



const ListReview = lazyPage(() => import("admin/customer/review"));
const DetailReview = lazyPage(() => import("admin/customer/review/detail-review"));




  // Analytics

const Analytics = lazyPage(() => import("admin/analytics"));


  // finance
const ListInvoice = lazyPage(() => import("admin/finance/invoice"));
const Overview = lazyPage(() => import("admin/finance/overview"));
const Paymentsettings = lazyPage(() => import("admin/finance/payment-settings"));



  // Onlinestore
const CreateStore = lazyPage(() => import("admin/store/create-store"));
const DetailStore = lazyPage(() => import("admin/store/detail-store"));
// Super-admin only (the sidebar hides it for others; the server refuses them too)
const StoreApplications = lazyPage(() => import("admin/store/applications"));
// The company's own subscription (status, paid until, how to pay, payment history)
const StoreSubscription = lazyPage(() => import("admin/store/subscription"));
const StoreVerification = lazyPage(() => import("admin/store/verification"));
const Plan = lazyPage(() => import("admin/store/plan"));







  // settings
const Account = lazyPage(() => import("admin/settings/account"));



const ListTeam = lazyPage(() => import("admin/settings/team"));
const DetailTeam = lazyPage(() => import("admin/settings/team/detail-team"));

const CreateTeam = lazyPage(() => import("admin/settings/team/create-team"));



const Security = lazyPage(() => import("admin/settings/security"));








// Soft UI Dashboard PRO React icons

const routes = [
  {
    type: "collapse",
    name: "Dashboard",
    key: "dashboard",
    icon: <Shop size="12px" />,
    route: "/dashboard",
    component: <Dashboard />,
    noCollapse: true,


    
  },


  
  {
   
    name: "Home",
    key: "home",
    icon: <Shop size="12px" />,
    route: "/",
    component: <Dashboard />,


    
  },





  // Admin

 // reservation


  {
    type: "collapse",
    name: "Reservations",
    key: "reservation",
    icon: <Basket size="12px" />,
    collapse: [

      
      // Every reservation whatever its status (pending, overdue, canceled... were in no list)
      {
        name: "All",
        key: "all-reservations",
        route: "/reservation/all",
        component: <ListReservation />,
      },

      // All bookings on a month calendar, coloured by status, filter per listing
      {
        name: "Calendar",
        key: "reservation-calendar",
        route: "/reservation/calendar",
        component: <ReservationCalendar />,
      },

      {
        name: "Active",
        key: "active",
        // Bookings: "Actif" / "Terminé" in French read wrong (une réservation)
        label: "In progress",
        route: "/reservation/active",
        // Opens the full bookings list on this tab (same bookings, more tools)
        component: <Navigate to="/reservation/all?status=active" replace />,
      },

      {
        name: "Upcoming",
        key: "upcoming",
        route: "/reservation/upcoming",
        // Opens the full bookings list on this tab (same bookings, more tools)
        component: <Navigate to="/reservation/all?status=upcoming" replace />,
      },
      
      
      {
        name: "Ending Today",
        key: "ending-today",
        route: "/reservation/ending-today",
        // Opens the full bookings list on this tab (same bookings, more tools)
        component: <Navigate to="/reservation/all?status=ending_today" replace />,
      },


      {
        name: "Completed",
        key: "completed",
        // Bookings: "Actif" / "Terminé" in French read wrong (une réservation)
        label: "Finished",
        route: "/reservation/completed",
        // Opens the full bookings list on this tab (same bookings, more tools)
        component: <Navigate to="/reservation/all?status=completed" replace />,
      },
      
      // {
      //   name: "Tracking",
      //   key: "tracking",
      //   route: "/reservation/tracking",
      //   component: <Tracking />,
      // },
    ],
  },




  // listing


  {
    type: "collapse",
    name: "Listings",
    key: "listing",
    icon: <Document size="12px" />,
    collapse: [
      {
        name: "All",
        key: "all",
        route: "/listing/all",
        component: <ListListing />,
      },

     

     
      
      {
        name: "Collections",
        key: "collection",
        route: "/listing/collection",
        component: <ListCollection />,
      },
      {
        name: "Discounts",
        key: "discount",
        route: "/listing/discount",
        component: <ListDiscount />,
      },
    ],
  },


  {
    noCollapse: true,
    name: "Create Listing",
    key: "create-listing",
    icon: <SettingsIcon size="12px" />,
    collapse: [
      {
        name: "Create Listing",
        key: "create-listing",
        route: "/listing/create-listing",
        component: <CreateListing />,
      },
      
      {
        name: "Edit Listing",
        key: "edit-listing",
        route: "/listing/edit-listing/:id",
        component: <EditListing />,
      },
      {
        name: "Detail Listing",
        key: "detail-listing",
        route: "/listing/detail-listing/:id",
        component: <DetailListing />,
      },
      {
        name: "Edit Boosted",
        key: "edit-boosted",
        route: "/listing/edit-boosted/:id",
        component: <EditListing />, // (was a template page with demo menus; old links now open the real editor)
      },
      {
        name: "Detail Boosted",
        key: "detail-boosted",
        route: "/listing/detail-boosted/:id",
        component: <DetailListing />, // (was a template page; old links open the real listing page)
      },
      {
        name: "Edit Completed",
        key: "edit-completed",
        route: "/listing/edit-completed/:id",
        component: <EditListing />, // (was a template page; old links open the real editor)
      },
      


      {
        name: "Become Seller",
        key: "become-seller",
        route: "/auth/become-seller",
        component: <BecomeSeller />,
      },


      {
        name: "Verification",
        key: "verification",
        route: "/verification",
        component: <Verification />,
      },



      {
        name: "Create Collection",
        key: "create-collection",
        route: "/collection/create-collection",
        component: <CreateCollection />,
      },
      
      
      {
        name: "Detail Collection",
        key: "detail-collection",
        route: "/collection/detail-collection/:id",
        component: <DetailCollection />,
      },



      {
        name: "Create Discount",
        key: "create-discount",
        route: "/discount/create-discount",
        component: <CreateDiscount />,
      },
      
      
      {
        name: "Detail Discount",
        key: "detail-discount",
        route: "/discount/detail-discount/:id",
        component: <DetailDiscount />,
      },


      // {
      //   name: "Create Team",
      //   key: "create-team",
      //   route: "/team/create-team",
      //   component: <CreateTeam />,
      // },
      
      // {
      //   name: "Detail Team",
      //   key: "detail-team",
      //   route: "/team/detail-team/:id",
      //   component: <DetailTeam />,
      // },
      

      {
        name: "Create Reservation",
        key: "create-reservation",
        route: "/reservation/create-reservation",
        component: <CreateReservation />,
      },
      
      
      {
        name: "Detail Reservation",
        key: "detail-reservation",
        route: "/reservation/detail-reservation/:id",
        component: <DetailReservation />,
      },


      
      {
        name: "Detail Checking Out",
        key: "detail-ending-today",
        route: "/reservation/detail-ending-today/:id",
        component: <DetailReservation />, // (old page with a fake renter; old links open the real reservation page)
      },

    
      {
        name: "Detail Currently Hosting",
        key: "detail-currently-hosting",
        route: "/reservation/detail-active/:id",
        component: <DetailReservation />, // (old page with a fake renter)
      },


    
      {
        name: "Detail Upcoming",
        key: "detail-upcoming",
        route: "/reservation/detail-upcoming/:id",
        component: <DetailReservation />, // (old page with a fake renter)
      },


      {
        name: "Detail Review",
        key: "detail-review",
        route: "/review/detail-review/:id",
        component: <DetailReview />,
      },


      {
        name: "Create Customer",
        key: "create-customer",
        route: "/customer/create-customer",
        component: <CreateCustomer />,
      },
      
      
      {
        name: "Detail Customer",
        key: "detail-customer",
        route: "/customer/detail-customer/:id",
        component: <DetailCustomer />,
      },



    ],
  },


 




  // Customers


  {
    type: "collapse",
    name: "Customers",
    key: "customers",
    icon: <CustomerSupport size="12px" />,
    collapse: [
      {
        name: "Customers",
        key: "all-customers",
        route: "/customers/all-customers",
        component: <ListCustomer />,
      },
      {
        name: "Reviews",
        key: "reviews",
        route: "/customers/reviews",
        component: <ListReview />,
      },
      
    ],
  },



  // Analytics


  {
    type: "collapse",
    name: "Analytics",
    key: "analytics",
    icon: <SpaceShip size="12px" />,
    route: "/analytics",
    component: <Analytics />,
    noCollapse: true,

    
  },



  // finance


  {
    type: "collapse",
    name: "Finances",
    key: "finance",
    icon: <CreditCard size="12px" />,
    collapse: [
      {
        name: "Overview",
        key: "overview",
        route: "/finance/overview",
        component: <Overview />,
      },
      // {
      //   name: "Payment Settings",
      //   key: "payment-settings",
      //   route: "/finance/payment-settings",
      //   component: <Paymentsettings />,
      // },
      // {
      //   name: "Invoices",
      //   key: "invoices",
      //   route: "/finance/invoices",
      //   component: <ListInvoice />,
      // },
      
    ],
  },



  // Onlinestore



  {
    type: "collapse",
    name: "Store",
    key: "store",
    icon: <Office size="12px" />,
    collapse: [
      {
        name: "Create Store",
        key: "create-store",
        route: "/store/create-store",
        component: <CreateStore />,
      },
      {
        name: "Detail Store",
        key: "detail-store",
        route: "/store/detail-store",
        component: <DetailStore />,
      },
      {
        // Verified businesses only: company details and documents
        name: "Verification",
        key: "store-verification",
        route: "/store/verification",
        component: <StoreVerification />,
      },
      {
        name: "Subscription",
        key: "store-subscription",
        route: "/store/subscription",
        component: <StoreSubscription />,
      },
      {
        // Super-admins only (see Sidenav): opens admin.rents.ma; old /store/applications links redirect there
        name: "Admin dashboard",
        key: "store-applications",
        href: "https://admin.rents.ma/dashboard/companies/",
        route: "/store/applications",
        component: <StoreApplications />,
      },
      // {
      //   name: "Plan",
      //   key: "plan",
      //   route: "/store/plan",
      //   component: <Plan />,
      // },
      
    ],
  },

  { type: "divider", key: "divider-1" },

  // settings


  {
    type: "collapse",
    name: "Settings",
    key: "settings",
    icon: <SettingsIcon size="12px" />,
    collapse: [
      {
        name: "Account",
        key: "account",
        route: "/settings/account",
        component: <Account />,
      },
      // {
      //   name: "Team",
      //   key: "team",
      //   route: "/settings/team",
      //   component: <ListTeam />,
      // },
      {
        name: "Security",
        key: "security",
        route: "/settings/security",
        component: <Security />,
      },
      
    ],
  },

  

 
  




];

export default routes;
