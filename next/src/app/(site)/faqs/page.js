import Script from 'next/script';
import FaqsView from 'src/sections/faqs/faqs-view';

// ----------------------------------------------------------------------

export async function generateMetadata() {
  return {
    title: 'FAQs - RENTS.ma | Your Trusted Rental Marketplace in Morocco',
    description:
      'Find answers to frequently asked questions about car rentals, property rentals, scooter rentals, airport transfers, and more with RENTS.ma, Morocco’s trusted rental platform.',
    keywords:
      'car rentals Morocco, property rental Morocco, scooter rental Marrakech, airport transfers Morocco, RENTS.ma FAQs, rental help Morocco, Morocco rental platform, rental support Morocco, rental questions Morocco, trusted rental marketplace',
    openGraph: {
      type: 'website',
      locale: 'en_US',
      url: 'https://rents.ma/faqs',
      title: 'FAQs - Rents.ma | Help Center for Rentals in Morocco',
      description:
        'Explore Rents.ma FAQs to find answers to your questions about renting cars, properties, and equipment in Morocco.',
      images: [
        {
          url: '/android-chrome-512x512.png',
          width: 1200,
          height: 630,
          alt: 'FAQs - Rents.ma | Help Center for Rentals in Morocco',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: 'FAQs - Rents.ma | Help Center for Rentals in Morocco',
      description:
        'Get answers to common questions about Rents.ma rentals, listings, and more.',
      image: '/android-chrome-512x512.png',
    },
  };
}

export default async function FaqsPage() {
  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const faqDatasEndpoint = `${API_URL}/faqs`;

  try {
    // ✅ Use Next.js fetch with ISR
    const response = await fetch(faqDatasEndpoint, {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      next: { revalidate: 2592000 }, // Revalidate every 1 hour
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch FAQ data: ${response.statusText}`);
    }

    const faqData = await response.json();

    // Flatten Q&A for structured data
    const faqs = faqData?.faqs || [];

    const faqSchema = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.attributes.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.attributes.answer,
        },
      })),
    };

    return (
      <>
        {/* JSON-LD Structured Data for SEO */}
        <Script
          id="faq-schema"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />

        <FaqsView faqData={faqData} />
      </>
    );
  } catch (error) {
    console.error('Error fetching faq:', error);
    return <FaqsView faqData={null} />;
  }
}
