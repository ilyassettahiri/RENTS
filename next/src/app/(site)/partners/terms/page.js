import { notFound } from 'next/navigation';

import MainLayout from 'src/layouts/main';

import PartnerTermsView from 'src/sections/legal/partner-terms-view';
import { PARTNER_TERMS_READY } from 'src/sections/legal/partner-terms-content';

// ----------------------------------------------------------------------
// Partner terms (en). Not published (404) while the text still has a blank to fill.

const PAGE_URL = 'https://rents.ma/partners/terms';
const TITLE = 'Partner terms | RENTS.ma';
const DESCRIPTION =
  'The terms for rental companies listing on RENTS.ma: registered companies only, document verification, 200 DH monthly subscription, listings, bookings and reviews.';

export const metadata = {
  title: TITLE,
  description: DESCRIPTION,
  openGraph: { type: 'website', siteName: 'RENTS.ma', locale: 'en_US', url: PAGE_URL, title: TITLE, description: DESCRIPTION },
  alternates: {
    canonical: PAGE_URL,
    languages: { en: 'https://rents.ma/partners/terms', fr: 'https://rents.ma/fr/partners/terms', 'x-default': 'https://rents.ma/partners/terms' },
  },
};

export default function PartnerTermsPage() {
  if (!PARTNER_TERMS_READY) notFound();
  return (
    <MainLayout>
      <PartnerTermsView lang="en" />
    </MainLayout>
  );
}
