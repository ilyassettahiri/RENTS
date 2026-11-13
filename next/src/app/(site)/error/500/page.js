import MainLayout from 'src/layouts/main';
import { NO_INDEX_ROBOTS } from 'src/app/no-index-metadata';

import View500 from 'src/sections/error/500-view';

// ----------------------------------------------------------------------

// Utility page: kept out of Google (it was indexable, with fake schema and keywords).
export const metadata = {
  title: 'Server Error | RENTS.ma',
  robots: NO_INDEX_ROBOTS,
};

export default function Page500() {
  return (
    <MainLayout>
      <View500 />
    </MainLayout>
  );
}
