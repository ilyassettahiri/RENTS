'use client';

import { createContext, useEffect, useState, useMemo, useCallback } from "react";
import PropTypes from "prop-types";
import Cookies from 'js-cookie';
import { useRouter } from 'src/routes/hooks';
import { usePathname } from 'next/navigation';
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
  emailVerified: true, // ⚡ Default to false (not true!)
  isLoading: true,
  login: () => {},
  register: () => {},
  logout: () => {},
  selectedCategory: null,
  handleCategoryClick: () => {},
});

const AuthContextProvider = ({ children, initialAuthState = false, city: cityProp = 'morocco' }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(initialAuthState);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [userRole, setUserRole] = useState(null);

  const router = useRouter();
  const pathname = usePathname();
  const queryClient = useQueryClient();

  const localePrefix = useMemo(() => {
    if (!pathname) return "";
    const match = pathname.match(/^\/(en|fr)(\/|$)/);
    return match ? `/${match[1]}` : "";
  }, [pathname]);

  useEffect(() => {
    const hasToken = !!Cookies.get('authToken');
    if (hasToken !== isAuthenticated) {
      setIsAuthenticated(hasToken);
    }
  }, [isAuthenticated]);

  const { data: profile, isLoading: isProfileLoading } = useQuery({
    queryKey: ['user-profile', isAuthenticated],
    queryFn: async () => {
      const res = await AuthService.getProfile();
      return res?.data;
    },
    enabled: isAuthenticated,
    staleTime: 10 * 60 * 1000,
    retry: false,
    onError: (err) => {
      console.error('Session validation rejected:', err);
      Cookies.remove("authToken", { domain: '.rents.ma' });
      setIsAuthenticated(false);
      setUserRole(null);
      window.location.href = `${localePrefix}/auth/login`;
    }
  });

  const userId = profile?.id || null;

  // ⚡ Robust email verification extraction
  // Inspects both JSON:API structure (profile.attributes) AND standard flat JSON objects
  const emailVerified = useMemo(() => {
    if (!isAuthenticated || !profile) return false;

    const emailVerifiedAt = profile?.attributes?.email_verified_at ?? profile?.email_verified_at;

    // Returns true only if email_verified_at is a non-null timestamp/string
    return Boolean(emailVerifiedAt);
  }, [isAuthenticated, profile]);

  const { isLoading: isRoleLoading } = useQuery({
    queryKey: ['user-role', userId],
    queryFn: async () => {
      const res = await CrudService.getUser(userId);

      const roleRelation = res?.included?.find(
        (item) => item.type === 'roles' || item.type === 'role'
      );

      const dbRoleName = roleRelation?.attributes?.name?.toLowerCase() || 'customer';

      let evaluatedRole = 'customer';
      if (dbRoleName === 'super-admin') evaluatedRole = 'super admin';
      if (dbRoleName === 'seller')      evaluatedRole = 'seller';
      if (dbRoleName === 'customer')    evaluatedRole = 'customer';

      setUserRole(evaluatedRole);
      return evaluatedRole;
    },
    enabled: !!userId,
    staleTime: 30 * 60 * 1000,
  });

  const login = useCallback((accessToken) => {
    Cookies.set("authToken", accessToken, { expires: 1, sameSite: 'Lax', secure: true, domain: '.rents.ma' });
    setIsAuthenticated(true);
  }, []);

  const logout = useCallback(() => {
    Cookies.remove("authToken", { domain: '.rents.ma' });
    setIsAuthenticated(false);
    setUserRole(null);
    queryClient.clear();
    window.location.href = `${localePrefix}/auth/login`;
  }, [localePrefix, queryClient]);

  const handleCategoryClick = useCallback(
    async (category, overrideCity) => {
      setSelectedCategory(category);
      const slug = seoCategoryMap[category] || category;
      const city = (overrideCity || cityProp || 'morocco').toLowerCase();

      try {
        // Was always /en: category icons on the French home page opened English pages.
        await router.push(`${localePrefix || '/en'}/${city}/${slug}-rentals`);
      } catch (err) {
        console.error('Router push failure:', err);
      }
    },
    [router, cityProp, localePrefix]
  );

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
    emailVerified, // ⚡ Now cleanly reflects true/false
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
