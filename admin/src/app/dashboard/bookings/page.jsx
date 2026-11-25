import { CONFIG } from 'src/config-global';

import { BookingsView } from 'src/sections/marketplace/bookings-view';

// ----------------------------------------------------------------------

export const metadata = { title: `Bookings | Dashboard - ${CONFIG.site.name}` };

export default function Page() {
  return <BookingsView />;
}
