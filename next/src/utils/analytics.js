// Google Analytics events for what matters to the marketplace (2026-12-02): bookings made, the
// start of a booking, and WhatsApp / phone taps to a company. Before, only page views were
// recorded, so there was no way to see which pages or listings lead to bookings.
//
// Google Analytics starts a few seconds after the page loads (see app/client-analytics.js):
// events from before that are kept here and sent once it is ready. Nothing is sent on local or
// test copies of the site (the loader only runs on rents.ma), nor for visitors who declined
// Google Analytics in the cookie banner (utils/consent.js).

import { getConsent } from './consent';

const PENDING = '__rentsPendingEvents';

export function trackEvent(name, params = {}) {
  if (typeof window === 'undefined' || getConsent() === 'denied') return;
  try {
    if (typeof window.gtag === 'function') {
      window.gtag('event', name, params);
    } else {
      window[PENDING] = window[PENDING] || [];
      window[PENDING].push([name, params]);
    }
  } catch (error) {
    // analytics must never break the page
  }
}

// Once per browser for a given key (a booking reloaded or reopened is not counted twice)
export function trackOnce(key, name, params) {
  if (typeof window === 'undefined' || getConsent() === 'denied') return;
  try {
    const storageKey = `rents-tracked-${key}`;
    if (window.localStorage.getItem(storageKey)) return;
    window.localStorage.setItem(storageKey, '1');
  } catch (error) {
    // storage blocked: send anyway
  }
  trackEvent(name, params);
}
