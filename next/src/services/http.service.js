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
      throw error.response?.data || error;
    }
  }
}

const httpService = new HttpService();
export default httpService;
