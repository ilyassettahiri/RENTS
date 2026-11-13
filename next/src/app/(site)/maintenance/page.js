import MainLayout from 'src/layouts/main';
import { NO_INDEX_ROBOTS } from 'src/app/no-index-metadata';

import MaintenanceView from 'src/sections/status/maintenance-view';

// ----------------------------------------------------------------------

// Utility page: kept out of Google (it was indexable, with fake schema and keywords).
export const metadata = {
  title: 'Under Maintenance | RENTS.ma',
  robots: NO_INDEX_ROBOTS,
};

export default function MaintenancePage() {
  return (
    <MainLayout>
      <MaintenanceView />
    </MainLayout>
  );
}
