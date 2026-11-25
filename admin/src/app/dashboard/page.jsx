import { CONFIG } from 'src/config-global';

import { MarketplaceOverviewView } from 'src/sections/marketplace/overview-view';

// ----------------------------------------------------------------------
// rents.ma marketplace overview (was the template's demo "app" overview)

export const metadata = { title: `Dashboard - ${CONFIG.site.name}` };

export default function Page() {
  return <MarketplaceOverviewView />;
}
