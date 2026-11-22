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
    // English at the root, French under /fr (translations published November 2026)
    privacy: lang === 'fr' ? '/fr/privacy-policy' : '/privacy-policy',
    termcondition: lang === 'fr' ? '/fr/terms-of-service' : '/terms-of-service',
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

  // There is no excursions page: listing cards, store items and listing headers now link
  // excursions to the city's tours page instead. Kept so older code using it doesn't crash.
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

  // In the visitor's language (/verification was always English)
  verification: `/${lang}/verification`,
  // Common
  maintenance: `/maintenance`,
  comingsoon: `/coming-soon`,
  support: `/faqs`,
  page404: `/error/404`,
  page500: `/error/500`,
  pages: `/pages`,
});
