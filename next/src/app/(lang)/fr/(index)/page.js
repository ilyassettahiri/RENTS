import Link from 'next/link';
import { unstable_noStore as noStore } from 'next/cache';

import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

import { perFr, SITE_URL, toJsonLd, fetchApi, formatLabel, listingPath, listingImageUrl, slimListingsForCards, getListedCategories } from 'src/utils/listing-seo';

import MainLayout from 'src/layouts/main';

import HomeView from 'src/sections/home/home-view';

// ----------------------------------------------------------------------

const PAGE_URL = `${SITE_URL}/fr`;

const TITLE = 'Location de scooters, voitures et matériel de surf au Maroc | RENTS.ma';
const DESCRIPTION =
  'Louez scooters avec porte-planche, voitures et matériel de surf à Taghazout, Tamraght et Agadir auprès de loueurs vérifiés. Livraison et paiement sur place.';

const SHARE_IMAGE = {
  url: 'https://cdn.rents.ma/front/categoriescover/motorcycles.jpg',
  width: 1403,
  height: 800,
  alt: 'Scooter avec porte-planche à louer à Tamraght et Taghazout - RENTS.ma',
};

export const metadata = {
  title: TITLE,
  description: DESCRIPTION,
  openGraph: {
    type: 'website',
    siteName: 'RENTS.ma',
    locale: 'fr_FR',
    alternateLocale: ['en_US'],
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
      en: `${SITE_URL}/en`,
      fr: PAGE_URL,
      'x-default': `${SITE_URL}/en`,
    },
  },
  other: {
    'geo.region': 'MA',
    'geo.placename': 'Taghazout, Tamraght, Agadir, Maroc',
  },
};

// Links to the main city and category pages, so Google can find them from the homepage.
// `category`: left out while that category has no listings ("Excursions" led to an empty page).
const POPULAR_LINKS = [
  { label: 'Location de scooters à Tamraght', href: '/fr/tamraght/motorcycle-rentals', category: 'motorcycles' },
  { label: 'Location de scooters à Taghazout', href: '/fr/taghazout/motorcycle-rentals', category: 'motorcycles' },
  { label: 'Location de voitures à Agadir', href: '/fr/agadir/car-rentals', category: 'cars' },
  { label: 'Location de voitures à Tamraght', href: '/fr/tamraght/car-rentals', category: 'cars' },
  { label: 'Location de planches de surf', href: '/fr/morocco/surf-rentals', category: 'surf' },
  { label: "Transferts aéroport d'Agadir", href: '/fr/morocco/airport-taxi-rentals', category: 'airport-taxis' },
  { label: 'Location de scooters et motos au Maroc', href: '/fr/morocco/motorcycle-rentals', category: 'motorcycles' },
  { label: 'Location de voitures au Maroc', href: '/fr/morocco/car-rentals', category: 'cars' },
  { label: 'Consigne à bagages et planches, services', href: '/fr/services', category: 'services' },
  { label: 'Activités', href: '/fr/activities', category: 'activities' },
  { label: 'Excursions', href: '/fr/tours', category: 'tours' },
];

// All links when the listed categories are unknown.
const popularLinks = (listed) =>
  Array.isArray(listed?.all) && listed.all.length
    ? POPULAR_LINKS.filter((link) => listed.all.includes(link.category))
    : POPULAR_LINKS;

function formatPrice({ price, currency, per, category }) {
  const amount = Number(price);
  if (!amount) return '';
  return `${amount} ${currency || 'MAD'} / ${perFr(per, category)}`;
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

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${PAGE_URL}/#webpage`,
        url: PAGE_URL,
        name: TITLE,
        description: DESCRIPTION,
        inLanguage: 'fr-FR',
        isPartOf: { '@id': `${SITE_URL}/fr/#website` },
        primaryImageOfPage: { '@type': 'ImageObject', url: SHARE_IMAGE.url },
        ...(listings.length > 0 && { mainEntity: { '@id': `${PAGE_URL}/#featured-rentals` } }),
      },
      ...(listings.length > 0
        ? [
            {
              '@type': 'ItemList',
              '@id': `${PAGE_URL}/#featured-rentals`,
              name: 'Locations à la une au Maroc',
              numberOfItems: listings.length,
              itemListElement: listings.map((listing, index) => {
                const image = listingImageUrl(listing.picture);
                return {
                  '@type': 'ListItem',
                  position: index + 1,
                  url: `${SITE_URL}${listingPath(listing, 'fr')}`,
                  name: listing.title,
                  ...(image && { image }),
                };
              }),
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
        dangerouslySetInnerHTML={{ __html: toJsonLd(schema) }}
      />

      <HomeView listedCategories={listedCategories}
        heroTitle="Location de scooters, voitures et matériel de surf à Taghazout, Tamraght et Agadir"
        homeData={homeData ? { data: slimListingsForCards(homeData.data), popular: slimListingsForCards(homeData.popular || []) } : null} />

      {/* Server-rendered intro and links for visitors and search engines */}
      <Container component="section" maxWidth={false} sx={{ pb: { xs: 8, md: 10 }, px: { xs: '16px', lg: '50px' } }}>
        <Typography component="h2" variant="h5" sx={{ mb: 2 }}>
          Pourquoi louer avec RENTS.ma
        </Typography>
        <Typography variant="body1" sx={{ color: 'text.secondary', maxWidth: 820, mb: 5 }}>
          RENTS.ma est une plateforme marocaine de location basée à Tamraght. Réservez des scooters avec porte-planche,
          des voitures, des planches de surf et une consigne à bagages auprès de partenaires locaux vérifiés, avec
          livraison à votre logement et paiement à la livraison.
        </Typography>
        {/* For rental providers (no visible way to join the marketplace from the home page) */}
        <Typography variant="body2" sx={{ color: 'text.secondary', maxWidth: 820, mt: -3, mb: 5 }}>
          Vous louez des scooters, des voitures ou du matériel de surf ?{' '}
          <Box component="a" href="https://accounts.rents.ma/auth/register" sx={{ color: 'primary.main', fontWeight: 600 }}>
            Devenir partenaire
          </Box>
        </Typography>

        <Typography component="h2" variant="h6" sx={{ mb: 2 }}>
          Locations populaires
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
              Locations à la une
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
                  <Link href={listingPath(listing, 'fr')}>{listing.title}</Link>
                  <Typography component="span" variant="body2" sx={{ color: 'text.secondary' }}>
                    {' '}
                    · {formatLabel(listing.city)}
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
