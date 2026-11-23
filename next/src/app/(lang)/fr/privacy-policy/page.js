import MainLayout from 'src/layouts/main';

import PrivacyView from 'src/sections/privacy/privacy-view';

// ----------------------------------------------------------------------
// French version (translation approved November 2026). The English one stays at /privacy-policy.

const PAGE_URL = 'https://rents.ma/fr/privacy-policy';
const EN_URL = 'https://rents.ma/privacy-policy';
const TITLE = "Politique de confidentialité | RENTS.ma";
const DESCRIPTION =
  "Comment RENTS.ma collecte, utilise et protège vos données personnelles, et vos droits selon la loi marocaine 09-08 (CNDP).";

export const metadata = {
  title: TITLE,
  description: DESCRIPTION,
  openGraph: {
    type: 'website',
    siteName: 'RENTS.ma',
    locale: 'fr_FR',
    url: PAGE_URL,
    title: TITLE,
    description: DESCRIPTION,
    // This openGraph replaces the layout's, image included: links shared on WhatsApp or
    // Facebook showed no picture (only the Twitter card had one).
    images: [
      {
        url: 'https://cdn.rents.ma/front/categoriescover/motorcycles.jpg',
        width: 1403,
        height: 800,
        alt: 'Scooter avec porte-planche à louer à Tamraght et Taghazout - RENTS.ma',
      },
    ],
  },
  alternates: {
    canonical: PAGE_URL,
    languages: { en: EN_URL, fr: PAGE_URL, 'x-default': EN_URL },
  },
};

export default function PrivacyPageFr() {
  return (
    <MainLayout>
      {/* The visible H1 is the page title in the view */}
      <PrivacyView lang="fr" />
    </MainLayout>
  );
}
