/* eslint-disable react/prop-types */
import { useEffect, useContext, Suspense, Component } from "react";
import { Routes, Route, Navigate, useNavigate, useLocation, matchPath } from "react-router-dom";
import { useTranslation } from "react-i18next";

import { setupAxiosInterceptors } from "services/interceptor";

// @mui material components
import { ThemeProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import Box from "@mui/material/Box";
import CircularProgress from "@mui/material/CircularProgress";
import Typography from "@mui/material/Typography";

// Soft UI Dashboard PRO React themes
import theme from "assets/theme";
import SoftButton from "components/SoftButton";
import { Toaster } from "sonner";
import i18n from "i18next";

import listroutes from "routes";
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import PageLayout from "examples/LayoutContainers/PageLayout";

import { AuthContext } from "context";
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'; 
import ProtectedRoute from "examples/ProtectedRoute";

import lazyPage from "lazy-page";

// Login / sign-up pages load only when opened (logged-in sellers never need them in the
// first download).
const Login = lazyPage(() => import("auth/login"));
const Register = lazyPage(() => import("auth/register"));
const ForgotPassword = lazyPage(() => import("auth/forgot-password"));
const ResetPassword = lazyPage(() => import("auth/reset-password"));
const BecomeSeller = lazyPage(() => import("auth/become-seller"));

// Declared outside the component lifecycle to guarantee absolute 
// cache state stability and prevent memory flushing across SPA renders.
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false, // Prevents aggressive api hammers on background dashboards
      retry: 1,
    },
  },
});

// Shown inside the dashboard frame (sidebar and top bar stay) while a page's code loads.
function PageLoading() {
  return (
    <Box display="flex" justifyContent="center" alignItems="center" minHeight="50vh">
      <CircularProgress size={32} />
    </Box>
  );
}

// If a page's code still cannot be downloaded (for example the connection dropped), show a
// short message with a Reload button instead of a blank screen.
class PageLoadError extends Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error) {
    // kept in the browser console for support (the screen below replaces the page)
    console.error("Page error:", error);
  }

  // In the seller's language, with a way back to the dashboard and to help (it said only
  // "This page could not be loaded. / Reload", in English).
  render() {
    if (!this.state.failed) return this.props.children;
    const t = (k) => i18n.t(k);
    return (
      <Box display="flex" flexDirection="column" justifyContent="center" alignItems="center" textAlign="center" minHeight="50vh" gap={1.5} px={2}>
        <Typography variant="h5" fontWeight="bold">{t("This page could not be loaded.")}</Typography>
        <Typography variant="body2" color="text.secondary" maxWidth={420}>
          {t("Check your connection and try again. If it keeps happening, contact us.")}
        </Typography>
        <Box display="flex" gap={1} flexWrap="wrap" justifyContent="center" mt={1}>
          <SoftButton variant="gradient" color="info" size="small" onClick={() => window.location.reload()}>
            {t("Reload")}
          </SoftButton>
          <SoftButton variant="outlined" color="info" size="small" onClick={() => window.location.assign("/dashboard")}>
            {t("Back to dashboard")}
          </SoftButton>
        </Box>
        <Typography
          component="a"
          href={`https://wa.me/212673044836?text=${encodeURIComponent(`${t("Hello, a page of the seller dashboard does not load:")} ${window.location.href}`)}`}
          target="_blank"
          rel="noopener noreferrer"
          variant="button"
          sx={{ color: "#128c7e", fontWeight: 600, mt: 1 }}
        >
          {t("Contact us on WhatsApp")}
        </Typography>
      </Box>
    );
  }
}

// Browser tab title for each page ("Réservations · Toutes | RENTS.ma"). Every tab of the
// portal said "Rents.ma", so a seller with several open couldn't tell them apart (2026-12-03).
const AUTH_TITLES = {
  "/auth/login": "Sign in",
  "/auth/register": "Create your seller account",
  "/auth/forgot-password": "Forgot your password?",
  "/auth/reset-password": "Choose a new password",
  "/auth/become-seller": "Become a seller",
};
// Internal page names that read badly in a tab: show the page they are a version of.
const TITLE_ALIASES = {
  "Edit Boosted": "Edit Listing",
  "Edit Completed": "Edit Listing",
  "Detail Boosted": "Detail Listing",
  "Detail Checking Out": "Detail Reservation",
  "Detail Currently Hosting": "Detail Reservation",
  "Detail Upcoming": "Detail Reservation",
};
// Sidebar names that only make sense under their section ("All" -> "Reservations · All").
const NEEDS_SECTION = new Set(["All", "Calendar", "Active", "Upcoming", "Ending Today", "Completed", "Overview"]);

