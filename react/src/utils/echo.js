import Echo from 'laravel-echo';
import Pusher from 'pusher-js';
import Cookies from 'js-cookie';

// Pusher's debug messages only while developing (they filled every seller's browser console).
Pusher.logToConsole = process.env.NODE_ENV === 'development';

let echoInstance = null; // Singleton instance of Echo

// Same API address as the rest of the dashboard (services/http.service.js), so a local
// dashboard talks to the local Laravel instead of always to production.
const API_URL = process.env.REACT_APP_API_URL || 'https://rents.ma/api/v2';
// Kept as is on purpose: REACT_APP_PUSHER_KEY in react/.env is a different (older?) key,
// while this one is what production uses today. The Pusher key is public anyway.
const PUSHER_KEY = 'db02769603d9afcfb16a';
const PUSHER_CLUSTER = 'eu';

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