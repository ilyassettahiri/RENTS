'use client';


import { createContext, useEffect, useState, useMemo, useCallback } from "react";
import PropTypes from "prop-types";
import Cookies from 'js-cookie';
import { useRouter } from 'src/routes/hooks';

import AuthService from "src/services/auth-service";
import CrudService from "src/services/cruds-service";


// Plural-to-singular map for SEO slugs
const seoCategoryMap = {

  cars:              'car',
  villas:            'villa',
  apartments:        'apartment',
  houses:            'house',
  offices:           'office',
  motorcycles:       'motorcycle',
  surf:              'surf',
  transportation:    'transportation',
  bicycles:          'bicycle',
  boats:             'boat',
  'airport-taxis':   'airport-taxi',
  riads:             'riad',
  scooters:          'scooter',
  diving:            'diving',
  trucks:            'truck',
  caravans:          'caravan',
  clothes:           'clothing',
  engins:            'engin',
  drones:            'drone',

  'electrical-tools':'electrical-tool',
  football:          'football',
  tennis:            'tennis',
  furniture:         'furniture',
  gaming:            'gaming',
  golf:              'golf',
  'home-appliances':'home-appliance',
  jewelry:           'jewelry',
  ladders:           'ladder',
  lighting:          'lighting',
  books:             'book',
  shops:             'shop',

  'mechanical-tools':'mechanical-tool',
  boxing:            'boxing',
  cameras:           'camera',
  tents:             'tent',
  lands:             'land',
  audio:             'audio',
  tablets:           'tablet',
  laptops:           'laptop',
  'sound-systems':  'sound-system',
  routers:           'router',
  chargers:          'charger',
  gym:               'gym',
  musical:           'musical-instrument',
  'power-tools':     'power-tool',
  'pressure-washers':'pressure-washer',
  printers:          'printer',
  hunting:           'hunting',
  billiard:          'billiard',
};


// The authentication context
export const AuthContext = createContext({
  isAuthenticated: false,
  userId: null,
  emailVerified: true,
  login: () => {},
  register: () => {},
  logout: () => {},

  getRole: () => {},
  selectedCategory: null,
  handleCategoryClick: () => {},
});

const AuthContextProvider = ({ children, initialAuthState = false, city: cityProp = 'morocco',  }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [userId, setUserId] = useState(null); // Store userId here
  const [emailVerified, setEmailVerified] = useState(true);

  const router = useRouter();

  useEffect(() => {
    const initializeAuth = async () => {
      const token = Cookies.get('authToken');
      if (token) {
        setIsAuthenticated(true);
        try {
          const res = await AuthService.getProfile();
          setUserId(res.data.id); // Set userId during initialization
          setEmailVerified(!!res.data.attributes.email_verified_at); // Set email verification status

        } catch (err) {
          console.error('Error fetching user profile:', err);
        }
      }
    };
    initializeAuth();
  }, []);


  const login = useCallback((accessToken) => {
    Cookies.set("authToken", accessToken, { expires: 1, sameSite: 'Strict', secure: true });
    setIsAuthenticated(true);
  }, []);

  const logout = useCallback(() => {
    Cookies.remove("authToken");
    setIsAuthenticated(false);
    setUserId(null); // Clear userId on logout

  }, []);



  const getRole = useCallback(async () => {
    if (!userId) return null;
    try {
      const res = await CrudService.getUser(userId);
      const roleId = res.data.relationships.roles.data[0].id;
      if (roleId === "1") {
        return "admin";
      }
      if (roleId === "2") {
        return "creator";
      }
      if (roleId === "3") {
        return "member";
      }
      return res.included[0].attributes.name;
    } catch (err) {
      console.error(err);
      return null;
    }
  }, [userId]);


  const handleCategoryClick = useCallback(
    async (category, overrideCity) => {
      setSelectedCategory(category);

      const slug = seoCategoryMap[category] || category;

      // 1) use overrideCity if supplied
      // 2) otherwise use the provider’s cityProp
      // 3) finally default to “morocco”
      const city = (overrideCity || cityProp || 'morocco').toLowerCase();

      try {
        await router.push(`/en/${city}/${slug}-rentals`);
      } catch (err) {
        console.error('Router push error:', err);
      }
    },
    [router, cityProp]   // overrideCity is a param, not a dependency
  );




  // Memoize the context value to prevent it from changing on every render
  const contextValue = useMemo(() => ({
    isAuthenticated,
    setIsAuthenticated,
    userId,
    emailVerified, // Add this

    login,
    logout,
    getRole,

    selectedCategory,
    handleCategoryClick,
  }), [isAuthenticated, userId, emailVerified, login, logout, getRole, selectedCategory, handleCategoryClick, cityProp]);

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
