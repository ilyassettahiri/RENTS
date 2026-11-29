import { CONFIG } from 'src/config-global';

import { BookingDetailView } from 'src/sections/marketplace/booking-detail-view';

// ----------------------------------------------------------------------

export const metadata = { title: `Booking | Dashboard - ${CONFIG.site.name}` };

export default function Page({ params }) {
  return <BookingDetailView id={params.id} />;
}
