import { CONFIG } from 'src/config-global';

import { ArticlesView } from 'src/sections/marketplace/articles-view';

// ----------------------------------------------------------------------

export const metadata = { title: `Blog articles | Dashboard - ${CONFIG.site.name}` };

export default function Page() {
  return <ArticlesView />;
}
