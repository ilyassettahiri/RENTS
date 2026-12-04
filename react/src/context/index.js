/* eslint-disable react/prop-types */
import { createContext, useContext, useEffect, useMemo, useReducer, useRef, useState } from "react";
import PropTypes from "prop-types";
import { useLocation, useNavigate } from "react-router-dom";
import Cookies from 'js-cookie';
import CrudService from "services/cruds-service";
import AuthService from "services/auth-service";
import i18n from "i18next";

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

  // Result of the last profile + role check, for the same login token (see the effect below).
  const settledRef = useRef(null);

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
      // All the account's roles, not only the first: a traveller who became a seller has
      // [customer, seller], and the first one ("customer") sent them back to "Become a seller" on
      // every page, even after they had filled it in (2026-12-02).
      const roleNames = (userRes?.included || [])
        .filter((item) => item.type === 'roles' || item.type === 'role')
        .map((item) => String(item?.attributes?.name || '').toLowerCase());
      let mappedRole = 'customer';
      if (roleNames.includes('seller')) mappedRole = 'seller';
      if (roleNames.includes('super-admin')) mappedRole = 'super admin';

      settledRef.current = {
        token: Cookies.get("authToken"),
        role: mappedRole,
        // Nothing left to pick up by re-checking: a seller (or admin) who already has a store.
        complete: mappedRole !== 'customer' && Boolean(profileData?.attributes?.has_store),
      };
      return { role: mappedRole, profileData };
    } catch (err) {
      console.error("Error retrieving user data:", err);
      // Not "customer": a busy server (429), an error or a dropped connection sent sellers to the
      // "Become a seller" form. An expired login (401) is handled by the interceptor (to login).
      return { role: null, profileData: null, failed: true };
    }
  };

  // One more try after a short wait (a busy server or a connection drop is often brief)
  const fetchUserDataWithRetry = async () => {
    const first = await fetchUserData();
    if (!first.failed) return first;
    await new Promise((resolve) => setTimeout(resolve, 1500));
    return fetchUserData();
  };

  useEffect(() => {
    const checkUserRoleAndRedirect = async () => {
      const token = Cookies.get("authToken");
      if (token) {
        setIsAuthenticated(true);

        // This runs on every page change. It used to download the profile (/me) and the role
        // (users/{id}) every time. Now it only does so while something can still change: a
        // customer becoming a seller (become-seller page) or a seller creating their store
        // (the sidebar needs has_store). Once the user is a seller with a store, the result
        // is reused for this login.
        const settled = settledRef.current;
        const sameLogin = settled?.token === token;
        let { role } = settled?.complete && sameLogin ? settled : await fetchUserDataWithRetry();
        // Still failing: keep the last known role for this login, else stay on the page (no redirect)
        if (role === null && sameLogin) role = settled.role;

        if (role === 'customer') {
          if (!location.pathname.startsWith('/auth/become-seller')) {
            navigate("/auth/become-seller", { replace: true });
          }
        } else if (role && location.pathname.startsWith('/auth')) {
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

  // The cookie expired after 1 day while the server keeps the session 30 days, so sellers had to
  // sign in every day. "Keep me signed in" (default) -> 30 days; unticked -> until the browser closes.
  const cookieOptions = (remember = true) => ({
    sameSite: 'Lax',
    secure: true,
    domain: '',
    ...(remember ? { expires: 30 } : {}),
  });

  const login = async (newToken, _refreshToken, { remember = true } = {}) => {
    Cookies.set("authToken", newToken, cookieOptions(remember));
    setIsAuthenticated(true);

    // If the check fails, the dashboard's own check tries again (no wrong "Become a seller")
    const { role } = await fetchUserDataWithRetry();
    if (role === 'customer') {
      navigate("/auth/become-seller", { replace: true });
    } else {
      navigate("/dashboard", { replace: true });
    }
  };

  const loginseller = (newToken, _refreshToken, { remember = true } = {}) => {
    Cookies.set("authToken", newToken, cookieOptions(remember));
    setIsAuthenticated(true);
    navigate("/auth/become-seller", { replace: true });
  };

  // Emails follow the portal language (2026-12-03): the account's language is saved on the server
  // once signed in and each time it is switched. Company emails were always French before.
  const userId = user?.id;
  useEffect(() => {
    if (!userId) return undefined;
    const sync = (lng) => {
      const code = String(lng || '').slice(0, 2);
      if (code !== 'fr' && code !== 'en') return;
      const key = `rents_locale_saved_${userId}`;
      try {
        if (window.localStorage.getItem(key) === code) return;
      } catch (e) {
        // storage blocked: save anyway
      }
      AuthService.updateLocale(code)
        .then(() => {
          try {
            window.localStorage.setItem(key, code);
          } catch (e) {
            // storage blocked
          }
        })
        .catch(() => {
          // not saved: tried again on the next visit
        });
    };
    sync(i18n.language);
    i18n.on('languageChanged', sync);
    return () => i18n.off('languageChanged', sync);
  }, [userId]);

  const logout = () => {
    settledRef.current = null;
    Cookies.remove("authToken", { domain: '' });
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
    // Closed from the start on phones and tablets (the Sidenav sets it on resize): starting open,
    // the full menu covered the page and slid away on every load
    miniSidenav: typeof window !== "undefined" && window.innerWidth < 1200,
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