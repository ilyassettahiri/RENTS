import MainLayout from 'src/layouts/main';

import axios from 'axios';

import { cookies } from 'next/headers';


import JobsView from 'src/sections/jobs-list/jobs-list-view';
import Script from 'next/script';

// ----------------------------------------------------------------------

const topCitiesInMorocco = [
  { name: 'Casablanca', url: 'casablanca' },
  { name: 'Rabat', url: 'rabat' },
  { name: 'Marrakech', url: 'marrakech' },
  { name: 'Tangier', url: 'tangier' },
  { name: 'Fes', url: 'fes' },
  { name: 'Agadir', url: 'agadir' },
  { name: 'Oujda', url: 'oujda' },
  { name: 'Meknes', url: 'meknes' },
  { name: 'Tetouan', url: 'tetouan' },
  { name: 'Kenitra', url: 'kenitra' },
];

// Generate structured data for cities
const generateCityJobsListItems = (cities) =>
  cities.map((city, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: `Jobs in ${city.name}`,
    url: `https://rents.ma/en/jobs/${city.url}`,
}));


export async function generateMetadata() {
  return {
    title: 'Emplois au Maroc - Trouvez des Opportunités sur Rents.ma',
    description:
      'Explorez une large gamme d’opportunités d’emploi au Maroc sur Rents.ma. Découvrez des postes dans divers secteurs et connectez-vous avec les meilleurs employeurs. Commencez votre recherche d’emploi dès aujourd’hui !',
    keywords: 'Emplois au Maroc, Offres d’emploi au Maroc, Opportunités de carrière, Secteurs marocains, Carrières sur Rents.ma',
    openGraph: {
      type: 'website',
      locale: 'fr_FR',
      url: 'https://rents.ma/fr/jobs',
      title: 'Emplois au Maroc - Trouvez des Opportunités sur Rents.ma',
      description:
        'Découvrez les dernières opportunités d’emploi au Maroc. Trouvez des postes dans divers secteurs et connectez-vous avec les meilleurs employeurs.',
      images: [
        {
          url: '/favicon/android-chrome-512x512.png', // Remplacez par une image spécifique aux emplois ou générique
          width: 1200,
          height: 630,
          alt: 'Emplois au Maroc - Trouvez des Opportunités sur Rents.ma',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: 'Emplois au Maroc - Trouvez des Opportunités sur Rents.ma',
      description:
        'Explorez les offres d’emploi au Maroc. Connectez-vous avec les meilleurs employeurs et lancez votre carrière avec Rents.ma.',
      image: '/favicon/android-chrome-512x512.png', // Remplacez par une image spécifique aux emplois ou générique
    },
    alternates: {
      canonical: 'https://rents.ma/fr/jobs',
      languages: {
        en: 'https://rents.ma/en/jobs',
        ar: 'https://rents.ma/ar/jobs',
        fr: 'https://rents.ma/fr/jobs',
      },
    },
  };
}

export default async function JobsPage() {



  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Accueil",
        "item": "https://rents.ma/fr"
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": "jobs",
        "item": `https://rents.ma/fr/jobs`
      },

    ]
  };



  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/job/search?page=1`;

  const authToken = cookies().get('authToken')?.value;


  try {
    // Fetch job data server-side
    const response = await axios.get(listingEndpoint, {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        ...(authToken && { Authorization: `Bearer ${authToken}` }),
      },
    });

    const listingData = response.data;




        return (
          <MainLayout headerOnDark headerColor="white">
            {/* Page-Specific Structured Data */}
            <Script
              type="application/ld+json"
              id="jobs-structured-data"
              dangerouslySetInnerHTML={{
                __html: JSON.stringify({
                  "@context": "https://schema.org",
                  "@type": "WebPage",
                  name: 'Emplois au Maroc - Rents.ma',
                  url: 'https://rents.ma/fr/jobs',
                  description:
                    'Explorez une large gamme d’opportunités d’emploi au Maroc. Découvrez des postes dans divers secteurs et connectez-vous avec les meilleurs employeurs.',
                  mainEntity: {
                    "@type": "ItemList",
                    itemListElement: generateCityJobsListItems(topCitiesInMorocco),

                  },
                }),
              }}
            />





              <Script
                type="application/ld+json"
                id="breadcrumb-structured-data"
                dangerouslySetInnerHTML={{
                  __html: JSON.stringify(breadcrumbSchema),
                }}
              />




            {/* Render Jobs Content */}
            <JobsView listingData={listingData}/>
          </MainLayout>
        );



          } catch (error) {
            console.error('Error fetching Listing data:', error);


            return <JobsView  listingData={null} />;
  }

}
