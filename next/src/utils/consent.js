// The visitor's choice about Google Analytics (2026-12-05). Google Analytics sets cookies, so it
// only starts once the visitor accepts in the cookie banner (components/consent-banner); after
// "Decline" the site sets no tracking cookies. Cloudflare Web Analytics sets none and needs no
// choice. The choice is kept in this browser for 6 months, then asked again; the "Cookies" link
// in the footer opens the banner to change it.

export const GA_ID = process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS_ID;

// Only an ID shaped like "G-XXXXXXX" goes into the inline script.
export const isValidGaId = (id) => typeof id === 'string' && /^G-[A-Z0-9]+$/.test(id);

const KEY = 'rents_analytics_consent';
const MAX_AGE_MS = 182 * 24 * 60 * 60 * 1000; // about 6 months

// Sent on window when the visitor chooses (detail: 'granted' | 'denied')
export const CONSENT_EVENT = 'rents:consent';
// Sent by the footer link to show the banner again
export const CONSENT_OPEN_EVENT = 'rents:consent-open';

// Used when the browser blocks storage: the choice then lasts until the tab is closed
let sessionChoice = null;

/** 'granted', 'denied', or null when the visitor hasn't chosen (or chose more than 6 months ago) */
export function getConsent() {
  if (typeof window === 'undefined') return null;
  try {
    const saved = JSON.parse(window.localStorage.getItem(KEY) || 'null');
    const at = saved ? Date.parse(saved.at) : NaN;
    if ((saved?.choice === 'granted' || saved?.choice === 'denied') && Date.now() - at < MAX_AGE_MS) {
      return saved.choice;
    }
    return null;
  } catch (error) {
    return sessionChoice;
  }
}

export function setConsent(choice) {
  sessionChoice = choice;
  try {
    window.localStorage.setItem(KEY, JSON.stringify({ choice, at: new Date().toISOString() }));
  } catch (error) {
    // storage blocked: sessionChoice is used
  }
  if (choice === 'denied') removeAnalyticsCookies();
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: choice }));
}

export function openConsent() {
  window.dispatchEvent(new Event(CONSENT_OPEN_EVENT));
}

// Google Analytics puts its cookies (_ga, _ga_XXXXXXX) on the main domain (.rents.ma): delete
// them there and on every other level of the address.
function removeAnalyticsCookies() {
  try {
    const names = document.cookie
      .split(';')
      .map((c) => c.split('=')[0].trim())
      .filter((name) => /^(_ga|_ga_.+|_gid|_gat.*)$/.test(name));
    const parts = window.location.hostname.split('.');
    const domains = [''];
    for (let i = 0; i < parts.length - 1; i += 1) {
      domains.push(`; domain=.${parts.slice(i).join('.')}`);
    }
    names.forEach((name) =>
      domains.forEach((domain) => {
        document.cookie = `${name}=; Max-Age=0; path=/${domain}`;
      })
    );
  } catch (error) {
    // never break the page
  }
}
