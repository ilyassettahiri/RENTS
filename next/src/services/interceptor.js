/* eslint-disable import/no-named-as-default */
import Cookies from 'js-cookie';
import HttpService from "./http.service";

export const setupAxiosInterceptors = (onUnauthenticated) => {
  const onResponseSuccess = (response) => response;

  const onResponseFail = (error) => {
    const status = error.status || (error.response && error.response.status);

    // Automatically intercept expired or unauthorized sessions from Laravel
    if (status === 403 || status === 401) {
      Cookies.remove('authToken');
      onUnauthenticated();
    }

    return Promise.reject(error);
  };

  // Uses the correct method exposed by your updated HttpService instance
  HttpService.registerResponseInterceptor(onResponseSuccess, onResponseFail);
};
