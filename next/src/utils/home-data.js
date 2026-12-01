import { fetchApi, slimListingsForCards } from 'src/utils/listing-seo';

// Data for the redesigned home page (all three: /, /en, /fr), loaded on the server and cached
// with the page (10 minutes): a few listings per main category (the APIs already put the most
// saved first) and the marketplace's key numbers. Any API problem just leaves a part empty.

const ROWS = [
  { key: 'motorcycles', path: '/search/morocco/motorcycles?page=1' },
  { key: 'cars', path: '/search/morocco/cars?page=1' },
  { key: 'activities', path: '/activitie/search?page=1' },
];
const PER_ROW = 4;

export async function getHomeSections(listedCategories) {
  const [rowResults, stores] = await Promise.all([
    Promise.all(ROWS.map(({ path }) => fetchApi(path, undefined, 600))),
    fetchApi('/business', undefined, 600),
  ]);

  const rows = {};
  const totals = {};
  ROWS.forEach(({ key }, i) => {
    const data = rowResults[i]?.ok ? rowResults[i].data : null;
    rows[key] = slimListingsForCards((data?.data || []).slice(0, PER_ROW));
    totals[key] = data?.pagination?.total ?? rows[key].length;
  });

  const cities = Object.keys(listedCategories?.byCity || {}).filter((city) => city && city !== 'morocco');
  const stats = {
    companies: stores?.ok && Array.isArray(stores.data?.data) ? stores.data.data.length : null,
    cities: cities.length || null,
    categories: Array.isArray(listedCategories?.all) ? listedCategories.all.length : null,
    offers: Number(listedCategories?.total) || null,
  };

  return { rows, totals, stats };
}

// Key numbers only (About page): verified companies, cities and kinds of rentals.
export async function getMarketplaceStats(listedCategories) {
  const stores = await fetchApi('/business', undefined, 600);
  const cities = Object.keys(listedCategories?.byCity || {}).filter((city) => city && city !== 'morocco');
  return {
    companies: stores?.ok && Array.isArray(stores.data?.data) ? stores.data.data.length : null,
    cities: cities.length || null,
    categories: Array.isArray(listedCategories?.all) ? listedCategories.all.length : null,
    offers: Number(listedCategories?.total) || null,
  };
}
