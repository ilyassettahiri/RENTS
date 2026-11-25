import { CONFIG } from 'src/config-global';

import { SellersView } from 'src/sections/marketplace/sellers-view';

// ----------------------------------------------------------------------

export const metadata = { title: `Sellers | Dashboard - ${CONFIG.site.name}` };

export default function Page() {
  return <SellersView />;
}
