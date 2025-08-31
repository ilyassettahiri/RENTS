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
  career: {
    root: `/${lang}/services`,
    jobs: `/${lang}/services`,
    job: `/${lang}/service`,

  },

  restaurant: {
    root: `/${lang}/restaurants`,
    restaurantt: `/${lang}/restaurant`,
    restaurants: `/${lang}/restaurants`,
  },

  tour: {
    root: `/${lang}/tours`,
    tourr: `/${lang}/tour`,
    tours: `/${lang}/tours`,
  },

  excursion: {
    root: `/${lang}/excursions`,
    excursion: `/${lang}/excursion`,
    excursions: `/${lang}/excursions`,
  },


  activitie: {
    root: `/${lang}/activities`,
    activitiee: `/${lang}/activities`,
    activities: `/${lang}/activities`,
  },

  job: {
    root: `/${lang}/jobs`,
    jobbs: `/${lang}/jobs`,
    jobb: `/${lang}/job`,
  },

  // E-learning
  eLearning: {
    root: `/${lang}/business`,
    courses: `/${lang}/stores`,
  },

  // Dashboard
  eCommerce: {
    root: `/${lang}/dashboard`,
    stores: `/${lang}/store`,
    personal: `/${lang}/dashboard/personal`,
    wishlist: `/${lang}/dashboard/wishlist`,

    chat: `/${lang}/dashboard/chat`,
    orders: `/${lang}/dashboard/orders`,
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
