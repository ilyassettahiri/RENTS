import { CONFIG } from 'src/config-global';

import { ArticleFormView } from 'src/sections/marketplace/article-form-view';

// ----------------------------------------------------------------------

export const metadata = { title: `New article | Dashboard - ${CONFIG.site.name}` };

export default function Page() {
  return <ArticleFormView />;
}
