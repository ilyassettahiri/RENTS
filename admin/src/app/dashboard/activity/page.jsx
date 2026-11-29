import { CONFIG } from 'src/config-global';

import { ActivityView } from 'src/sections/marketplace/activity-view';

// ----------------------------------------------------------------------

export const metadata = { title: `Activity | Dashboard - ${CONFIG.site.name}` };

export default function Page() {
  return <ActivityView />;
}
