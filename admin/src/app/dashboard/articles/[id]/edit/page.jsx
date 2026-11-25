import { CONFIG } from 'src/config-global';

import { ArticleFormView } from 'src/sections/marketplace/article-form-view';

// ----------------------------------------------------------------------

export const metadata = { title: `Edit article | Dashboard - ${CONFIG.site.name}` };

export default function Page({ params }) {
  return <ArticleFormView id={params.id} />;
}
