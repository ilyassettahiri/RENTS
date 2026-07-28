import MainLayout from 'src/layouts/main';
import Script from 'next/script';
import ContactView from 'src/sections/contact/contact-view';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://rents.ma';
const DEFAULT_IMAGE = `${SITE_URL}/android-chrome-512x512.png`;

// --- Server-Side Metadata Generation ---
export async function generateMetadata() {
  const title = 'Contact Us - RENTS.ma | Customer Support & Inquiries';
  const description =
    'Have questions or need assistance? Contact RENTS.ma today for inquiries about car rentals, scooter rentals, property listings, or support across Morocco.';

  return {
    title,
    description,
    keywords:
      'Contact Rents.ma, Customer support Morocco, Rental inquiries, Get in touch with Rents.ma, Scooter rental support, Help and support',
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
      url: `${SITE_URL}/contact-us`,
      siteName: 'RENTS.ma',
      title,
      description:
        'Reach out to RENTS.ma for any rental-related questions, listing assistance, or support inquiries in Morocco.',
      images: [
        {
          url: DEFAULT_IMAGE,
          width: 1200,
          height: 630,
          alt: 'Contact Us - RENTS.ma Customer Support',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description:
        'Connect with RENTS.ma for any inquiries or support. We are here to help!',
      images: [DEFAULT_IMAGE],
    },
    alternates: {
      canonical: `${SITE_URL}/contact-us`,
      languages: {
        en: `${SITE_URL}/en/contact-us`,
        fr: `${SITE_URL}/fr/contact-us`,
        'x-default': `${SITE_URL}/contact-us`,
      },
    },
  };
}

// --- Page Component ---
export default function ContactPage() {
  const contactPageSchema = {
    '@context': 'https://schema.org',
    '@type': 'ContactPage',
    '@id': `${SITE_URL}/contact-us/#webpage`,
    'name': 'Contact Us - RENTS.ma',
    'url': `${SITE_URL}/contact-us`,
    'description':
      'Have questions or need assistance? Contact RENTS.ma for inquiries about rentals, listings, or customer support in Morocco.',
    'mainEntity': {
      '@type': 'Organization',
      'name': 'RENTS.ma',
      'url': SITE_URL,
      'contactPoint': {
        '@type': 'ContactPoint',
        'contactType': 'Customer Service',
        'areaServed': 'MA',
        'availableLanguage': ['English', 'French', 'Arabic'],
      },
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
        'name': 'Contact Us',
        'item': `${SITE_URL}/contact-us`,
      },
    ],
  };

  return (
    <MainLayout>
      {/* Structured Data Scripts */}
      <Script
        type="application/ld+json"
        id="contact-page-schema-ld"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(contactPageSchema) }}
      />
      <Script
        type="application/ld+json"
        id="contact-breadcrumb-ld"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      {/* Visually hidden semantic heading for search crawlers */}
      <h1 style={{ display: 'none' }}>
        Contact RENTS.ma - Morocco Rental Support & Inquiries
      </h1>

      <ContactView />
    </MainLayout>
  );
}
