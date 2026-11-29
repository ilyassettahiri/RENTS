import { CONFIG } from 'src/config-global';

import { ReportsView } from 'src/sections/marketplace/reports-view';

// ----------------------------------------------------------------------

export const metadata = { title: `Reports | Dashboard - ${CONFIG.site.name}` };

export default function Page() {
  return <ReportsView />;
}
