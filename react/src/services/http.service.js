/* eslint-disable import/no-named-as-default, class-methods-use-this */
import Axios from 'axios';
import Cookies from 'js-cookie';
import i18next from 'i18next';

const API_URL = process.env.REACT_APP_API_URL;

export class HttpService {
  _axios = Axios.create({
    baseURL: API_URL,
  });

  constructor() {
    // Dynamic Request Header Injection Hook
    this._axios.interceptors.request.use(
      (config) => {
        const token = Cookies.get('authToken');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        // The API's messages (form errors) in the portal language: they were always English
        config.headers['X-Locale'] = String(i18next.language || '').startsWith('fr') ? 'fr' : 'en';
        return config;
      },
      (error) => Promise.reject(error)
    );
  }

  // Exposed interface utility for managing authentication context redirects
  registerResponseInterceptor(onSuccess, onError) {
    return this._axios.interceptors.response.use(onSuccess, onError);
  }

  get = async (url) => this.request({ method: 'get', url });

  post = async (url, data) => this.request({ method: 'post', url, data });

  put = async (url, data) => this.request({ method: 'put', url, data });

  patch = async (url, data) => this.request({ method: 'patch', url, data });

  delete = async (url) => this.request({ method: 'delete', url });

  getOptionsConfig(method, url, data) {

      const isFormData = data instanceof FormData;

    return {
      method,
      url,
      data,
      // Switched to standard application/json headers
      headers: {
        ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
        'Accept': 'application/json',
      },
    };
  }

  async request(options) {
    try {
      // Combines our custom method details with standard JSON headers
      const exactOptions = this.getOptionsConfig(options.method, options.url, options.data);
      
      const res = await this._axios.request(exactOptions);
      return res.data;
    } catch (error) {
      // Safely bubble up validation payload collections directly out of Laravel response bodies
      throw error.response?.data || error;
    }
  }
}

const httpService = new HttpService();
export default httpService;