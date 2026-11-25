import { CONFIG } from 'src/config-global';

import { CompanyDetailView } from 'src/sections/marketplace/company-detail-view';

// ----------------------------------------------------------------------

export const metadata = { title: `Company | Dashboard - ${CONFIG.site.name}` };

export default function Page({ params }) {
  return <CompanyDetailView id={params.id} />;
}
