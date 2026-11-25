import { CONFIG } from 'src/config-global';

import { SettingsView } from 'src/sections/marketplace/settings-view';

// ----------------------------------------------------------------------

export const metadata = { title: `Settings | Dashboard - ${CONFIG.site.name}` };

export default function Page() {
  return <SettingsView />;
}
