import Script from 'next/script';
import TermconditionView from 'src/sections/termcondition/termcondition-view';

// ----------------------------------------------------------------------

export async function generateMetadata() {
  return {
    title: 'Terms of Service - Rents.ma | Rental Platform Policies',
    description:
      'Read the terms of service for using Rents.ma. Learn about our policies, rules, and guidelines for a seamless experience.',
    keywords:
      'Terms of service, Rents.ma terms, Rental platform rules, Service policies, Rents.ma guidelines',
    openGraph: {
      type: 'website',
      locale: 'en_US',
      url: 'https://rents.ma/terms-of-service',
      title: 'Terms of Service - Rents.ma | Rental Platform Policies',
      description:
        'Understand the terms and policies that govern the use of Rents.ma, Morocco’s leading rental marketplace.',
      images: [
        {
          url: '/android-chrome-512x512.png',
          width: 1200,
          height: 630,
          alt: 'Terms of Service - Rents.ma',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: 'Terms of Service - Rents.ma | Rental Platform Policies',
      description:
        'Learn about the rules and guidelines for using Rents.ma. Explore our terms of service for a seamless experience.',
      image: '/android-chrome-512x512.png',
    },
  };
}

// ----------------------------------------------------------------------

export default async function TermconditionPage() {
  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const termconditionsEndpoint = `${API_URL}/termconditions`;

  try {
    // ✅ Use ISR with 1h revalidation
    const response = await fetch(termconditionsEndpoint, {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      next: { revalidate: 2592000 }, // ISR: rebuild every 1 hour
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch terms of service: ${response.statusText}`);
    }

    const termData = await response.json();

    return (
      <>
        {/* Optional Structured Data for SEO */}
        <Script
          type="application/ld+json"
          id="terms-of-service-structured-data"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'WebPage',
              name: 'Terms of Service - Rents.ma',
              url: 'https://rents.ma/terms-of-service',
              description:
                'Read the terms of service for using Rents.ma. Learn about our policies, rules, and guidelines for a seamless experience.',
            }),
          }}
        />

        <TermconditionView termData={termData} />
      </>
    );
  } catch (error) {
    console.error('Error fetching terms of service:', error);
    return <TermconditionView termData={null} />;
  }
}
