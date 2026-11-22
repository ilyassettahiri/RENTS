import { cookies } from 'next/headers';

import { SITE_URL, fetchApi, getListedCategories } from 'src/utils/listing-seo';

import MainLayout from 'src/layouts/main';

import HomeView from 'src/sections/home/home-view';

// ----------------------------------------------------------------------

// The root homepage (https://rents.ma/) shows the same listings as the English homepage
// (https://rents.ma/en). To avoid two competing homepages in Google, it points to /en as
// the main version (canonical). Visitors still see the page here as before.
const TITLE = 'Rent Scooters, Cars, Surf Gear & Stays in Morocco | RENTS.ma';
const DESCRIPTION =
  'Rent scooters with surf racks, cars and surf gear in Taghazout, Tamraght & Agadir from verified local partners. Delivery to your stay, pay on delivery.';

export const metadata = {
  title: TITLE,
  description: DESCRIPTION,
  openGraph: {
    type: 'website',
    siteName: 'RENTS.ma',
    locale: 'en_US',
    url: `${SITE_URL}/en`,
    title: TITLE,
    description: DESCRIPTION,
  },
  alternates: {
    canonical: `${SITE_URL}/en`,
  },
};

async function getHomeData() {
  const authToken = cookies().get('authToken')?.value;
  const { data } = await fetchApi('/home', authToken);
  return data;
}

export default async function HomePage() {
  // On API errors the view gets null (the old "fallback" object had the wrong shape for HomeView).
  const homeData = await getHomeData();
  // Category buttons and search: only categories that have listings
  const listedCategories = await getListedCategories();

  return (
    <MainLayout headerOnDark>
      <HomeView listedCategories={listedCategories} homeData={homeData} />
    </MainLayout>
  );
}
