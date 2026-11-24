import { useState, useEffect, useContext, useMemo } from "react";
import { Outlet } from 'react-router-dom';
import { useTranslation } from "react-i18next";
import Alert from "@mui/material/Alert";
import SoftTypography from "components/SoftTypography";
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
  const { t } = useTranslation();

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
      
      {/* Phase 3A: the store's approval state (listings stay off rents.ma until approved) */}
      {profileData?.attributes?.store_status && profileData.attributes.store_status !== "approved" && (
        <Alert severity={profileData.attributes.store_status === "pending_review" ? "info" : "warning"} sx={{ mt: 2 }}>
          <SoftTypography variant="button" color="dark" fontWeight="regular">
            {profileData.attributes.store_status === "pending_review" &&
              t("Your store is under review. You can already add your listings: they will appear on rents.ma as soon as we approve your store, usually within 24 hours.")}
            {profileData.attributes.store_status === "rejected" &&
              `${t("Your store needs changes before it can be approved.")} ${profileData.attributes.store_rejection_reason ? `${t("Reason:")} ${profileData.attributes.store_rejection_reason}. ` : ""}${t("Update your store details to apply again.")}`}
            {profileData.attributes.store_status === "suspended" &&
              `${t("Your store is suspended: your listings are not visible on rents.ma. Bookings already made are kept.")} ${profileData.attributes.store_rejection_reason ? `${t("Reason:")} ${profileData.attributes.store_rejection_reason}` : ""}`}
          </SoftTypography>
        </Alert>
      )}

      <Outlet />
      
      <Footer />
    </SoftBox>
  );
}

export default DashboardLayout;