import Cookies from 'js-cookie';
import { paths } from 'src/routes/paths';
import axios from 'src/utils/axios';

import { STORAGE_KEY } from './constant';

// ----------------------------------------------------------------------

const isProduction = process.env.NODE_ENV === 'production';

const getCookieOptions = () => ({
  expires: 1,
  sameSite: 'Lax',
  secure: isProduction,
  ...(isProduction ? { domain: '.rents.ma' } : {}),
});

// ----------------------------------------------------------------------

export function jwtDecode(token) {
  try {
    if (!token || typeof token !== 'string') return null;

    const parts = token.split('.');
    // If token is not a 3-part JWT, return null safely without throwing an error
    if (parts.length < 2) {
      return null;
    }

    const base64Url = parts[1];
    let base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');

    // Add missing Base64 padding
    while (base64.length % 4) {
      base64 += '=';
    }

    const jsonPayload = decodeURIComponent(
      window
        .atob(base64)
        .split('')
        .map((c) => `%${`00${c.charCodeAt(0).toString(16)}`.slice(-2)}`)
        .join('')
    );

    return JSON.parse(jsonPayload);
  } catch (error) {
    // Return null silently if decoding fails
    return null;
  }
}

// ----------------------------------------------------------------------

export function isValidToken(accessToken) {
  if (!accessToken || typeof accessToken !== 'string' || accessToken === 'undefined') {
    return false;
  }

  try {
    const decoded = jwtDecode(accessToken);

    // If token is valid string but not a JWT (e.g. Sanctum token), treat as valid if present
    if (!decoded) {
      return accessToken.length > 10;
    }

    if (!('exp' in decoded)) {
      return true;
    }

    const currentTime = Date.now() / 1000;
    return decoded.exp > currentTime;
  } catch (error) {
    return false;
  }
}

// ----------------------------------------------------------------------

export function tokenExpired(exp) {
  const currentTime = Date.now();
  const timeLeft = exp * 1000 - currentTime;

  if (timeLeft <= 0) return;

  setTimeout(() => {
    try {
      setSession(null);
      window.location.href = paths.auth.jwt.signIn;
    } catch (error) {
      console.error('Error during token expiration:', error);
    }
  }, timeLeft);
}

// ----------------------------------------------------------------------

export function getSession() {
  return Cookies.get(STORAGE_KEY) || sessionStorage.getItem(STORAGE_KEY) || null;
}

// ----------------------------------------------------------------------

export async function setSession(accessToken) {
  try {
    if (accessToken && typeof accessToken === 'string' && accessToken !== 'undefined') {
      // 1. Sync token across shared cookie domain (.rents.ma) and local session
      Cookies.set(STORAGE_KEY, accessToken, getCookieOptions());
      sessionStorage.setItem(STORAGE_KEY, accessToken);

      // 2. Attach Authorization header to Axios
      axios.defaults.headers.common.Authorization = `Bearer ${accessToken}`;

      // 3. Initialize expiration listener if token contains exp
      const decodedToken = jwtDecode(accessToken);
      if (decodedToken && 'exp' in decodedToken) {
        tokenExpired(decodedToken.exp);
      }
    } else {
      // Clean up session across cookies and sessionStorage
      Cookies.remove(STORAGE_KEY, { ...getCookieOptions(), domain: '.rents.ma' });
      Cookies.remove(STORAGE_KEY);
      sessionStorage.removeItem(STORAGE_KEY);
      delete axios.defaults.headers.common.Authorization;
    }
  } catch (error) {
    console.error('Error during set session:', error);
    throw error;
  }
}
