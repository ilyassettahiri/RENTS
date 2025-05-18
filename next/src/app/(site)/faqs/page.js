
import axios from 'axios';
import Script from 'next/script';


import FaqsView from 'src/sections/faqs/faqs-view';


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
      description: 'Explore Rents.ma FAQs to find answers to your questions about renting cars, properties, and equipment in Morocco.',
      images: [
        {
          url: '/favicon/android-chrome-512x512.png', // Replace with an FAQ-specific or generic image
          width: 1200,
          height: 630,
          alt: 'FAQs - Rents.ma | Help Center for Rentals in Morocco',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: 'FAQs - Rents.ma | Help Center for Rentals in Morocco',
      description: 'Get answers to common questions about Rents.ma rentals, listings, and more.',
      image: '/favicon/android-chrome-512x512.png', // Replace with an FAQ-specific or generic image
    },

  };
}

export default async function FaqsPage() {




  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const faqDatasEndpoint = `${API_URL}/faqs`;

  try {
    // Fetch data server-side with Axios
    const response = await axios.get(faqDatasEndpoint, {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
    });

    // Extract and pass data to PrivacyView
    const faqData = response.data;


    // Flatten all Q&A into schema format
    const faqs = faqData?.faqs || [];

    const faqSchema = {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": faqs.map((faq) => ({
        "@type": "Question",
        "name": faq.attributes.question,
        "acceptedAnswer": {
          "@type": "Answer",
          "text": faq.attributes.answer,
        }
      }))
    };

    return (
      <>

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
