'use client';

import axios, { endpoints } from 'src/utils/axios';

import { setSession } from './utils';

/** **************************************
 * Sign in
 *************************************** */
export const signInWithPassword = async ({ email, password }) => {
  try {
    const params = { email, password };

    const res = await axios.post(endpoints.auth.signIn, params);

    // Support flat JSON and JSON:API / nested responses
    const accessToken =
      res.data?.access_token ||
      res.data?.token ||
      res.data?.data?.access_token ||
      res.data?.data?.token;

    if (!accessToken) {
      throw new Error('Access token not found in response');
    }

    const roles = res.data?.roles || res.data?.user?.roles || res.data?.data?.roles || [];
    const isSuperAdmin = Array.isArray(roles)
      ? roles.includes('super-admin') || roles.includes('super admin')
      : roles === 'super-admin' || roles === 'super admin';

    if (isSuperAdmin) {
      await setSession(accessToken);
    } else {
      window.location.href = 'https://rents.ma/';
    }
  } catch (error) {
    console.error('Error during sign in:', error);
    throw error;
  }
};

/** **************************************
 * Sign up
 *************************************** */
export const signUp = async ({ email, password, firstName, lastName }) => {
  const params = { email, password, firstName, lastName };

  try {
    const res = await axios.post(endpoints.auth.signUp, params);

    const accessToken = res.data?.access_token || res.data?.token;

    if (accessToken) {
      await setSession(accessToken);
    }
  } catch (error) {
    console.error('Error during sign up:', error);
    throw error;
  }
};

/** **************************************
 * Sign out
 *************************************** */
export const signOut = async () => {
  try {
    await setSession(null);
  } catch (error) {
    console.error('Error during sign out:', error);
    throw error;
  }
};
