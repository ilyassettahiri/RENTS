/* eslint-disable react/prop-types */
import { createContext, useContext, useEffect, useMemo, useReducer, useState } from "react";
import PropTypes from "prop-types";
import { useLocation, useNavigate } from "react-router-dom";
import Cookies from 'js-cookie';
import CrudService from "services/cruds-service";
import AuthService from "services/auth-service";

const SoftUI = createContext(null);

export const AuthContext = createContext({
  isAuthenticated: false,
  initialized: false,
  hasStore: false,
  user: null, // 👈 Store authenticated user profile in Context
  login: () => {},
  loginseller: () => {},
  logout: () => {},
  fetchUserData: () => {},
});

export const AuthContextProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [initialized, setInitialized] = useState(false);
  const [hasStore, setHasStore] = useState(false);
  const [user, setUser] = useState(null); // 👈 Profile state

  const navigate = useNavigate();
  const location = useLocation();

  // Unified single fetcher for Profile + Roles
  const fetchUserData = async () => {
    try {
      const res = await AuthService.getProfile();
      const profileData = res?.data;
      if (!profileData?.id) return { role: 'customer', profileData: null };

      setUser(profileData);
      setHasStore(profileData?.attributes?.has_store || false);

      // Fetch user role info
      const userRes = await CrudService.getUser(profileData.id);
      const roleRelation = userRes?.included?.find(
        (item) => item.type === 'roles' || item.type === 'role'
      );

      const dbRoleName = roleRelation?.attributes?.name?.toLowerCase() || 'customer';
      let mappedRole = 'customer';
      if (dbRoleName === 'super-admin') mappedRole = 'super admin';
      if (dbRoleName === 'seller')      mappedRole = 'seller';

      return { role: mappedRole, profileData };
    } catch (err) {
      console.error("Error retrieving user data:", err);
      return { role: 'customer', profileData: null };
    }
  };

  useEffect(() => {
    const checkUserRoleAndRedirect = async () => {
      const token = Cookies.get("authToken");
      if (token) {
        setIsAuthenticated(true);

        const { role } = await fetchUserData();

        if (role === 'customer') {
          if (!location.pathname.startsWith('/auth/become-seller')) {
            navigate("/auth/become-seller", { replace: true });
          }
        } else if (location.pathname.startsWith('/auth')) {
          navigate("/dashboard", { replace: true });
        }
      } else if (!location.pathname.startsWith('/auth')) {
        setIsAuthenticated(false);
        setUser(null);
        navigate("/auth/login", { replace: true });
      }

      setInitialized(true);
    };

    checkUserRoleAndRedirect();
  }, [navigate, location.pathname]);

  const login = async (newToken) => {
    Cookies.set("authToken", newToken, { expires: 1, sameSite: 'Lax', secure: true, domain: '.rents.ma' });
    setIsAuthenticated(true);

    const { role } = await fetchUserData();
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
    setUser(null);
    navigate("/auth/login", { replace: true });
  };

  const authContextValue = useMemo(() => ({
    isAuthenticated,
    initialized,
    hasStore,
    user,
    loginseller,
    login,
    logout,
    fetchUserData,
  }), [isAuthenticated, initialized, hasStore, user]);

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