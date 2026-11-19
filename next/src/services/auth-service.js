/* eslint-disable import/no-named-as-default, class-methods-use-this */
import HttpService from "./http.service";

class AuthService {
  login = async (payload) => {
    const loginEndpoint = "login";
    return HttpService.post(loginEndpoint, payload);
  };

  register = async (credentials) => {
    const registerEndpoint = "register";
    return HttpService.post(registerEndpoint, credentials);
  };

  logout = async () => {
    const logoutEndpoint = "logout";
    return HttpService.post(logoutEndpoint);
  };

  forgotPassword = async (payload) => {
    const forgotPasswordEndpoint = "/password-forgot";

    // SUCCESS: Merges flat email payload directly alongside the reset URL
    return HttpService.post(forgotPasswordEndpoint, {
      ...payload,
      // the reset page in the visitor's language (it was always the English one)
      redirect_url: `https://rents.ma/${
        typeof window !== 'undefined' && window.location.pathname.startsWith('/fr') ? 'fr' : 'en'
      }/auth/password-reset`,
    });
  };

  resetPassword = async (credentials) => {
    const resetPassword = "password-reset";
    return HttpService.post(resetPassword, credentials);
  };

  getProfile = async () => {
    const getProfile = "me";
    return HttpService.get(getProfile);
  };

  updateProfile = async (newInfo) => {
    const updateProfile = "me";
    return HttpService.patch(updateProfile, newInfo);
  };

  resendVerification = async () => {
    const resendVerificationEndpoint = "email/verification-notification";
    return HttpService.post(resendVerificationEndpoint);
  };
}

export default new AuthService();
