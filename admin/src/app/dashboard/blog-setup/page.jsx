import { CONFIG } from 'src/config-global';

import { BlogSetupView } from 'src/sections/marketplace/blog-setup-view';

// ----------------------------------------------------------------------

export const metadata = { title: `Blog setup | Dashboard - ${CONFIG.site.name}` };

export default function Page() {
  return <BlogSetupView />;
}
