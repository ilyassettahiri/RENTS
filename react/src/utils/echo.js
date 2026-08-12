import Echo from 'laravel-echo';
import Pusher from 'pusher-js';
import Cookies from 'js-cookie';

Pusher.logToConsole = true;

let echoInstance = null; // Singleton instance of Echo

// Hardcoded Configuration (Replace with your actual credentials)
const API_URL = 'https://rents.ma/api/v2'; 
const PUSHER_KEY = 'db02769603d9afcfb16a';
const PUSHER_CLUSTER = 'eu'; // e.g., 'eu', 'us2', 'ap1', 'mt1'

/**
 * Initialize Laravel Echo with Pusher.
 * Ensures a single instance of Echo is created and reused.
 *
 * @returns {Echo|null} Echo instance or null if initialization fails
 */
export const initializeEcho = () => {
  if (!echoInstance) {
    const authToken = Cookies.get('authToken'); // Retrieve token from cookies

    if (!authToken) {
      console.warn('Auth token not found. Echo will not be initialized.');
      return null;
    }

    if (!PUSHER_KEY || !PUSHER_CLUSTER || !API_URL) {
      console.error('Pusher configuration or API URL is missing.');
      return null;
    }

    echoInstance = new Echo({
      broadcaster: 'pusher',
      key: PUSHER_KEY,
      cluster: PUSHER_CLUSTER,
      forceTLS: true,
      authEndpoint: `${API_URL}/broadcasting/auth`,
      auth: {
        headers: {
          Authorization: `Bearer ${authToken}`, // Add token to headers
        },
      },
    });
  }

  return echoInstance;
};