const flattenTitles = (list, section) =>
  list.flatMap((r) => {
    if (r.collapse) return flattenTitles(r.collapse, r.name);
    if (!r.route || r.route === "/") return [];
    return [{ path: r.route, name: TITLE_ALIASES[r.name] || r.name, section: NEEDS_SECTION.has(r.name) ? section : null }];
  });
const PAGE_TITLES = flattenTitles(listroutes);
// The bookings list keeps its filter in ?status= (the menu's Active, Upcoming... open it that way):
// name the tab after the filter, worded like the filter's button on that page.
const STATUS_TITLE_WORDS = { active: "In progress", completed: "Finished" };
const statusTitle = (st) => (st && st !== "all" ? STATUS_TITLE_WORDS[st] || st.replace("_", " ").replace(/^\w/, (c) => c.toUpperCase()) : null);

function PageTitle() {
  const { pathname, search } = useLocation();
  const { t, i18n: i18nInstance } = useTranslation();
  useEffect(() => {
    const authTitle = AUTH_TITLES[pathname.replace(/\/+$/, "")];
    let title = authTitle ? t(authTitle) : null;
    if (!title) {
      const page = PAGE_TITLES.find((r) => matchPath(r.path, pathname));
      const status = statusTitle(new URLSearchParams(search).get("status"));
      const name = status && page?.path === "/reservation/all" ? status : page?.name;
      if (page) title = page.section ? `${t(page.section)} · ${t(name)}` : t(name);
    }
    document.title = title ? `${title} | RENTS.ma` : "RENTS.ma";
  }, [pathname, search, t, i18nInstance.language]);
  return null;
}

export default function App() {
  const navigate = useNavigate();
  const authContext = useContext(AuthContext);

  // Synchronized Interceptor Core Setup
  useEffect(() => {
    setupAxiosInterceptors(() => {
      authContext.logout();
      navigate("/auth/login", { replace: true });
    });
  }, [authContext, navigate]);

  // SUCCESS: Halt routing lifecycle completely until cookies are verified
  if (!authContext.initialized) {
    return null; 
  }

  // Uses flatMap to guarantee a perfectly clean, flat 1D array of active <Route /> items
  const getRoutes = (allRoutes) =>
    allRoutes.flatMap((route) => {
      if (route.collapse) {
        return getRoutes(route.collapse);
      }
      if (route.route) {
        return [
          <Route
            path={route.route}
            element={
              <ProtectedRoute>
                {/* key: a fresh error state for each page, so one page's error doesn't stay on the next */}
                <PageLoadError key={route.key}>
                  <Suspense fallback={<PageLoading />}>{route.component}</Suspense>
                </PageLoadError>
              </ProtectedRoute>
            }
            key={route.key}
          />
        ];
      }
      return [];
    });

  const renderAppRoutes = () => (
    <Routes>
      {/* Authentication Subdomain Routes */}
      <Route path="/auth" element={<PageLayout width={4} />}>
        <Route index element={<Navigate to="login" replace />} />
        <Route path="login" element={<Suspense fallback={<PageLoading />}><Login /></Suspense>} />
        <Route path="register" element={<Suspense fallback={<PageLoading />}><Register /></Suspense>} />
        <Route path="forgot-password" element={<Suspense fallback={<PageLoading />}><ForgotPassword /></Suspense>} />
        <Route path="reset-password" element={<Suspense fallback={<PageLoading />}><ResetPassword /></Suspense>} />
        
        {/* Protected Vendor Onboarding Route */}
        <Route 
          path="become-seller" 
          element={
            <ProtectedRoute>
              <Suspense fallback={<PageLoading />}>
                <BecomeSeller />
              </Suspense>
            </ProtectedRoute>
          } 
        />

        <Route path="*" element={<Navigate to="login" replace />} />
      </Route>

      {/* Protected Dashboard Core */}
      <Route 
        path="/" 
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        {getRoutes(listroutes)}
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Route>

      {/* Global Fallback Redirect */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {/* Toast messages (toast.success / toast.error from components/snackbar, which re-exports
            sonner). No toaster was mounted, so none ever showed. sonner's own styling is used:
            the template's styled toaster expects a different theme and crashed here. */}
        <Toaster position="top-right" richColors closeButton />
        <PageTitle />
        {renderAppRoutes()}
      </ThemeProvider>
    </QueryClientProvider>
  );
}