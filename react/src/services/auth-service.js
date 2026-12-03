// Switched import to lowercase "httpService" to align with the default export file signature
import httpService from "./http.service";

class AuthService {
  login = async (payload) => {
    const loginEndpoint = "loginseller";
    return await httpService.post(loginEndpoint, payload);
  };

  register = async (credentials) => {
    const registerEndpoint = "registerseller";
    return await httpService.post(registerEndpoint, credentials);
  };

  logout = async () => {
    const logoutEndpoint = "logout";
    return await httpService.post(logoutEndpoint);
  };

  forgotPassword = async (payload) => {
    const forgotPassword = "password-forgot";
    return await httpService.post(forgotPassword, payload);
  };

  resetPassword = async (credentials) => {
    const resetPassword = "password-reset";
    return await httpService.post(resetPassword, credentials);
  };

  // Email language of the account: "fr" or "en" (follows the portal language)
  updateLocale = async (locale) => httpService.put("me/locale", { locale });

  getProfile = async () => {
    const getProfile = "me";
    return await httpService.get(getProfile);
  };

  // Sends a new email verification link to the logged-in user.
  resendVerification = async () => {
    const resendVerification = "email/verification-notification";
    return await httpService.post(resendVerification);
  };

  updateProfile = async (newInfo) => {
    const updateProfile = "me";
    return await httpService.patch(updateProfile, newInfo);
  };
}

export default new AuthService();