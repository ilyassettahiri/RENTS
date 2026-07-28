import MainLayout from 'src/layouts/main';
import Script from 'next/script';
import AboutView from 'src/sections/about/about-view';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://rents.ma';
const DEFAULT_IMAGE = `${SITE_URL}/android-chrome-512x512.png`;

// --- Server-Side Metadata Generation ---
export async function generateMetadata() {
  const title = 'About Us - RENTS.ma | Discover Morocco’s Premier Rental Marketplace';
  const description =
    'Learn more about RENTS.ma, Morocco’s premier rental platform connecting users with trusted rental services for cars, scooters, properties, bikes, and equipment.';

  return {
    title,
    description,
    keywords:
      'About Rents.ma, Morocco rental platform, Car rentals Morocco, Scooter rentals Agadir, Property rentals Morocco, Equipment rentals Morocco',
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
    openGraph: {
      type: 'website',
      locale: 'en_US',
      url: `${SITE_URL}/about`,
      siteName: 'RENTS.ma',
      title,
      description:
        'Discover the story behind RENTS.ma, the leading marketplace for rentals in Morocco.',
      images: [
        {
          url: DEFAULT_IMAGE,
          width: 1200,
          height: 630,
          alt: 'About Us - RENTS.ma',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description:
        'Learn more about RENTS.ma, Morocco’s trusted platform for connecting users with rental services.',
      images: [DEFAULT_IMAGE],
    },
    alternates: {
      canonical: `${SITE_URL}/about`,
      languages: {
        en: `${SITE_URL}/en/about`,
        fr: `${SITE_URL}/fr/about`,
        'x-default': `${SITE_URL}/about`,
      },
    },
  };
}

// --- Dynamic Data Fetching Function ---
async function getAboutData() {
  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const aboutsEndpoint = `${API_URL}/abouts`;

  try {
    const response = await fetch(aboutsEndpoint, {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      next: { revalidate: 86400 }, // Regenerate daily
    });

    if (!response.ok) {
      return null;
    }

    return response.json();
  } catch (error) {
    console.error('Error fetching About page data:', error);
    return null;
  }
}

// --- Page Component ---
export default async function AboutPage() {
  const aboutData = await getAboutData();

  const aboutPageSchema = {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    '@id': `${SITE_URL}/about/#webpage`,
    'name': 'About Us - RENTS.ma',
    'url': `${SITE_URL}/about`,
    'description':
      'Learn about RENTS.ma, Morocco’s premier marketplace connecting users with verified rental services across major Moroccan cities.',
    'mainEntity': {
      '@type': 'Organization',
      'name': 'RENTS.ma',
      'url': SITE_URL,
      'logo': DEFAULT_IMAGE,
    },
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    'itemListElement': [
      {
        '@type': 'ListItem',
        'position': 1,
        'name': 'Home',
        'item': `${SITE_URL}/`,
      },
      {
        '@type': 'ListItem',
        'position': 2,
        'name': 'About Us',
        'item': `${SITE_URL}/about`,
      },
    ],
  };

  return (
    <MainLayout>
      {/* JSON-LD Schemas */}
      <Script
        type="application/ld+json"
        id="about-webpage-ld"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(aboutPageSchema) }}
      />
      <Script
        type="application/ld+json"
        id="about-breadcrumb-ld"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      {/* Visually hidden semantic heading for search crawlers */}
      <h1 style={{ display: 'none' }}>
        About RENTS.ma - Morocco’s Premier Rental Marketplace
      </h1>

      <AboutView aboutData={aboutData} />
    </MainLayout>
  );
}
