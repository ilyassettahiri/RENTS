/* eslint-disable import/no-named-as-default, class-methods-use-this */
import Axios from 'axios';
import Cookies from 'js-cookie';

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export class HttpService {
  _axios = Axios.create({
    baseURL: API_URL,
    // SUCCESS: Transitioned from JSON:API custom media types to clean standard JSON headers
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
  });

  constructor() {
    // 1. Unified Token Attachment Interceptor
    this._axios.interceptors.request.use(
      (config) => {
        const token = Cookies.get('authToken');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        // The API's messages (form errors) in the page language: they were always English.
        // Pages live under /fr/... and /en/...; on the server there is no page, so English.
        if (typeof window !== 'undefined') {
          config.headers['X-Locale'] = window.location.pathname.startsWith('/fr') ? 'fr' : 'en';
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // 2. Base Response Handler Setup
    this._axios.interceptors.response.use(
      (response) => response,
      (error) => Promise.reject(error)
    );
  }

  // Method exposing the internal interceptor engine cleanly to security bindings
  registerResponseInterceptor(onSuccess, onError) {
    return this._axios.interceptors.response.use(onSuccess, onError);
  }

  get = async (url) => this.request({ method: 'get', url });

  post = async (url, data) => this.request({ method: 'post', url, data });

  put = async (url, data) => this.request({ method: 'put', url, data });

  patch = async (url, data) => this.request({ method: 'patch', url, data });

  delete = async (url) => this.request({ method: 'delete', url });

  async request(options) {
    try {
      // Unwrap Axios return payloads directly down to Laravel data schemes
      const res = await this._axios.request(options);
      return res.data;
    } catch (error) {
      const data = error.response?.data;
      if (data && typeof data === 'object') {
        // Keep the HTTP status with the server's message (hidden, so code that reads or lists
        // the message is unchanged): needed to tell an expired session (401) from other errors.
        Object.defineProperty(data, 'httpStatus', { value: error.response.status, enumerable: false });
        throw data;
      }
      throw error;
    }
  }
}

const httpService = new HttpService();
export default httpService;
