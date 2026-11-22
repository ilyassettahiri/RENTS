import MainLayout from 'src/layouts/main';
import { NO_INDEX_ROBOTS } from 'src/app/no-index-metadata';

import VerificationView from 'src/sections/verification/verification-view';

// ----------------------------------------------------------------------

// Email verification page in the visitor's language (/verification had no language, so it was
// always English). Account-specific: kept out of Google.
export const metadata = {
  title: 'Vérifiez votre e-mail | RENTS.ma',
  robots: NO_INDEX_ROBOTS,
};

export default function VerificationPage() {
  return (
    <MainLayout>
      <VerificationView />
    </MainLayout>
  );
}
