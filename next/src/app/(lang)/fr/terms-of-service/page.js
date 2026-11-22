import MainLayout from 'src/layouts/main';

import TermconditionView from 'src/sections/termcondition/termcondition-view';

// ----------------------------------------------------------------------
// French version (translation approved November 2026). The English one stays at /terms-of-service.

const PAGE_URL = 'https://rents.ma/fr/terms-of-service';
const EN_URL = 'https://rents.ma/terms-of-service';
const TITLE = "Conditions d'utilisation | RENTS.ma";
const DESCRIPTION =
  "Les conditions d'utilisation de RENTS.ma : réservation, paiement au loueur, annulation, caution et responsabilités des locataires et des loueurs.";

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
