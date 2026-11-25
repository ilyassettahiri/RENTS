import { CONFIG } from 'src/config-global';

import { CustomersView } from 'src/sections/marketplace/customers-view';

// ----------------------------------------------------------------------

export const metadata = { title: `Customers | Dashboard - ${CONFIG.site.name}` };

export default function Page() {
  return <CustomersView />;
}
