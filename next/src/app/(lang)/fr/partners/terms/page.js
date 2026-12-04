import { notFound } from 'next/navigation';

import MainLayout from 'src/layouts/main';

import PartnerTermsView from 'src/sections/legal/partner-terms-view';
import { PARTNER_TERMS_READY } from 'src/sections/legal/partner-terms-content';

// ----------------------------------------------------------------------
// Partner terms (fr). Not published (404) while the text still has a blank to fill.

const SHARE_IMAGE = 'https://cdn.rents.ma/front/categoriescover/motorcycles.jpg';
const PAGE_URL = 'https://rents.ma/fr/partners/terms';
const TITLE = 'Conditions partenaires | RENTS.ma';
const DESCRIPTION =
  'Les conditions pour les sociétés de location sur RENTS.ma : sociétés enregistrées uniquement, vérification des documents, abonnement de 200 DH par mois, annonces, réservations et avis.';

export const metadata = {
  title: TITLE,
  description: DESCRIPTION,
  // Same picture as the partner page: links shared on WhatsApp or Facebook showed no image
  openGraph: { type: 'website', siteName: 'RENTS.ma', locale: 'fr_FR', url: PAGE_URL, title: TITLE, description: DESCRIPTION, images: [{ url: SHARE_IMAGE, alt: TITLE }] },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION, images: [SHARE_IMAGE] },
  alternates: {
    canonical: PAGE_URL,
    languages: { en: 'https://rents.ma/partners/terms', fr: 'https://rents.ma/fr/partners/terms', 'x-default': 'https://rents.ma/partners/terms' },
  },
};

export default function PartnerTermsPage() {
  if (!PARTNER_TERMS_READY) notFound();
  return (
    <MainLayout>
      <PartnerTermsView lang="fr" />
    </MainLayout>
  );
}
