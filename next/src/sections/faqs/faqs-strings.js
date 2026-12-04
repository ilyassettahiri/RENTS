// Help centre labels. The page gets its language as a prop (/faqs is English, /fr/faqs French)
// rather than from i18n, which resolves to English on pages without a /fr prefix.
const STRINGS = {
  en: {
    overline: 'Help Center & FAQs',
    title: 'How Can We Help You?',
    subtitle:
      'Find instant answers to common questions about rentals, bookings, hosting, and payments on Rents.ma.',
    searchPlaceholder: 'Search questions, keywords, or topics...',
    searchLabel: 'Search the help center',
    topics: 'Topics',
    openTopics: 'Open topics menu',
    categories: 'Categories',
    results: (q) => `Search results for "${q}"`,
    stillNeedHelp: 'Still need assistance?',
    supportText: 'Our support team is available to assist you with any inquiry.',
    emailUs: 'Email us',
    callSupport: 'Call support',
    noResults: 'No questions found',
    noResultsText: 'Try searching for a different term or select another category.',
  },
  fr: {
    overline: "Centre d'aide et FAQ",
    title: 'Comment pouvons-nous vous aider\u00a0?',
    subtitle:
      'Trouvez rapidement les réponses aux questions fréquentes sur les locations, les réservations et le paiement sur RENTS.ma.',
    searchPlaceholder: 'Rechercher une question, un mot-clé ou un sujet…',
    searchLabel: "Rechercher dans le centre d'aide",
    topics: 'Sujets',
    openTopics: 'Ouvrir le menu des sujets',
    categories: 'Catégories',
    results: (q) => `Résultats pour « ${q} »`,
    stillNeedHelp: "Besoin d'aide supplémentaire\u00a0?",
    supportText: 'Notre équipe vous répond pour toute question.',
    emailUs: 'Écrivez-nous',
    callSupport: 'Appelez-nous',
    noResults: 'Aucune question trouvée',
    noResultsText: 'Essayez un autre mot ou choisissez une autre catégorie.',
  },
};

export const faqStrings = (lang) => STRINGS[lang === 'fr' ? 'fr' : 'en'];
