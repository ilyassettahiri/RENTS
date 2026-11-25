import { fetchApi } from 'src/utils/listing-seo';

import { DEFAULT_TERMS } from './partners-strings';

// Subscription price, free month and grace days for the partner page, from the API
// (GET subscription-terms, changed in admin.rents.ma > Settings). Server pages only.
// Refreshed every 10 minutes; if the API is unreachable the page uses the defaults.
export async function getSubscriptionTerms() {
  const { ok, data } = await fetchApi('/subscription-terms', undefined, 600);
  const t = ok && data?.data;
  if (!t || !(Number(t.price) > 0)) return DEFAULT_TERMS;
  return { price: Number(t.price), trial_days: Number(t.trial_days), grace_days: Number(t.grace_days) };
}
