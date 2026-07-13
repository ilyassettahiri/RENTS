import { useState, useEffect, useContext } from "react";
import { Outlet } from 'react-router-dom';
import routes from "routes";

import CrudService from "services/cruds-service";
import AuthService from "services/auth-service";
import { getPermissions } from "config/Permissions";

// Soft UI Dashboard PRO React components
import SoftBox from "components/SoftBox";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import Sidenav from "examples/Sidenav";
import Footer from "examples/Footer";

import { useSoftUIController, AuthContext } from "context";

function DashboardLayout() {
  const [controller] = useSoftUIController();
  const { miniSidenav } = controller;
  const authContext = useContext(AuthContext);

  const [userDetails, setUserDetails] = useState({ 
    name: "", 
    email: "", 
    image: "", 
    emailVerified: true, 
    userId: null 
  });

  // Consolidated Fleet Statistics State
  const [metrics, setMetrics] = useState({
    listingAll: 0,
    listingCompleted: 0,
    listingDraft: 0,
    listingBoosted: 0,
    reservationUpcoming: 0,
    reservationCurrently: 0,
    reservationCheckout: 0,
    reservationAll: 0,
  });

  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardCoreData = async () => {
      try {
        if (!authContext.isAuthenticated) return;

        // Fetch profile once and read directly from its attributes
        const response = await AuthService.getProfile();
        const profileData = response?.data;
        const userId = profileData?.id;

        setUserDetails({
          name: profileData?.attributes?.name || "",
          email: profileData?.attributes?.email || "",
          emailVerified: profileData?.attributes?.email_verified_at,
          userId: userId,
          image: profileData?.attributes?.profile_image || "",
        });

        // Hydrate global context permissions hooks safely
        if (userId) {
          await getPermissions(userId);
          // Sync context state if necessary (e.g., if context needs to fetch again)
          await authContext.getCurrentUser();
        }

        // Concurrent metric aggregation requests
        const [listingsResponse, reservationsResponse] = await Promise.all([
          CrudService.getListings(),
          CrudService.getReservations()
        ]);

        const listings = listingsResponse?.data || [];
        const reservations = reservationsResponse?.data || [];

        setMetrics({
          listingAll: listings.length,
          listingCompleted: listings.filter(item => item?.attributes?.status === 'completed').length,
          listingDraft: listings.filter(item => item?.attributes?.status === 'inactive').length,
          listingBoosted: listings.filter(item => item?.attributes?.status === 'boosted').length,
          reservationAll: reservations.length,
          reservationUpcoming: reservations.filter(res => res?.attributes?.status === 'pending').length,
          reservationCurrently: reservations.filter(res => res?.attributes?.status === 'active').length,
          reservationCheckout: reservations.filter(res => res?.attributes?.status === 'completed').length,
        });

      } catch (err) {
        console.error('Error hydrating dashboard layout states:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardCoreData();
  }, [authContext.isAuthenticated]);

  return (
    <SoftBox
      sx={({ breakpoints, transitions, functions: { pxToRem } }) => ({
        px: { xs: 1, md: 2 },
        position: "relative",
        [breakpoints.up("xl")]: {
          marginLeft: miniSidenav ? pxToRem(120) : pxToRem(300),
          transition: transitions.create(["margin-left", "margin-right"], {
            easing: transitions.easing.easeInOut,
            duration: transitions.duration.standard,
          }),
        },
      })}
    >
      <DashboardNavbar userDetails={userDetails} />
      
      <Sidenav
        routes={routes}
        hasStore={authContext.hasStore} // Read directly from centralized Context state
        listingAll={metrics.listingAll}
        listingCompleted={metrics.listingCompleted}
        listingDraft={metrics.listingDraft}
        listingBoosted={metrics.listingBoosted}
        reservationUpcoming={metrics.reservationUpcoming}
        reservationCheckout={metrics.reservationCheckout}
        reservationCurrently={metrics.reservationCurrently}
        reservationAll={metrics.reservationAll}
      />
      
      {/* Dynamic sub-route rendering window */}
      <Outlet />
      
      <Footer />
    </SoftBox>
  );
}

export default DashboardLayout;