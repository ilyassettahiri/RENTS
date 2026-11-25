import { CONFIG } from 'src/config-global';

import { ListingsView } from 'src/sections/marketplace/listings-view';

// ----------------------------------------------------------------------

export const metadata = { title: `Listings | Dashboard - ${CONFIG.site.name}` };

export default function Page() {
  return <ListingsView />;
}
