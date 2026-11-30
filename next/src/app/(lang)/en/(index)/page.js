import Link from 'next/link';
import { unstable_noStore as noStore } from 'next/cache';

import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

import MainLayout from 'src/layouts/main';

import HomeView from 'src/sections/home/home-view';
import { fetchApi, slimListingsForCards, getListedCategories } from 'src/utils/listing-seo';

const SITE_URL = 'https://rents.ma';
const PAGE_URL = `${SITE_URL}/en`;
const LISTING_IMAGE_URL = process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL || 'https://cdn.rents.ma/storage/listingsmall/';

const TITLE = 'Rent Scooters, Cars, Surf Gear & Stays in Morocco | RENTS.ma';
const DESCRIPTION =
  'Rent scooters with surf racks, cars and surf gear in Taghazout, Tamraght & Agadir from verified local partners. Delivery to your stay, pay on delivery.';

// Real wide image (1403x800). The old /og-image.png does not exist and returned 404.
const SHARE_IMAGE = {
  url: 'https://cdn.rents.ma/front/categoriescover/motorcycles.jpg',
  width: 1403,
  height: 800,
  alt: 'Scooter with surf rack for rent in Tamraght and Taghazout - RENTS.ma',
};

export const metadata = {
  title: TITLE,
  description: DESCRIPTION,
  // Google ignores meta keywords; null stops the layout's generic list from showing here.
  keywords: null,
  openGraph: {
    type: 'website',
    siteName: 'RENTS.ma',
    locale: 'en_US',
    alternateLocale: ['fr_FR'],
    url: PAGE_URL,
    title: TITLE,
    description: DESCRIPTION,
    images: [SHARE_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description: DESCRIPTION,
    images: [SHARE_IMAGE.url],
  },
  alternates: {
    canonical: PAGE_URL,
    languages: {
      en: PAGE_URL,
      fr: `${SITE_URL}/fr`,
      'x-default': PAGE_URL,
    },
  },
  other: {
    'geo.region': 'MA',
    'geo.placename': 'Taghazout, Tamraght, Agadir, Morocco',
  },
};

// Links to the main city and category pages, so Google can find them from the homepage.
// `category`: left out while that category has no listings ("Tours" led to an empty page).
const POPULAR_LINKS = [
  { label: 'Scooter rental in Tamraght', href: '/en/tamraght/motorcycle-rentals', category: 'motorcycles' },
  { label: 'Scooter rental in Taghazout', href: '/en/taghazout/motorcycle-rentals', category: 'motorcycles' },
  { label: 'Car rental in Agadir', href: '/en/agadir/car-rentals', category: 'cars' },
  { label: 'Car rental in Tamraght', href: '/en/tamraght/car-rentals', category: 'cars' },
  { label: 'Surfboard rentals', href: '/en/morocco/surf-rentals', category: 'surf' },
  { label: 'Agadir airport transfers', href: '/en/morocco/airport-taxi-rentals', category: 'airport-taxis' },
  { label: 'Scooter & motorcycle rentals in Morocco', href: '/en/morocco/motorcycle-rentals', category: 'motorcycles' },
  { label: 'Car rentals in Morocco', href: '/en/morocco/car-rentals', category: 'cars' },
  { label: 'Luggage & surf storage and services', href: '/en/services', category: 'services' },
  { label: 'Activities', href: '/en/activities', category: 'activities' },
  { label: 'Tours', href: '/en/tours', category: 'tours' },
];

// All links when the listed categories are unknown.
const popularLinks = (listed) =>
  Array.isArray(listed?.all) && listed.all.length
    ? POPULAR_LINKS.filter((link) => listed.all.includes(link.category))
    : POPULAR_LINKS;

// Same URL rules as listing cards (listing-item.js).
function getListingUrl({ category, city, url }) {
  if (['services', 'tours', 'activities'].includes(category)) {
    return `/en/${category}/${city}/${url}`;
  }
  return `/en/${city}/${category}/${url}`;
}

function formatCity(city = '') {
  return city.charAt(0).toUpperCase() + city.slice(1);
}

function formatPrice({ price, currency, per }) {
  const amount = Number(price);
  if (!amount) return '';
  return `${amount} ${currency || 'MAD'}${per ? ` / ${String(per).toLowerCase()}` : ''}`;
}

// Escape "<" so listing titles can never close the JSON-LD <script> tag.
function toJsonLd(data) {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

// Cached page: the HTML is built once and reused for every visitor for 10 minutes, then rebuilt
// in the background. Public data only (no login cookie), so the cached page is the same for
// everyone. Logged-in users' favourites are loaded in the browser by HomeView.
export const revalidate = 600;

async function getHomeData() {
  const { ok, data } = await fetchApi('/home', undefined, 600);
  if (!ok) {
    // Temporary API problem: don't cache a homepage without listings. This visit is rendered
    // fresh, and a cached page that already exists keeps being served.
    noStore();
    return null;
  }
  return data;
}

export default async function HomePage() {
  const homeData = await getHomeData();
  // Category buttons and search: only categories that have listings
  const listedCategories = await getListedCategories();
  const listings = (homeData?.data || []).map((item) => item.attributes).filter((item) => item?.url);

  const pageSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${PAGE_URL}/#webpage`,
        url: PAGE_URL,
        name: TITLE,
        description: DESCRIPTION,
        inLanguage: 'en-US',
        isPartOf: { '@type': 'WebSite', '@id': `${PAGE_URL}/#website`, name: 'RENTS.ma', url: PAGE_URL },
        primaryImageOfPage: { '@type': 'ImageObject', url: SHARE_IMAGE.url },
        ...(listings.length > 0 && { mainEntity: { '@id': `${PAGE_URL}/#featured-rentals` } }),
      },
      ...(listings.length > 0
        ? [
            {
              '@type': 'ItemList',
              '@id': `${PAGE_URL}/#featured-rentals`,
              name: 'Featured rentals in Morocco',
              numberOfItems: listings.length,
              itemListElement: listings.map((listing, index) => ({
                '@type': 'ListItem',
                position: index + 1,
                url: `${SITE_URL}${getListingUrl(listing)}`,
                name: listing.title,
                ...(listing.picture && { image: `${LISTING_IMAGE_URL}${listing.picture}` }),
              })),
            },
          ]
        : []),
    ],
  };

  return (
    <MainLayout headerOnDark>
      {/* Plain script tag so the schema is in the server HTML that Google reads */}
      <script
        type="application/ld+json"
        id="homepage-page-ld"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: toJsonLd(pageSchema) }}
      />

      <HomeView listedCategories={listedCategories}
        heroTitle="Scooter, Car & Surf Rentals in Taghazout, Tamraght & Agadir"
        homeData={homeData ? { data: slimListingsForCards(homeData.data), popular: slimListingsForCards(homeData.popular || []) } : null} />

      {/* Server-rendered intro and links for visitors and search engines */}
      <Container
        component="section"
        maxWidth={false}
        sx={{ pb: { xs: 8, md: 10 }, px: { xs: '16px', lg: '50px' } }}
      >
        <Typography component="h2" variant="h5" sx={{ mb: 2 }}>
          Why rent with RENTS.ma
        </Typography>
        <Typography variant="body1" sx={{ color: 'text.secondary', maxWidth: 820, mb: 5 }}>
          RENTS.ma is a Moroccan rental marketplace based in Tamraght. Book scooters with surf racks,
          cars, surfboards and luggage storage from verified local partners, with delivery to your stay
          and payment on delivery.
        </Typography>
        {/* For rental providers (no visible way to join the marketplace from the home page) */}
        <Typography variant="body2" sx={{ color: 'text.secondary', maxWidth: 820, mt: -3, mb: 5 }}>
          Do you rent out scooters, cars or surf gear?{' '}
          <Box component="a" href="https://accounts.rents.ma/auth/register" sx={{ color: 'primary.main', fontWeight: 600 }}>
            Become a partner
          </Box>
        </Typography>

        <Typography component="h2" variant="h6" sx={{ mb: 2 }}>
          Popular rentals
        </Typography>
        <Box
          component="ul"
          sx={{
            m: 0,
            mb: 5,
            p: 0,
            listStyle: 'none',
            display: 'grid',
            gap: 1.5,
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' },
            '& a': { color: 'text.primary', textDecoration: 'none', fontWeight: 600 },
            '& a:hover': { textDecoration: 'underline' },
          }}
        >
          {popularLinks(listedCategories).map((link) => (
            <li key={link.href}>
              <Link href={link.href}>{link.label}</Link>
            </li>
          ))}
        </Box>

        {listings.length > 0 && (
          <>
            <Typography component="h2" variant="h6" sx={{ mb: 2 }}>
              Featured rentals
            </Typography>
            <Box
              component="ul"
              sx={{
                m: 0,
                p: 0,
                listStyle: 'none',
                display: 'grid',
                gap: 1.5,
                gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)' },
                '& a': { color: 'text.primary', textDecoration: 'none' },
                '& a:hover': { textDecoration: 'underline' },
              }}
            >
              {listings.map((listing) => (
                <li key={listing.id ?? listing.url}>
                  <Link href={getListingUrl(listing)}>{listing.title}</Link>
                  <Typography component="span" variant="body2" sx={{ color: 'text.secondary' }}>
                    {' '}
                    · {formatCity(listing.city)}
                    {formatPrice(listing) && ` · ${formatPrice(listing)}`}
                  </Typography>
                </li>
              ))}
            </Box>
          </>
        )}
      </Container>
    </MainLayout>
  );
}
