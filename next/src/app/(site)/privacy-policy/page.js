import MainLayout from 'src/layouts/main';

import Script from 'next/script';
import PrivacyView from 'src/sections/privacy/privacy-view';

// ----------------------------------------------------------------------

export async function generateMetadata() {
  return {
    title: 'Privacy Policy - Rents.ma | Your Data, Our Responsibility',
    description:
      'Learn how Rents.ma handles your data with transparency and care. Read our privacy policy to understand your rights and our practices.',
    keywords:
      'Privacy policy, Rents.ma privacy, Data handling, User privacy, Rental platform privacy policy',
    openGraph: {
      type: 'website',
      locale: 'en_US',
      url: 'https://rents.ma/privacy-policy',
      title: 'Privacy Policy - Rents.ma | Your Data, Our Responsibility',
      description:
        'Understand how Rents.ma protects your data and your rights. Transparency and care are at the heart of our practices.',
      images: [
        {
          url: '/android-chrome-512x512.png',
          width: 1200,
          height: 630,
          alt: 'Privacy Policy - Rents.ma',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: 'Privacy Policy - Rents.ma | Your Data, Our Responsibility',
      description:
        'Discover how Rents.ma handles your personal information with care and transparency.',
      image: '/android-chrome-512x512.png',
    },
  };
}

// ----------------------------------------------------------------------

export default async function PrivacyPage() {

    return


    <MainLayout>
      <PrivacyView termData={null} />;

    </MainLayout>

}
