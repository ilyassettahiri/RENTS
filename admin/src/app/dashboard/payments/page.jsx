import { CONFIG } from 'src/config-global';

import { PaymentsView } from 'src/sections/marketplace/payments-view';

// ----------------------------------------------------------------------

export const metadata = { title: `Payments | Dashboard - ${CONFIG.site.name}` };

export default function Page() {
  return <PaymentsView />;
}
