import { CONFIG } from 'src/config-global';

import { ReviewsView } from 'src/sections/marketplace/reviews-view';

// ----------------------------------------------------------------------

export const metadata = { title: `Reviews | Dashboard - ${CONFIG.site.name}` };

export default function Page() {
  return <ReviewsView />;
}
