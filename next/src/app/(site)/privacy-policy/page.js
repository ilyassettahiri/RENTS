import MainLayout from 'src/layouts/main';

import PrivacyView from 'src/sections/privacy/privacy-view';

// ----------------------------------------------------------------------

const PAGE_URL = 'https://rents.ma/privacy-policy';
const TITLE = 'Privacy Policy | RENTS.ma';
const DESCRIPTION =
  'How RENTS.ma collects, uses and protects your personal data, and your rights under Moroccan law (CNDP).';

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

export default function PrivacyPage() {
  return (
    <MainLayout>
      {/* The visible H1 is the page title in PrivacyView */}
      <PrivacyView termData={null} />
    </MainLayout>
  );
}
