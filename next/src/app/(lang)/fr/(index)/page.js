import MainLayout from 'src/layouts/main';

import axios from 'axios';
import Script from 'next/script';
import { cookies } from 'next/headers';

import HomeView from 'src/sections/home/home-view';

// ----------------------------------------------------------------------

const visuallyHidden = {
  position: 'absolute',
  width: '1px',
  height: '1px',
  padding: 0,
  margin: '-1px',
  overflow: 'hidden',
  clip: 'rect(0,0,0,0)',
  whiteSpace: 'nowrap',
  border: 0,
};


export const metadata = {
  title: 'Le principal marché de location au Maroc - Rents.ma',
  description: 'le principal marché de location au Maroc. Trouvez et louez rapidement voitures, maisons, vélos et équipements grâce à un service sécurisé et fiable.',
  robots: 'index,follow',
  keywords: 'Locations au Maroc, Locations de voitures, Locations de propriétés, Locations de vélos, Locations d’équipements, Locations Marrakech, Locations Casablanca',
  openGraph: {
    type: 'website',
    locale: 'fr_FR',
    url: 'https://rents.ma/fr',
    title: 'Le principal marché de location au Maroc',
    description: 'Trouvez des options de location fiables pour des voitures, vélos, propriétés et équipements au Maroc.',
    images: [
      {
        url: '/favicon/android-chrome-512x512.png', // Provide a high-quality image for Open Graph
        width: 512,
        height: 512,
        alt: 'Découvrez le principal marché de location au Maroc',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Le principal marché de location au Maroc',
    description: 'Découvrez Rents.ma, votre destination unique pour des services de location fiables au Maroc.',
    image: '/favicon/android-chrome-512x512.png', // Use a Twitter-specific image
  },
  alternates: {
    canonical: 'https://rents.ma/fr',
    languages: {
      en: 'https://rents.ma/en',
      ar: 'https://rents.ma/ar',
      fr: 'https://rents.ma/fr',
    },
  },
};

export default async function HomePage() {






  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const homeEndpoint = `${API_URL}/home`;
  const authToken = cookies().get('authToken')?.value;


  try {
    // Fetch data server-side with Axios
    const response = await axios.get(homeEndpoint, {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        ...(authToken && { Authorization: `Bearer ${authToken}` }),
      },
    });

    // Extract and pass data to PrivacyView
    const homeData = response.data;


    return (
      <MainLayout headerOnDark>
        <Script
          type="application/ld+json"
          id="homepage-structured-data"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebPage",
              name: "Accueil - Rents.ma",
              url: "https://rents.ma/fr",
              description:
                "Découvrez le principal marché de location au Maroc. Trouvez des voitures, vélos, propriétés et équipements à louer dans des villes comme Marrakech et Casablanca.",
            }),
          }}
        />



                {/* 2) Organization JSON-LD */}
                <Script
              type="application/ld+json"
              id="homepage-organization-ld"
              dangerouslySetInnerHTML={{
                __html: JSON.stringify({
                  '@context': 'https://schema.org',
                  '@type': 'Organization',
                  name: 'RENTS.ma',
                  url: 'https://rents.ma/fr',
                  logo: 'https://rents.ma/favicon/android-chrome-512x512.png',
                  sameAs: [
                    'https://www.facebook.com/people/Rentsma/61556972157814/',
                    'https://www.instagram.com/rents.ma1',
                    'https://x.com/rents0ma',
                  ],
                  contactPoint: [
                    {
                      '@type': 'ContactPoint',
                      telephone: '+212-631‑724613',
                      contactType: 'customer service',
                      areaServed: 'MA',
                      availableLanguage: ['English', 'French', 'Arabic'],
                    },
                  ],
                }),
              }}
            />

            {/* 3) WebSite + Sitelinks SearchBox JSON-LD */}
            <Script
              type="application/ld+json"
              id="homepage-website-ld"
              dangerouslySetInnerHTML={{
                __html: JSON.stringify({
                  '@context': 'https://schema.org',
                  '@type': 'WebSite',
                  name: 'RENTS.ma',
                  url: 'https://rents.ma/fr',
                  potentialAction: {
                    '@type': 'SearchAction',
                    target: 'https://rents.ma/fr/search?query={search_term_string}',
                    'query-input': 'required name=search_term_string',
                  },
                }),
              }}
            />

            {/* 4) BreadcrumbList JSON-LD */}
            <Script
              type="application/ld+json"
              id="homepage-breadcrumb-ld"
              dangerouslySetInnerHTML={{
                __html: JSON.stringify({
                  '@context': 'https://schema.org',
                  '@type': 'BreadcrumbList',
                  itemListElement: [
                    {
                      '@type': 'ListItem',
                      position: 1,
                      name: 'Accueil',
                      item: 'https://rents.ma/fr',
                    },
                  ],
                }),
              }}
            />



            {/* 5) Hidden SEO & A11y */}
            <h1 style={visuallyHidden}>
              Le principal marché de location au Maroc
            </h1>
            <h2 style={visuallyHidden}>
              Le plus grand marché de location à travers toutes les catégories et toutes les villes
            </h2>
            <h3 style={visuallyHidden}>
              Locations de voitures · Locations de scooters · Locations de vélos · Locations de propriétés · Locations d’équipements · Et bien plus
            </h3>
            <h4 style={visuallyHidden}>
              Desservant Casablanca, Marrakech, Rabat, Agadir, Tanger, Fès, Dakhla, Essaouira et plus de 150 villes marocaines
            </h4>
            <p style={visuallyHidden}>{`
              Rents.ma est la plus grande et la plus complète place de marché de location au Maroc, reliant des milliers de propriétaires et de locataires dans toutes les régions, des rives animées de Casablanca aux dunes dorées de Merzouga. Notre plateforme innovante facilite l’accès à un vaste éventail de services de location : locations de voitures, locations de scooters, locations de vélos, locations de propriétés, locations d’équipements professionnels, sports nautiques, et bien plus encore, le tout avec une expérience sécurisée et transparente pour chaque utilisateur.

              Dans la catégorie voitures, vous trouverez des citadines économiques, des berlines familiales, des SUV robustes et des modèles de luxe, disponibles à l’heure, à la journée ou à la semaine. Les locations de scooters et motos offrent une liberté de déplacement dans les médinas de Marrakech et les ruelles de Fès, tandis que les locations de vélos et vélos électriques sont parfaites pour explorer la côte atlantique ou les montagnes de l’Atlas de manière écologique.

              Les locations de propriétés incluent appartements modernes, villas de charme, riads traditionnels et maisons de vacances. Que vous recherchiez une villa en bord de mer à Agadir, un riad authentique à Fès ou un appartement au cœur de Casablanca, chaque annonce est accompagnée de photos haute résolution, de descriptions détaillées et de profils de propriétaires vérifiés.

              Pour les professionnels et les bricoleurs, la rubrique équipements couvre outils électriques, outils mécaniques, nettoyeurs haute pression, générateurs, échafaudages et plus encore, disponibles chez des fournisseurs certifiés. Les sports nautiques et locations de bateaux comprennent planches de surf, jet-skis, kayaks, paddleboards et catamarans, idéaux pour les lagons de Dakhla ou les plages d’Essaouira.

              La section multimédia et électronique propose la location d’appareils photo reflex, de drones, de caméras 4K, de projecteurs, de sonos portables et d’ordinateurs portables, répondant aux besoins des créateurs de contenu, des entreprises et des particuliers. Pour vos événements, louez tentes, chaises, tables, éclairage et systèmes audio pour mariages, conférences et festivals.

              Les locations d’équipements sportifs couvrent clubs de golf, raquettes de tennis, ballons de football, équipements de fitness et plus encore, permettant de pratiquer vos activités favorites sans investissement lourd. Avec une couverture dans plus de 150 villes et communes — Casablanca, Marrakech, Rabat, Tanger, Agadir, Fès, Dakhla, Laayoune, Ouarzazate, Chefchaouen, Meknès, Taroudant, Tétouan, et bien d’autres — Rents.ma met à votre portée tout ce dont vous avez besoin à proximité de chez vous.

              Notre engagement : la transparence et la confiance. Chaque fournisseur est vérifié, chaque annonce est assortie d’un calendrier de disponibilité en temps réel, et des options d’assurance couvrant vol, dommages et responsabilité civile sont proposées. La plateforme prend en charge plusieurs moyens de paiement sécurisés et offre une assistance multilingue en français, anglais et arabe, 24h/24 et 7j/7.

              En quelques clics, comparez les offres, réservez instantanément et recevez une confirmation par e-mail et SMS. À la fin de votre location, partagez votre avis : vos retours aident la communauté à faire des choix éclairés.

              Rejoignez dès aujourd’hui la révolution de la location au Maroc avec Rents.ma — votre prochaine aventure, projet ou escapade n’attend plus que vous.
                    `}
            </p>



        <HomeView homeData={homeData} />
      </MainLayout>
    );


  } catch (error) {


    return <HomeView homeData={null} />;
  }




}
