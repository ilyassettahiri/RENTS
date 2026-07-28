import MainLayout from 'src/layouts/main';
import Script from 'next/script';
import FaqsView from 'src/sections/faqs/faqs-view';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://rents.ma';
const DEFAULT_IMAGE = `${SITE_URL}/android-chrome-512x512.png`;

// --- Server-Side Metadata Generation ---
export async function generateMetadata() {
  const title = 'FAQs - RENTS.ma | Frequently Asked Questions & Support';
  const description =
    'Find answers to frequently asked questions about renting cars, scooters, properties, surf gear, and airport transfers across Morocco with RENTS.ma.';

  return {
    title,
    description,
    keywords:
      'car rentals Morocco, property rental Morocco, scooter rental Marrakech, scooter rental Agadir, airport transfers Morocco, RENTS.ma FAQs, rental help Morocco, Morocco rental platform, rental support Morocco',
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
      url: `${SITE_URL}/faqs`,
      siteName: 'RENTS.ma',
      title,
      description:
        'Explore RENTS.ma FAQs to find answers to your questions about renting vehicles, properties, and equipment in Morocco.',
      images: [
        {
          url: DEFAULT_IMAGE,
          width: 1200,
          height: 630,
          alt: 'FAQs - RENTS.ma | Help Center & Support',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description:
        'Get quick answers to common questions about RENTS.ma rentals, listings, policies, and support in Morocco.',
      images: [DEFAULT_IMAGE],
    },
    alternates: {
      canonical: `${SITE_URL}/faqs`,
      languages: {
        en: `${SITE_URL}/en/faqs`,
        fr: `${SITE_URL}/fr/faqs`,
        'x-default': `${SITE_URL}/faqs`,
      },
    },
  };
}

// --- Dynamic Data Fetching Function ---
async function getFaqsData() {
  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const faqDatasEndpoint = `${API_URL}/faqs`;

  try {
    const response = await fetch(faqDatasEndpoint, {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      next: { revalidate: 86400 }, // Daily ISR revalidation
    });

    if (!response.ok) {
      return null;
    }

    return response.json();
  } catch (error) {
    console.error('Error fetching FAQ data:', error);
    return null;
  }
}

// --- Page Component ---
export default async function FaqsPage() {
  const faqData = await getFaqsData();

  // Extract FAQ list safely across potential response wrappers
  const rawFaqs = faqData?.faqs || faqData?.data || [];
  const validFaqs = Array.isArray(rawFaqs) ? rawFaqs : [];

  // Build schema items dynamically when FAQ items exist
  const faqItems = validFaqs
    .map((faq) => {
      const question = faq?.attributes?.question || faq?.question;
      const answer = faq?.attributes?.answer || faq?.answer;
      if (!question || !answer) return null;
      return {
        '@type': 'Question',
        'name': question,
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': answer,
        },
      };
    })
    .filter(Boolean);

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    '@id': `${SITE_URL}/faqs/#faqpage`,
    'mainEntity': faqItems,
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
        'name': 'FAQs',
        'item': `${SITE_URL}/faqs`,
      },
    ],
  };

  return (
    <MainLayout>
      {/* Structured Data Scripts */}
      {faqItems.length > 0 && (
        <Script
          type="application/ld+json"
          id="faq-schema-ld"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
      )}
      <Script
        type="application/ld+json"
        id="faq-breadcrumb-ld"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      {/* Visually hidden semantic heading for search crawlers */}
      <h1 style={{ display: 'none' }}>
        Frequently Asked Questions - RENTS.ma Rental Marketplace Morocco
      </h1>

      <FaqsView faqData={faqData} />
    </MainLayout>
  );
}
