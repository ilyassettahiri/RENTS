/* eslint-disable import/no-named-as-default */
import Cookies from 'js-cookie';
import httpService from "./http.service";

export const setupAxiosInterceptors = (onUnauthenticated) => {
  const onResponseSuccess = (response) => response;

  const onResponseFail = (error) => {
    // Gracefully parse either the response object layout or structural direct error keys
    const status = error?.response?.status || error?.status;

    // Automatically clear token and redirect if Laravel sessions expire or become invalid
    if (status === 403 || status === 401) {
      Cookies.remove('authToken');
      onUnauthenticated();
    }

    return Promise.reject(error);
  };

  // Registers cleanly on the single underlying instance exposed by httpService
  httpService.registerResponseInterceptor(onResponseSuccess, onResponseFail);
};