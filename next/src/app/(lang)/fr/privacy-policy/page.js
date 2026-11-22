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
