/* eslint-disable react/prop-types */
import { createContext, useContext, useEffect, useMemo, useReducer, useState } from "react";
import PropTypes from "prop-types";
import { useLocation, useNavigate } from "react-router-dom";
import Cookies from 'js-cookie';
import CrudService from "services/cruds-service";
import AuthService from "services/auth-service";

const SoftUI = createContext(null);

// The authentication context
export const AuthContext = createContext({
  isAuthenticated: false,
  initialized: false, // Tracks token bootstrapping
  hasStore: false,
  login: () => {},
  loginseller: () => {},
  register: () => {},
  logout: () => {},
  getCurrentUser: () => {},
  getRole: () => {},
});

export const AuthContextProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [initialized, setInitialized] = useState(false); // Tracks if initial cookie verification has completed
  const [hasStore, setHasStore] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  // Helper method to resolve current user's primary role string
  const getRole = async () => {
    try {
      const res = await AuthService.getProfile();
      const id = res?.data?.id;
      if (!id) return 'customer';

      // Update store presence state on the fly
      setHasStore(res?.data?.attributes?.has_store || false);

      const userRes = await CrudService.getUser(id);
      
      const roleRelation = userRes?.included?.find(
        (item) => item.type === 'roles' || item.type === 'role'
      );

      const dbRoleName = roleRelation?.attributes?.name?.toLowerCase() || 'customer';

      if (dbRoleName === 'super-admin') return 'super admin';
      if (dbRoleName === 'seller')      return 'seller';
      
      return 'customer';
    } catch (err) {
      console.error("Error evaluating role constraints:", err);
      return 'customer';
    }
  };

  const getCurrentUser = async () => {
    try {
      const res = await AuthService.getProfile();
      const currentStoreState = res?.data?.attributes?.has_store || false;
      
      setHasStore(currentStoreState);
      return res?.data?.id || null;
    } catch (err) {
      console.error("Error retrieving dashboard profile info:", err);
      return null;
    }
  };

  // Unified Single Bootstrapping Effect Hook with Customer Guard
  useEffect(() => {
    const checkUserRoleAndRedirect = async () => {
      const token = Cookies.get("authToken");
      if (token) {
        setIsAuthenticated(true);

        // Verify role before routing
        const role = await getRole();

        if (role === 'customer') {
          // Keep customer on become-seller route
          if (!location.pathname.startsWith('/auth/become-seller')) {
            navigate("/auth/become-seller", { replace: true });
          }
        } else if (location.pathname.startsWith('/auth')) {
          // Merchants/Admins go straight to the dashboard
          navigate("/dashboard", { replace: true });
        }
      } else if (!location.pathname.startsWith('/auth')) {
        // Token dropped mid-session
        setIsAuthenticated(false);
        navigate("/auth/login", { replace: true });
      }

      setInitialized(true);
    };

    checkUserRoleAndRedirect();
  }, [navigate, location.pathname]);

  // Handle Login and auto-route according to role
  const login = async (newToken) => {
    Cookies.set("authToken", newToken, { expires: 1, sameSite: 'Lax', secure: true, domain: '.rents.ma' });
    setIsAuthenticated(true);

    const role = await getRole();
    if (role === 'customer') {
      navigate("/auth/become-seller", { replace: true });
    } else {
      navigate("/dashboard", { replace: true });
    }
  };

  const loginseller = (newToken) => {
    Cookies.set("authToken", newToken, { expires: 1, sameSite: 'Lax', secure: true, domain: '.rents.ma' });
    setIsAuthenticated(true);
    navigate("/auth/become-seller", { replace: true });
  };

  const logout = () => {
    Cookies.remove("authToken", { domain: '.rents.ma' });
    setIsAuthenticated(false);
    navigate("/auth/login", { replace: true });
  };

  const authContextValue = useMemo(() => ({
    isAuthenticated,
    initialized,
    hasStore,
    setIsAuthenticated,
    loginseller,
    login,
    logout,
    getRole,
    getCurrentUser
  }), [isAuthenticated, initialized, hasStore]);

  return (
    <AuthContext.Provider value={authContextValue}>
      {children}
    </AuthContext.Provider>
  );
};

SoftUI.displayName = "SoftUIContext";

function reducer(state, action) {
  switch (action.type) {
    case "MINI_SIDENAV": {
      return { ...state, miniSidenav: action.value };
    }
    default: {
      throw new Error(`Unhandled action type: ${action.type}`);
    }
  }
}

export function SoftUIControllerProvider({ children }) {
  const initialState = {
    miniSidenav: false,
    transparentSidenav: true,
  };

  const [controller, dispatch] = useReducer(reducer, initialState);
  const value = useMemo(() => [controller, dispatch], [controller, dispatch]);

  return <SoftUI.Provider value={value}>{children}</SoftUI.Provider>;
}

export function useSoftUIController() {
  const context = useContext(SoftUI);
  if (!context) {
    throw new Error("useSoftUIController should be used inside the SoftUIControllerProvider.");
  }
  return context;
}

SoftUIControllerProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

export const setMiniSidenav = (dispatch, value) => dispatch({ type: "MINI_SIDENAV", value });