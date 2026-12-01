import Link from 'next/link';
import { cookies } from 'next/headers';

import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

import { SITE_URL, toJsonLd, fetchApi, formatLabelFr, storeImageUrl } from 'src/utils/listing-seo';

import MainLayout from 'src/layouts/main';

import BusinessListView from 'src/sections/business-list/business-list-view';

// ----------------------------------------------------------------------

const PAGE_URL = `${SITE_URL}/fr/stores`;
const TITLE = 'Partenaires de location au Maroc : boutiques locales vérifiées | RENTS.ma';
const DESCRIPTION =
  'Découvrez les partenaires locaux vérifiés de RENTS.ma : loueurs de scooters et de voitures, surf shops et organisateurs d’excursions à Tamraght, Taghazout, Agadir et ailleurs.';
// Section's own cover (it shared the scooter photo for every section)
// stores.jpg on the CDN is not a Moroccan photo: the rental car on the Agadir coast instead
const SHARE_IMAGE = 'https://cdn.rents.ma/front/categoriescover/cars.jpg';

export const metadata = {
  title: TITLE,
  description: DESCRIPTION,
  openGraph: {
    type: 'website',
    siteName: 'RENTS.ma',
    locale: 'fr_FR',
    url: PAGE_URL,
    title: TITLE,
    description: DESCRIPTION,
    images: [{ url: SHARE_IMAGE, alt: 'Partenaires de location au Maroc - RENTS.ma' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description: DESCRIPTION,
    images: [SHARE_IMAGE],
  },
  alternates: {
    canonical: PAGE_URL,
    languages: {
      en: `${SITE_URL}/en/stores`,
      fr: PAGE_URL,
      'x-default': `${SITE_URL}/en/stores`,
    },
  },
};

// Same endpoint the store list view uses in the browser (CrudService.getSearchBusinessListings).
async function getStoresData() {
  const authToken = cookies().get('authToken')?.value;
  const { data } = await fetchApi('/business/search?page=1', authToken, 600);
  return data;
}

export default async function BusinessListPage() {
  const storesData = await getStoresData();
  const stores = (storesData?.data || []).map((item) => item.attributes || item).filter((store) => store?.url);

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${PAGE_URL}/#webpage`,
        url: PAGE_URL,
        name: TITLE,
        description: DESCRIPTION,
        inLanguage: 'fr-FR',
        isPartOf: { '@id': `${SITE_URL}/fr/#website` },
        breadcrumb: { '@id': `${PAGE_URL}/#breadcrumb` },
        ...(stores.length > 0 && { mainEntity: { '@id': `${PAGE_URL}/#stores` } }),
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${PAGE_URL}/#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Accueil', item: `${SITE_URL}/fr` },
          { '@type': 'ListItem', position: 2, name: 'Boutiques', item: PAGE_URL },
        ],
      },
      // Real store pages (the old list pointed to /fr/stores/cars, /properties and /equipment).
      ...(stores.length > 0
        ? [
            {
              '@type': 'ItemList',
              '@id': `${PAGE_URL}/#stores`,
              name: 'Partenaires de location sur RENTS.ma',
              numberOfItems: stores.length,
              itemListElement: stores.map((store, index) => {
                const image = storeImageUrl(store.profile || store.picture);
                return {
                  '@type': 'ListItem',
                  position: index + 1,
                  url: `${SITE_URL}/fr/store/${store.url}`,
                  name: store.name,
                  ...(image && { image }),
                };
              }),
            },
          ]
        : []),
    ],
  };

  return (
    <MainLayout headerOnDark headerColor="white">
      {/* Plain script tag so the schema is in the server HTML that Google reads */}
      <script
        type="application/ld+json"
        id="stores-page-ld"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: toJsonLd(schema) }}
      />

      {/* Visible hero title as the page's H1 (it was an h4, with the H1 at the bottom) */}
      <BusinessListView heroTitle="Partenaires de location au Maroc" initialStores={storesData} />

      {/* Server-rendered heading, intro and store links for visitors and search engines */}
      <Container component="section" maxWidth={false} sx={{ pb: { xs: 8, md: 10 }, px: { xs: '16px', lg: '50px' } }}>
        <Typography component="h2" variant="h4" sx={{ mb: 2 }}>
          Nos partenaires de location
        </Typography>
        <Typography variant="body1" sx={{ color: 'text.secondary', maxWidth: 820, mb: stores.length ? 4 : 0 }}>
          Chaque boutique sur RENTS.ma est un partenaire local vérifié : loueurs de scooters et de voitures, surf
          shops, organisateurs d&apos;excursions et prestataires de services. Consultez une boutique pour voir toutes ses
          locations, ses prix en MAD et ses avis.
        </Typography>

        {stores.length > 0 && (
          <>
            <Typography component="h2" variant="h6" sx={{ mb: 2 }}>
              Toutes les boutiques
            </Typography>
            <Box
              component="ul"
              sx={{
                m: 0,
                p: 0,
                listStyle: 'none',
                display: 'grid',
                gap: 1.5,
                gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' },
                '& a': { color: 'text.primary', textDecoration: 'none', fontWeight: 600 },
                '& a:hover': { textDecoration: 'underline' },
              }}
            >
              {stores.map((store) => (
                <li key={store.url}>
                  <Link href={`/fr/store/${store.url}`}>{store.name}</Link>
                  {store.city && (
                    <Typography component="span" variant="body2" sx={{ color: 'text.secondary' }}>
                      {' '}
                      · {formatLabelFr(store.city)}
                    </Typography>
                  )}
                </li>
              ))}
            </Box>
          </>
        )}

        {/* For rental providers: the site had no visible way to open a store */}
        <Box
          sx={{
            mt: 6,
            p: { xs: 3, md: 4 },
            borderRadius: 3,
            maxWidth: 820,
            bgcolor: 'rgba(30, 144, 255, 0.06)',
            border: '1px solid rgba(30, 144, 255, 0.2)',
          }}
        >
          <Typography component="h2" variant="h6" sx={{ mb: 1 }}>
            Vous louez des scooters, des voitures ou du matériel de surf ?
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2.5 }}>
            Ouvrez votre boutique sur RENTS.ma : ajoutez vos annonces avec photos et prix, et recevez les réservations des voyageurs à Tamraght, Taghazout et Agadir.
          </Typography>
          <Box
            component="a"
            href="https://accounts.rents.ma/auth/register"
            sx={{
              display: 'inline-block',
              px: 2.5,
              py: 1.25,
              borderRadius: 1.5,
              bgcolor: 'primary.main',
              color: 'common.white',
              fontWeight: 700,
              textDecoration: 'none',
              '&:hover': { bgcolor: 'primary.dark' },
            }}
          >
            Créer un compte loueur
          </Box>
        </Box>
      </Container>
    </MainLayout>
  );
}
