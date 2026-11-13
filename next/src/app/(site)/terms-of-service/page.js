import MainLayout from 'src/layouts/main';

import TermconditionView from 'src/sections/termcondition/termcondition-view';

// ----------------------------------------------------------------------

const PAGE_URL = 'https://rents.ma/terms-of-service';
const TITLE = 'Terms of Service | RENTS.ma';
const DESCRIPTION =
  'The terms for using RENTS.ma: bookings, payments, cancellations, deposits and the responsibilities of renters and partners.';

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
  },
  alternates: {
    canonical: PAGE_URL,
  },
};

export default function TermconditionPage() {
  // The old version had "<TermconditionView … />;" inside JSX, which printed a stray ";" on the page.
  return (
    <MainLayout>
      {/* The visible H1 is the page title in TermconditionView */}
      <TermconditionView termData={null} />
    </MainLayout>
  );
}
