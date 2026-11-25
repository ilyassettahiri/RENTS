'use client';

import { useMemo, useEffect, useCallback } from 'react';

import { useSetState } from 'src/hooks/use-set-state';

import axios, { endpoints } from 'src/utils/axios';

import { AuthContext } from '../auth-context';
import { getSession, setSession, isValidToken } from './utils';

// ----------------------------------------------------------------------

export function AuthProvider({ children }) {
  const { state, setState } = useSetState({
    user: null,
    loading: true,
  });

  const checkUserSession = useCallback(async () => {
    try {
      const accessToken = getSession();

      if (accessToken && isValidToken(accessToken)) {
        await setSession(accessToken);

        const res = await axios.get(endpoints.auth.me);
        // GET /me answers JSON:API ({ data: { id, attributes } }). Only super-admins may use this
        // dashboard: any other session (a store or customer account) is cleared, so a valid
        // token alone is not enough after a reload. The API also refuses admin data to others.
        const attributes = res.data?.data?.attributes || res.data?.user || {};
        if (!attributes.is_super_admin) {
          await setSession(null);
          setState({ user: null, loading: false });
          return;
        }
        const userData = {
          ...attributes,
          id: res.data?.data?.id ?? attributes.id,
          displayName: attributes.name,
          photoURL: attributes.profile_image,
        };
        setState({ user: { ...userData, role: 'super-admin', accessToken }, loading: false });
      } else {
        await setSession(null);
        setState({ user: null, loading: false });
      }
    } catch (error) {
      console.error('Session check failed:', error);
      await setSession(null);
      setState({ user: null, loading: false });
    }
  }, [setState]);

  useEffect(() => {
    checkUserSession();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ----------------------------------------------------------------------

  const checkAuthenticated = state.user ? 'authenticated' : 'unauthenticated';
  const status = state.loading ? 'loading' : checkAuthenticated;

  const memoizedValue = useMemo(
    () => ({
      user: state.user
        ? {
            ...state.user,
            role: state.user?.role ?? 'admin',
          }
        : null,
      checkUserSession,
      loading: status === 'loading',
      authenticated: status === 'authenticated',
      unauthenticated: status === 'unauthenticated',
    }),
    [checkUserSession, state.user, status]
  );

  return <AuthContext.Provider value={memoizedValue}>{children}</AuthContext.Provider>;
}
