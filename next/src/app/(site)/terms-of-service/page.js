import MainLayout from 'src/layouts/main';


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


    return <MainLayout>


            <TermconditionView termData={null} />;

         </MainLayout>

}
