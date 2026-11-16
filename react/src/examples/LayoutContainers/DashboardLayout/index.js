import { useState, useEffect, useContext, useMemo } from "react";
import { Outlet } from 'react-router-dom';
import routes from "routes";

import CrudService from "services/cruds-service";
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

  // Consolidated Fleet Statistics State
  const [metrics, setMetrics] = useState({
    reservationUpcoming: 0,
    reservationActive: 0,
    reservationEndingToday: 0,
    reservationCompleted: 0,
  });

  const [isLoading, setIsLoading] = useState(true);

  // Derive user details directly from Context (Zero API Calls)
  const profileData = authContext.user;
  // Same object until the profile changes (it was rebuilt on every render).
  const userDetails = useMemo(
    () => ({
      name: profileData?.attributes?.name || "",
      email: profileData?.attributes?.email || "",
      emailVerified: profileData?.attributes?.email_verified_at,
      userId: profileData?.id || null,
      image: profileData?.attributes?.profile_image || "",
    }),
    [profileData]
  );

  useEffect(() => {
    const fetchDashboardCoreData = async () => {
      try {
        if (!authContext.isAuthenticated || !profileData?.id) return;

        // Hydrate permissions safely
        await getPermissions(profileData.id);

        // Fetch ONLY reservations (Single API call)
        const reservationsResponse = await CrudService.getReservations();
        const reservations = reservationsResponse?.data || [];

        setMetrics({
          reservationUpcoming: reservations.filter(res => res?.attributes?.status === 'upcoming').length,
          reservationActive: reservations.filter(res => res?.attributes?.status === 'active').length,
          reservationEndingToday: reservations.filter(res => res?.attributes?.status === 'ending_today').length,
          reservationCompleted: reservations.filter(res => ['completed', 'canceled'].includes(res?.attributes?.status)).length,
        });

      } catch (err) {
        console.error('Error hydrating dashboard metrics:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardCoreData();
  }, [authContext.isAuthenticated, profileData?.id]);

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
        hasStore={authContext.hasStore}
        reservationUpcoming={metrics.reservationUpcoming}
        reservationEndingToday={metrics.reservationEndingToday}
        reservationActive={metrics.reservationActive}
        reservationCompleted={metrics.reservationCompleted}
      />
      
      <Outlet />
      
      <Footer />
    </SoftBox>
  );
}

export default DashboardLayout;