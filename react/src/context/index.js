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

  // Unified Single Bootstrapping Effect Hook
  useEffect(() => {
    const token = Cookies.get("authToken");
    if (token) {
      setIsAuthenticated(true);
      // Avoid kicking users out of inner directory routes on background re-renders
      if (location.pathname.startsWith('/auth')) {
        navigate("/dashboard", { replace: true });
      }
    } else if (!location.pathname.startsWith('/auth')) {
      // Catch edge cases where token drops mid-session
      setIsAuthenticated(false);
      navigate("/auth/login", { replace: true });
    }
    
    // Core Fix: Flip initialization flag to true after token validation is processed
    setInitialized(true);
  }, [navigate, location.pathname]);

  const login = (newToken) => {
    Cookies.set("authToken", newToken, { expires: 1, sameSite: 'Lax', secure: true, domain: '' });
    setIsAuthenticated(true);
    navigate("/dashboard", { replace: true });
  };

  const loginseller = (newToken) => {
    Cookies.set("authToken", newToken, { expires: 1, sameSite: 'Lax', secure: true, domain: '' });
    setIsAuthenticated(true);
    navigate("/auth/become-seller", { replace: true });
  };

  const logout = () => {
    Cookies.remove("authToken", { domain: '' });
    setIsAuthenticated(false);
    navigate("/auth/login", { replace: true });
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

  // FIXED: Standardized role extraction to mirror database strings and match the main application
  const getRole = async () => {
    const id = await getCurrentUser();
    if (!id) return null;

    try {
      const res = await CrudService.getUser(id);
      
      // Safely locate the role object inside your included relationships array
      const roleRelation = res?.included?.find(
        (item) => item.type === 'roles' || item.type === 'role'
      );

      // Extract the name parameter string safely from Spatie backend attributes
      const dbRoleName = roleRelation?.attributes?.name?.toLowerCase() || 'customer';

      // Maps names smoothly to match your global frontend configuration
      if (dbRoleName === 'super-admin') return 'super admin';
      if (dbRoleName === 'seller')      return 'seller';
      
      return 'customer';
    } catch (err) {
      console.error("Error evaluating role constraints:", err);
      return 'customer';
    }
  };

  // Re-evaluated dependencies array to properly include the initialized flag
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