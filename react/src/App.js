 
/* eslint-disable react/prop-types */

 

import { useState, useEffect, useMemo, useContext } from "react";

// react-router components
import { Routes, Route, Navigate, useLocation, useNavigate } from "react-router-dom";

import { setupAxiosInterceptors } from "services/interceptor";

// @mui material components
import { ThemeProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";


// Soft UI Dashboard PRO React themes
import theme from "assets/theme";
import themeRTL from "assets/theme/theme-rtl";

// RTL plugins
import rtlPlugin from "stylis-plugin-rtl";
import { CacheProvider } from "@emotion/react";
import createCache from "@emotion/cache";

// Soft UI Dashboard PRO React routes
import routes from "routes";



import { AuthContext } from "context";
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'; // Import QueryClient and QueryClientProvider



import { TextDirectionProvider, useTextDirection, setTextDirection } from "context/useTextDirection";




import ProtectedRoute from "examples/ProtectedRoute";
import Login from "auth/login";
import Register from "auth/register";
import ForgotPassword from "auth/forgot-password";
import ResetPassword from "auth/reset-password";




export default function App({ ability }) {
  
  const [rtlCache, setRtlCache] = useState(false);
  const { pathname } = useLocation();

  const { state: textDirectionState, dispatch: textDirectionDispatch } = useTextDirection(); // Use the new context
  const { textDirection } = textDirectionState; // Get textDirection from the new context
  

  const authContext = useContext(AuthContext);


  const navigate = useNavigate();
  setupAxiosInterceptors(() => {
    authContext.logout();
    navigate("/auth/login");
  });


    // Create a QueryClient instance
    const queryClient = useMemo(() => new QueryClient(), []);


  // Cache for the rtl
  useMemo(() => {
    const cacheRtl = createCache({
      key: "rtl",
      stylisPlugins: [rtlPlugin],
    });

    setRtlCache(cacheRtl);
  }, []);

  
  

  // settings the dir attribute for the body element
  useEffect(() => {
    document.body.setAttribute("dir", textDirection);
  }, [textDirection]);

  // settings page scroll to 0 when changing the route
  useEffect(() => {
    document.documentElement.scrollTop = 0;
    document.scrollingElement.scrollTop = 0;
  }, [pathname]);



 

    const getRoutes = (allRoutes) =>
      allRoutes.map((route) => {
      if (route.collapse) {
        return getRoutes(route.collapse);
      }

      if (route.route) {
        return (
          <Route
            exact
            path={route.route}
            element={
              <ProtectedRoute isAuthenticated={authContext.isAuthenticated}>
                {route.component}
              </ProtectedRoute>
            }
            key={route.key}
          />
        );
      }

      return null;
    });


 




  

  return (
        <QueryClientProvider client={queryClient}> 

        
            {textDirection === "rtl" ? (
              <CacheProvider value={rtlCache}>
                <ThemeProvider theme={themeRTL}>
                  <CssBaseline />
                  
                  
                  
                    <Routes>
                          <Route path="/auth/login" element={<Login />} />
                          {getRoutes(routes)}
                          <Route path="*" element={<Navigate to="/dashboard" />} />
                    </Routes>
                </ThemeProvider>
              </CacheProvider>
            ) : (
              <ThemeProvider theme={theme}>
                <CssBaseline />
                

                  
                
                  <Routes>
                        <Route path="/auth/login" element={<Login />} />
                        <Route path="/auth/register" element={<Register />} />
                        <Route path="/auth/forgot-password" element={<ForgotPassword />} />
                        <Route path="/auth/reset-password" element={<ResetPassword />} />
                        {getRoutes(routes)}
                      
                        <Route path="*" element={<Navigate to="/dashboard" />} />
                  </Routes>
              </ThemeProvider>
            )}

        </QueryClientProvider>

      );

}