import AboutView from 'src/sections/about/about-view';

// ----------------------------------------------------------------------

export async function generateMetadata() {
  return {
    title: 'About Us - Rents.ma | Discover Morocco’s Leading Rental Marketplace',
    description:
      'Learn more about Rents.ma, Morocco’s premier rental platform connecting users with trusted rental services for cars, properties, bikes, and equipment.',
    keywords:
      'About Rents.ma, Morocco rental platform, Car rentals Morocco, Property rentals Morocco, Equipment rentals Morocco',
    openGraph: {
      type: 'website',
      locale: 'en_US',
      url: 'https://rents.ma/about',
      title: 'About Us - Rents.ma | Discover Morocco’s Leading Rental Marketplace',
      description:
        'Discover the story behind Rents.ma, the leading marketplace for rentals in Morocco.',
      images: [
        {
          url: '/android-chrome-512x512.png',
          width: 1200,
          height: 630,
          alt: 'About Us - Rents.ma',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: 'About Us - Rents.ma | Discover Morocco’s Leading Rental Marketplace',
      description:
        'Learn more about Rents.ma, Morocco’s trusted platform for connecting users with rental services.',
      image: '/android-chrome-512x512.png',
    },
  };
}

export default async function AboutPage() {
  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const aboutsEndpoint = `${API_URL}/abouts`;

  try {
    const response = await fetch(aboutsEndpoint, {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      next: { revalidate: 2592000 }, // ✅ Regenerate every 1 hour
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch About data: ${response.statusText}`);
    }

    const aboutData = await response.json();

    return <AboutView aboutData={aboutData} />;
  } catch (error) {
    console.error('Error fetching About page data:', error);
    return <AboutView aboutData={null} />;
  }
}
