'use client';

import { createContext, useEffect, useState, useMemo, useCallback } from "react";
import PropTypes from "prop-types";
import Cookies from 'js-cookie';
import { useRouter } from 'src/routes/hooks';
import { usePathname } from 'next/navigation'; // Track active route for language context routing
import { useQuery, useQueryClient } from '@tanstack/react-query';

import AuthService from "src/services/auth-service";
import CrudService from "src/services/cruds-service";

// Plural-to-singular map for SEO slugs
const seoCategoryMap = {
  cars:              'car',
  villas:            'villa',
  apartments:        'apartment',
  motorcycles:       'motorcycle',
  surf:              'surf',
  transportation:    'transportation',
  bicycles:          'bicycle',
  boats:             'boat',
  'airport-taxis':   'airport-taxi',
  riads:             'riad',
  scooters:          'scooter',
  caravans:          'caravan',
};

export const AuthContext = createContext({
  isAuthenticated: false,
  userId: null,
  userRole: null,
  emailVerified: true,
  isLoading: true,
  login: () => {},
  register: () => {},
  logout: () => {},
  selectedCategory: null,
  handleCategoryClick: () => {},
});

const AuthContextProvider = ({ children, initialAuthState = false, city: cityProp = 'morocco' }) => {
  // 1. Hydrate layout directly using the server-evaluated cookie boolean flag
  const [isAuthenticated, setIsAuthenticated] = useState(initialAuthState);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [userRole, setUserRole] = useState(null);

  const router = useRouter();
  const pathname = usePathname(); // Trace active route for language context
  const queryClient = useQueryClient();

  // Extract language prefix dynamically (e.g., "/fr", "/en", or default to English/empty)
  const localePrefix = useMemo(() => {
    if (!pathname) return "";
    const match = pathname.match(/^\/(en|fr)(\/|$)/);
    return match ? `/${match[1]}` : "";
  }, [pathname]);

  // 2. Synchronize client-side token presence changes cleanly
  useEffect(() => {
    const hasToken = !!Cookies.get('authToken');
    if (hasToken !== isAuthenticated) {
      setIsAuthenticated(hasToken);
    }
  }, [isAuthenticated]);

  // 3. Harness React Query for user profile execution caching
  const { data: profile, isLoading: isProfileLoading } = useQuery({
    queryKey: ['user-profile', isAuthenticated],
    queryFn: async () => {
      const res = await AuthService.getProfile();
      return res?.data;
    },
    enabled: isAuthenticated, // Only execute requests if authenticated state evaluates to true
    staleTime: 10 * 60 * 1000, // Retain profile validation cache safely for 10 minutes
    retry: false,
    onError: (err) => {
      console.error('Session validation rejected:', err);
      // Clean fallback parameters if authentication strings reject or expire
      Cookies.remove("authToken", { domain: '' });
      setIsAuthenticated(false);
      setUserRole(null);

      // Send them straight to their localized login page when their session dies
      window.location.href = `${localePrefix}/auth/login`;
    }
  });

  const userId = profile?.id || null;
  const emailVerified = profile?.attributes ? !!profile.attributes.email_verified_at : true;

  // 4. Fetch and Cache the User Role based on Profile Availability
  const { isLoading: isRoleLoading } = useQuery({
    queryKey: ['user-role', userId],
    queryFn: async () => {
      const res = await CrudService.getUser(userId);

      // Safely locate the role object inside your included models array
      const roleRelation = res?.included?.find(
        (item) => item.type === 'roles' || item.type === 'role'
      );

      // Extract the exact name parameter string from Spatie backend attributes
      const dbRoleName = roleRelation?.attributes?.name?.toLowerCase() || 'customer';

      // Maps names smoothly to your frontend context states
      let evaluatedRole = 'customer';
      if (dbRoleName === 'super-admin') evaluatedRole = 'super admin';
      if (dbRoleName === 'seller')      evaluatedRole = 'seller';
      if (dbRoleName === 'customer')    evaluatedRole = 'customer';

      setUserRole(evaluatedRole);
      return evaluatedRole;
    },
    enabled: !!userId,
    staleTime: 30 * 60 * 1000, // Roles do not change frequently; cache safely for 30 minutes
  });

  // Global authentication login handler
  const login = useCallback((accessToken) => {
    Cookies.set("authToken", accessToken, { expires: 1, sameSite: 'Lax', secure: true, domain: '' });
    setIsAuthenticated(true);
  }, []);

  // Global authentication logout handler with query cache purges
  const logout = useCallback(() => {
    Cookies.remove("authToken", { domain: '' });
    setIsAuthenticated(false);
    setUserRole(null);
    queryClient.clear(); // Wipe the global data query client caches upon sign out

    // Clean browser-level redirect to the localized login page
    window.location.href = `${localePrefix}/auth/login`;
  }, [localePrefix, queryClient]);

  const handleCategoryClick = useCallback(
    async (category, overrideCity) => {
      setSelectedCategory(category);
      const slug = seoCategoryMap[category] || category;
      const city = (overrideCity || cityProp || 'morocco').toLowerCase();

      try {
        await router.push(`/en/${city}/${slug}-rentals`);
      } catch (err) {
        console.error('Router push failure:', err);
      }
    },
    [router, cityProp]
  );

  // Computes application loading state defensively to encompass both queries completely
  const combinedLoading = useMemo(() => {
    if (isProfileLoading) return true;
    if (isAuthenticated && !!userId && isRoleLoading && !userRole) return true;
    return false;
  }, [isProfileLoading, isAuthenticated, userId, isRoleLoading, userRole]);

  const contextValue = useMemo(() => ({
    user: profile,
    isAuthenticated,
    setIsAuthenticated,
    userId,
    userRole,
    emailVerified,
    isLoading: combinedLoading,
    login,
    logout,
    selectedCategory,
    handleCategoryClick,
  }), [isAuthenticated, userId, userRole, emailVerified, profile, combinedLoading, login, logout, selectedCategory, handleCategoryClick]);

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};

AuthContextProvider.propTypes = {
  children: PropTypes.node.isRequired,
  initialAuthState: PropTypes.bool,
  city: PropTypes.string,
};

export { AuthContextProvider };
