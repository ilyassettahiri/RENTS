// Robots settings for private pages (auth, checkout, dashboard, thank-you).
// "noindex": Google keeps them out of search results.
// "nofollow": Google doesn't follow links from them.
// This replaces the site-wide "index, follow" set in the root layouts.
export const NO_INDEX_ROBOTS = {
  index: false,
  follow: false,
  googleBot: {
    index: false,
    follow: false,
  },
};

// Adds "| RENTS.ma" to short page titles like "Checkout" or "Chat".
export const PRIVATE_TITLE = {
  template: '%s | RENTS.ma',
  default: 'RENTS.ma',
};
