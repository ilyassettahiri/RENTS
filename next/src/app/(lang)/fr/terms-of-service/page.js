import MainLayout from 'src/layouts/main';

import TermconditionView from 'src/sections/termcondition/termcondition-view';

// ----------------------------------------------------------------------
// French version (translation approved November 2026). The English one stays at /terms-of-service.

const PAGE_URL = 'https://rents.ma/fr/terms-of-service';
const EN_URL = 'https://rents.ma/terms-of-service';
const TITLE = "Conditions d'utilisation | RENTS.ma";
const DESCRIPTION =
  "Les conditions d'utilisation de RENTS.ma : réservation, paiement au partenaire, annulation, caution et responsabilités des clients et des partenaires.";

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

export default function TermsPageFr() {
  return (
    <MainLayout>
      {/* The visible H1 is the page title in the view */}
      <TermconditionView lang="fr" />
    </MainLayout>
  );
}
