import BlogView from 'src/sections/blog/blog-view';
import Script from 'next/script';

// ----------------------------------------------------------------------

export async function generateMetadata() {
  return {
    title: 'Blog - Rents.ma | Discover Tips and Insights on Rentals in Morocco',
    description:
      'Explore the Rents.ma blog for the latest updates, tips, and insights on renting cars, properties, and more in Morocco.',
    keywords:
      'Rental blog, Rents.ma tips, Morocco rental insights, Rental guides, Rents.ma blog',
    openGraph: {
      type: 'website',
      locale: 'en_US',
      url: 'https://rents.ma/blog',
      title: 'Blog - Rents.ma | Discover Tips and Insights on Rentals in Morocco',
      description:
        'Stay informed with the Rents.ma blog. Discover helpful guides, rental tips, and the latest updates on Morocco’s rental market.',
      images: [
        {
          url: '/android-chrome-512x512.png',
          width: 1200,
          height: 630,
          alt: 'Blog - Rents.ma',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: 'Blog - Rents.ma | Discover Tips and Insights on Rentals in Morocco',
      description:
        'Explore helpful guides and insights on renting in Morocco with the Rents.ma blog.',
      image: '/android-chrome-512x512.png',
    },
  };
}

export default async function BlogPage() {
  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const blogsEndpoint = `${API_URL}/blogs`;

  try {
    const response = await fetch(blogsEndpoint, {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      next: { revalidate: 600 }, // ✅ ISR: revalidate every 10 minutes
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch blog data: ${response.statusText}`);
    }

    const blogData = await response.json();

    return (
      <>
        {/* Page-Specific Structured Data */}
        <Script
          type="application/ld+json"
          id="blog-page-structured-data"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'Blog',
              name: 'RENTS.ma Blog',
              url: 'https://rents.ma/blog',
              description:
                'Discover insights, tips, and the latest updates on renting cars, properties, and more in Morocco with the Rents.ma blog.',
              blogPost: {
                '@type': 'BlogPosting',
                headline: 'Discover the Best Rental Tips in Morocco',
                alternativeHeadline: 'Tips and Insights on Morocco Rentals',
                author: {
                  '@type': 'Organization',
                  name: 'RENTS.ma',
                },
                publisher: {
                  '@type': 'Organization',
                  name: 'RENTS.ma',
                  logo: {
                    '@type': 'ImageObject',
                    url: 'https://rents.ma/android-chrome-192x192.png',
                  },
                },
                mainEntityOfPage: {
                  '@type': 'WebPage',
                  '@id': 'https://rents.ma/blog',
                },
              },
            }),
          }}
        />

        {/* Render Blog Content */}
        <BlogView blogData={blogData} />
      </>
    );
  } catch (error) {
    console.error('Error fetching blog data:', error);
    return <BlogView blogData={null} />;
  }
}
