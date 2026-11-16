/* eslint-disable import/no-named-as-default */
import Cookies from 'js-cookie';
import httpService from "./http.service";

export const setupAxiosInterceptors = (onUnauthenticated) => {
  const onResponseSuccess = (response) => response;

  const onResponseFail = (error) => {
    // Gracefully parse either the response object layout or structural direct error keys
    const status = error?.response?.status || error?.status;

    // Clear the token and go to login only when the login itself is no longer valid (401).
    // A 403 means "logged in, but not allowed to do this" (for example deleting someone
    // else's item): the page shows its error and the seller stays logged in.
    if (status === 401) {
      Cookies.remove('authToken');
      onUnauthenticated();
    }

    return Promise.reject(error);
  };

  // Registers cleanly on the single underlying instance exposed by httpService
  httpService.registerResponseInterceptor(onResponseSuccess, onResponseFail);
};