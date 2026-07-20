/* eslint-disable react/prop-types */
import { useEffect, useContext } from "react";
import { Routes, Route, Navigate, useNavigate } from "react-router-dom";

import { setupAxiosInterceptors } from "services/interceptor";

// @mui material components
import { ThemeProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";

// Soft UI Dashboard PRO React themes
import theme from "assets/theme";

import listroutes from "routes";
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import PageLayout from "examples/LayoutContainers/PageLayout";

import { AuthContext } from "context";
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'; 
import ProtectedRoute from "examples/ProtectedRoute";

import Login from "auth/login";
import Register from "auth/register";
import ForgotPassword from "auth/forgot-password";
import ResetPassword from "auth/reset-password";
import BecomeSeller from "auth/become-seller";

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
                {route.component}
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
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        <Route path="forgot-password" element={<ForgotPassword />} />
        <Route path="reset-password" element={<ResetPassword />} />
        
        {/* Protected Vendor Onboarding Route */}
        <Route 
          path="become-seller" 
          element={
            <ProtectedRoute>
              <BecomeSeller />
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
        {renderAppRoutes()}
      </ThemeProvider>
    </QueryClientProvider>
  );
}