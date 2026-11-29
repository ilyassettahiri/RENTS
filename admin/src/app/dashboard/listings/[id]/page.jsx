import { CONFIG } from 'src/config-global';

import { ListingDetailView } from 'src/sections/marketplace/listing-detail-view';

// ----------------------------------------------------------------------

export const metadata = { title: `Listing | Dashboard - ${CONFIG.site.name}` };

export default function Page({ params }) {
  return <ListingDetailView id={params.id} />;
}
