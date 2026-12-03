import { useState, useEffect, useContext, useMemo } from "react";
import { NavLink, Outlet } from 'react-router-dom';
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
  const { t, i18n } = useTranslation();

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
      
      {/* Partner terms: a version to accept (new partners, or after a significant change) */}
      {profileData?.attributes?.partner_terms_needed && (
        <Alert severity="info" sx={{ mt: 2 }}>
          <SoftTypography variant="button" color="dark" fontWeight="regular">
            {t("Please read and accept the RENTS.ma partner terms.")}{" "}
            <NavLink to="/store/verification" style={{ fontWeight: 600 }}>{t("Accept the terms")}</NavLink>
          </SoftTypography>
        </Alert>
      )}

      {/* Verified businesses only: documents to send before the store can be approved */}
      {profileData?.attributes?.store_verification && profileData.attributes.store_verification !== "verified" && (
        <Alert severity={profileData.attributes.store_verification === "changes_requested" ? "error" : profileData.attributes.store_verification === "submitted" ? "info" : "warning"} sx={{ mt: 2 }}>
          <SoftTypography variant="button" color="dark" fontWeight="regular">
            {profileData.attributes.store_verification === "submitted"
              ? t("Thank you: we are checking your company documents, usually within 24 hours. You can already add your listings.")
              : profileData.attributes.store_verification === "changes_requested"
                ? t("One of your company documents was refused. Please upload a new one.")
                : t("RENTS.ma only works with registered companies. Send your company details and documents so we can approve your store.")}{" "}
            {profileData.attributes.store_verification !== "submitted" && (
              <NavLink to="/store/verification" style={{ fontWeight: 600 }}>{t("Verify my company")}</NavLink>
            )}
          </SoftTypography>
        </Alert>
      )}

      {/* Phase 3A: the store's approval state (listings stay off rents.ma until approved) */}
      {profileData?.attributes?.store_status && profileData.attributes.store_status !== "approved" && !(profileData.attributes.store_status === "pending_review" && profileData.attributes.store_verification && profileData.attributes.store_verification !== "verified") && (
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

      {/* Phase 3B: subscription (paying stores only; the server sends the stage) */}
      {(() => {
        const a = profileData?.attributes || {};
        const stage = a.store_subscription_stage;
        if (!stage || stage === "none" || a.store_status !== "approved") return null;
        const locale = i18n.language === "fr" ? "fr-FR" : "en-GB";
        const day = (iso) => (iso ? new Date(iso).toLocaleDateString(locale, { day: "numeric", month: "long", year: "numeric" }) : "");
        const trial = a.store_subscription_status === "trial";
        let text = "";
        if (stage === "remind_7" || stage === "remind_1") {
          text = trial
            ? t("Your free month ends on {{date}}. To keep your listings online, pay your subscription ({{price}} DH / month).", { date: day(a.store_subscription_ends_at), price: a.subscription_price })
            : t("Your subscription ends on {{date}}. To keep your listings online, renew it ({{price}} DH / month).", { date: day(a.store_subscription_ends_at), price: a.subscription_price });
        } else if (stage === "overdue") {
          text = t("Payment due: your listings will be hidden on rents.ma on {{date}} if we don't receive your payment ({{price}} DH / month).", { date: day(a.store_hidden_from), price: a.subscription_price });
        } else if (stage === "hidden") {
          text = t("Your listings are hidden on rents.ma because the subscription is unpaid. They come back online as soon as your payment is recorded ({{price}} DH / month). Bookings already made are kept.", { price: a.subscription_price });
        }
        return (
          <Alert severity={stage === "hidden" ? "error" : stage === "overdue" ? "warning" : "info"} sx={{ mt: 2 }}>
            <SoftTypography variant="button" color="dark" fontWeight="regular" display="block">
              {text}
            </SoftTypography>
            {a.subscription_payment_instructions && (
              <SoftTypography variant="caption" color="dark" display="block" mt={0.5} sx={{ whiteSpace: "pre-line" }}>
                {t("How to pay:")} {a.subscription_payment_instructions}
              </SoftTypography>
            )}
          </Alert>
        );
      })()}

      <Outlet />
      
      <Footer />
    </SoftBox>
  );
}

export default DashboardLayout;