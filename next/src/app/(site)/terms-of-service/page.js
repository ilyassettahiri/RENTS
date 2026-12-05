import MainLayout from 'src/layouts/main';

import TermconditionView from 'src/sections/termcondition/termcondition-view';

// ----------------------------------------------------------------------

const PAGE_URL = 'https://rents.ma/terms-of-service';
const TITLE = 'Terms of Service | RENTS.ma';
const DESCRIPTION =
  'The terms for using RENTS.ma: bookings, payments, cancellations, deposits and the responsibilities of customers and partners.';

export const metadata = {
  title: TITLE,
  description: DESCRIPTION,
  openGraph: {
    type: 'website',
    siteName: 'RENTS.ma',
    locale: 'en_US',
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
        alt: 'Scooter with surf rack for rent in Tamraght and Taghazout - RENTS.ma',
      },
    ],
  },
  // French version at /fr/terms-of-service
  alternates: {
    canonical: PAGE_URL,
    languages: { en: PAGE_URL, fr: 'https://rents.ma/fr/terms-of-service', 'x-default': PAGE_URL },
  },
};

export default function TermconditionPage() {
  // The old version had "<TermconditionView … />;" inside JSX, which printed a stray ";" on the page.
  return (
    <MainLayout>
      {/* The visible H1 is the page title in TermconditionView */}
      <TermconditionView lang="en" />
    </MainLayout>
  );
}
