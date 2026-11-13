import MainLayout from 'src/layouts/main';
import { NO_INDEX_ROBOTS } from 'src/app/no-index-metadata';

import ComingSoonView from 'src/sections/status/coming-soon-view';

// ----------------------------------------------------------------------

// Utility page: kept out of Google (it was indexable, with fake schema and keywords).
export const metadata = {
  title: 'Coming Soon | RENTS.ma',
  robots: NO_INDEX_ROBOTS,
};

export default function ComingSoonPage() {
  return (
    <MainLayout>
      <ComingSoonView />
    </MainLayout>
  );
}
