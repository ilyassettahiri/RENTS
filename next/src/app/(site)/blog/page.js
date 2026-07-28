import MainLayout from 'src/layouts/main';
import Script from 'next/script';
import BlogView from 'src/sections/blog/blog-view';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://rents.ma';
const DEFAULT_IMAGE = `${SITE_URL}/android-chrome-512x512.png`;

// --- Server-Side Metadata Generation ---
export async function generateMetadata() {
  const title = 'Blog & Travel Guides - RENTS.ma | Morocco Rental Insights';
  const description =
    'Explore the RENTS.ma blog for the latest guides, tips, and insights on renting cars, scooters, surf gear, and properties across Morocco.';

  return {
    title,
    description,
    keywords:
      'Rental blog Morocco, RENTS.ma tips, Morocco rental guides, Car rental tips Morocco, Scooter rental Agadir blog, RENTS.ma blog',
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
      url: `${SITE_URL}/blog`,
      siteName: 'RENTS.ma',
      title,
      description:
        'Stay informed with the RENTS.ma blog. Discover helpful guides, rental tips, and the latest updates on Morocco’s rental market.',
      images: [
        {
          url: DEFAULT_IMAGE,
          width: 1200,
          height: 630,
          alt: 'RENTS.ma Blog - Morocco Rental Guides & Insights',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description:
        'Explore helpful guides and insights on renting in Morocco with the RENTS.ma blog.',
      images: [DEFAULT_IMAGE],
    },
    alternates: {
      canonical: `${SITE_URL}/blog`,
      languages: {
        en: `${SITE_URL}/en/blog`,
        fr: `${SITE_URL}/fr/blog`,
        'x-default': `${SITE_URL}/blog`,
      },
    },
  };
}

// --- Dynamic Data Fetching Function ---
async function getBlogsData() {
  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const blogsEndpoint = `${API_URL}/blogs`;

  try {
    const response = await fetch(blogsEndpoint, {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      next: { revalidate: 600 }, // ISR: revalidate every 10 minutes
    });

    if (!response.ok) {
      return null;
    }

    return response.json();
  } catch (error) {
    console.error('Error fetching blog data:', error);
    return null;
  }
}

// --- Page Component ---
export default async function BlogPage() {
  const blogData = await getBlogsData();

  const blogSchema = {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    '@id': `${SITE_URL}/blog/#blog`,
    'name': 'RENTS.ma Blog',
    'url': `${SITE_URL}/blog`,
    'description':
      'Insights, travel guides, and expert advice on renting cars, scooters, properties, and equipment across Morocco.',
    'publisher': {
      '@type': 'Organization',
      'name': 'RENTS.ma',
      'url': SITE_URL,
      'logo': DEFAULT_IMAGE,
    },
  };

  const webpageSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${SITE_URL}/blog/#webpage`,
    'name': 'Blog & Travel Guides - RENTS.ma',
    'url': `${SITE_URL}/blog`,
    'description':
      'Explore articles, travel tips, and rental advice for navigating Morocco on RENTS.ma.',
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
        'name': 'Blog',
        'item': `${SITE_URL}/blog`,
      },
    ],
  };

  return (
    <MainLayout>
      {/* Structured Data Scripts */}
      <Script
        type="application/ld+json"
        id="blog-schema-ld"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(blogSchema) }}
      />
      <Script
        type="application/ld+json"
        id="blog-webpage-ld"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webpageSchema) }}
      />
      <Script
        type="application/ld+json"
        id="blog-breadcrumb-ld"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      {/* Visually hidden semantic heading for search crawlers */}
      <h1 style={{ display: 'none' }}>
        RENTS.ma Blog - Morocco Rental Guides, Travel Tips & Insights
      </h1>

      <BlogView blogData={blogData} />
    </MainLayout>
  );
}
