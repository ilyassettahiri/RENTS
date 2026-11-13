export const paths = (lang = 'en') => ({
  // Marketing
  home: `/${lang}`,

  // Auth
  login: `/${lang}/auth/login`,
  register: `/${lang}/auth/register`,
  forgotPassword: `/${lang}/auth/forgot-password`,
  verify: `/${lang}/auth/verify`,

  // Travel
  travel: {
    root: `/info-page`,
    tour: `/${lang}`,
    checkout: `/${lang}/checkout`,
    orderCompleted: `/${lang}/thank-you`,
    posts: `/blog`,
    post: `/post`,
    about: `/about`,
    privacy: `/privacy-policy`,
    termcondition: `/terms-of-service`,
    contact: `/contact-us`,
  },

  // Career
  services: {
    list: `/${lang}/services`,

    page: `/${lang}/service`,

  },



  tours: {
    root: `/${lang}/tours`,
    tourr: `/${lang}/tour`,
    list: `/${lang}/tours`,
  },



  activities: {
    page: `/${lang}/activities`,
    list: `/${lang}/activities`,
  },

  // Listing cards, store items and listing headers build excursion links with paths.excursions.
  // It was missing, so any page showing an excursion crashed. There is no excursions page yet,
  // so these links show "not found" until /[lang]/excursions/[city]/[url] is created.
  excursions: {
    list: `/${lang}/excursions`,
  },


  stores: {
    page: `/${lang}/store`,
    list: `/${lang}/stores`,
  },



  // Dashboard
  eCommerce: {
    root: `/${lang}/dashboard`,
    stores: `/${lang}/store`,
    personal: `/${lang}/dashboard/personal`,
    wishlist: `/${lang}/dashboard/wishlist`,

    chat: `/${lang}/dashboard/chat`,
    reservations: `/${lang}/dashboard/reservations`,
    payment: `/${lang}/dashboard/payment`,
    reservation: `/${lang}/dashboard/reservation-detail`,
  },

  verification: `/verification`,
  // Common
  maintenance: `/maintenance`,
  comingsoon: `/coming-soon`,
  support: `/faqs`,
  page404: `/error/404`,
  page500: `/error/500`,
  pages: `/pages`,
});
