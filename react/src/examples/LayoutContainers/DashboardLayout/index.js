import { useState, useEffect, useContext, useMemo } from "react";
import { Outlet } from 'react-router-dom';
import routes from "routes";

import CrudService from "services/cruds-service";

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

        // (A getPermissions() call used to run here first: a second, heavier users/{id} request
        // whose result was never used. The app's CASL ability is never filled from it.)

        // Sidebar numbers: counted on the server (this used to download every reservation
        // with all its fields just to count them).
        const counts = (await CrudService.getReservationCounts())?.data || {};

        setMetrics({
          reservationUpcoming: counts.upcoming || 0,
          reservationActive: counts.active || 0,
          reservationEndingToday: counts.ending_today || 0,
          // "Completed" now opens the bookings list on its Completed tab (canceled bookings have
          // their own tab), so count completed only; `completed` also included canceled.
          reservationCompleted: counts.by_status?.completed ?? counts.completed ?? 0,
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