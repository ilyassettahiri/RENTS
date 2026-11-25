import { CONFIG } from 'src/config-global';

import { CompaniesView } from 'src/sections/marketplace/companies-view';

// ----------------------------------------------------------------------

export const metadata = { title: `Companies | Dashboard - ${CONFIG.site.name}` };

export default function Page() {
  return <CompaniesView />;
}
