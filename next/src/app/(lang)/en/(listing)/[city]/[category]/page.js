import MainLayout from 'src/layouts/main';



import axios from 'axios';

import { cookies } from 'next/headers';

import Typography from '@mui/material/Typography';

import HomeViewCategory from 'src/sections/home/home-view-category';
import PropTypes from 'prop-types';
import Script from 'next/script';


const visuallyHidden = {
  position: 'absolute',
  width: '1px',
  height: '1px',
  padding: 0,
  margin: '-1px',
  overflow: 'hidden',
  clip: 'rect(0, 0, 0, 0)',
  whiteSpace: 'nowrap',
  border: 0,
};


const seoCategoryMap = {
  villa:           'Villa',
  car:             'Car',
  apartment:       'Apartment',
  motorcycle:      'Motorcycle',
  surf:            'Surf',
  transportation:  'Transportation',
  bicycle:         'Bicycle',
  boat:            'Boat',
  'airport-taxi':  'Airport taxi',
  riad:            'Riad',
  scooter:         'Scooter',
  diving:          'Diving',
  truck:           'Truck',
  caravan:         'Caravan',
  clothing:        'Clothing',
  engin:           'Engin',
  drone:           'Drone',
  office:          'Office',
  'electrical-tool':'Electrical tool',
  football:        'Football',
  tennis:          'Tennis',
  furniture:       'Furniture',
  gaming:          'Gaming',
  golf:            'Golf',
  'home-appliance':'Home appliance',
  jewelry:         'Jewelry',
  ladder:          'Ladder',
  lighting:        'Lighting',
  book:            'Book',
  shop:            'Shop',
  house:           'House',
  'mechanical-tool':'Mechanical tool',
  boxing:          'Boxing',
  camera:          'Camera',
  tent:            'Tent',
  land:            'Land',
  audio:           'Audio',
  tablet:          'Tablet',
  laptop:          'Laptop',
  'sound-system':  'Sound system',
  router:          'Router',
  charger:         'Charger',
  gym:             'Gym',
  'musical-instrument':'Musical instrument',
  'power-tool':    'Power tool',
  'pressure-washer':'Pressure washer',
  printer:         'Printer',
  hunting:         'Hunting',
  billiard:        'Billiard',
};




const pluralCategoryMap = {
  car:               'cars',
  villa:             'villas',
  apartment:         'apartments',
  house:             'houses',
  office:            'offices',
  motorcycle:        'motorcycles',
  surf:              'surf',
  transportation:    'transportation',
  bicycle:           'bicycles',
  boat:              'boats',
  'airport-taxi':    'airport-taxis',
  riad:              'riads',
  scooter:           'scooters',
  diving:            'diving',
  truck:             'trucks',
  caravan:           'caravans',
  clothing:          'clothes',
  engin:             'engins',
  drone:             'drones',
  'electrical-tool': 'electrical-tools',
  football:          'football',
  tennis:            'tennis',
  furniture:         'furniture',
  gaming:            'gaming',
  golf:              'golf',
  'home-appliance':  'home-appliances',
  jewelry:           'jewelry',
  ladder:            'ladders',
  lighting:          'lighting',
  book:              'books',
  shop:              'shops',
  'mechanical-tool': 'mechanical-tools',
  boxing:            'boxing',
  camera:            'cameras',
  tent:              'tents',
  land:              'lands',
  audio:             'audio',
  tablet:            'tablets',
  laptop:            'laptops',
  'sound-system':    'sound-systems',
  router:            'routers',
  charger:           'chargers',
  gym:               'gym',
  'musical-instrument': 'musical',
  'power-tool':      'power-tools',
  'pressure-washer': 'pressure-washers',
  printer:           'printers',
  hunting:           'hunting',
  billiard:          'billiard',
};



function generateItemListStructuredData(listingData, city) {
  // Assuming you have a base URL for images (update if needed)
  const imageBaseUrl = process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL || '';

  const itemList = listingData.data.map((listing, index) => {
    const {
      title,
      category,
      url,
      picture,
      price,
      description,
      currency,
    } = listing.attributes;

    return {
      "@type": "ListItem",
      "position": index + 1,
      "item": {
        "@type": "Product",
        "name": title,
        "description": description,
        "image": picture ? imageBaseUrl + picture : null,
        "offers": {
          "@type": "Offer",
          "priceCurrency": "MAD",
          "price": price,
          "availability": "https://schema.org/InStock",
          "url": `https://rents.ma/en/${city}/${category}/${category}-for-rent/${url}`
        },
        "url": `https://rents.ma/en/${city}/${category}/${category}-for-rent/${url}`
      }
    };
  });

  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "itemListElement": itemList
  };
}




export async function generateMetadata({ params }) {
  const { city } = params;

  const raw = params.category;

  const singular = raw.replace(/-rentals$/, '');

  const category = pluralCategoryMap[singular];

  const seoCategory = seoCategoryMap[singular];


  const displayCity = city === 'morocco' ? 'morocco' : city;



  const categoryImage = `${process.env.NEXT_PUBLIC_STATIC_IMAGE_BASE_URL}/categoriescover/${category}.jpg`;

  return {
    title: `${seoCategory} rentals in ${displayCity} from $10/day | Rents.ma`,
    description: `Discover top ${seoCategory} rentals options in ${displayCity}. From quality listings to trusted providers, find the best rentals available in ${displayCity}.`,
    keywords: `${seoCategory} rentals ${displayCity}, ${displayCity} ${category} for rent, Best ${seoCategory} rentals ${displayCity}, Trusted ${seoCategory} rentals in ${displayCity}`,
    openGraph: {
      type: 'website',
      locale: 'en_US',
      url: `https://rents.ma/en/${city}/${singular}-rentals`,
      title: `${seoCategory} rentals in ${displayCity} from $8/day | Rents.ma`,
      description: `Explore trusted ${seoCategory} rentals options in ${displayCity} on Rents.ma. Find the best listings from trusted providers.`,
      images: [
        {
          url: categoryImage, // Replace with a category-specific or generic image
          width: 1200,
          height: 630,
          alt: `${seoCategory} rentals ${displayCity}`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${seoCategory} rentals in ${displayCity} from $8/day | Rents.ma`,
      description: `Discover top ${seoCategory} rentals options in ${displayCity} on Rents.ma. From quality listings to trusted providers, find the best rentals available in ${displayCity}.`,
      image: categoryImage, // Replace with a category-specific or generic image
    },
    alternates: {
      canonical: `https://rents.ma/en/${city}/${singular}-rentals`,
      languages: {
        en: `https://rents.ma/en/${city}/${singular}-rentals`,
        ar: `https://rents.ma/ar/${city}/${singular}-rentals`,
        fr: `https://rents.ma/fr/${city}/${singular}-rentals`,
      },
    },
  };
}


















export default async function HomeCategoryPage({ params }) {



  const { city } = params;
  const raw = params.category;
  const singular = raw.replace(/-rentals$/, '');

  const category = pluralCategoryMap[singular];

  const seoCategory = seoCategoryMap[singular];

  const displayCity = city === 'morocco' ? 'morocco' : city;

  const seoTitle= `${seoCategory} rentals in ${displayCity}`;

  const seoDescription = `Explore top ${seoCategory} rentals in ${displayCity} on Rents.ma. From quality listings to trusted providers, find the best ${seoCategory} rentals available.`;

  const seoH3 = `Affordable ${seoCategory} rental deals near you in ${displayCity}`;

  const seoPagedetail = `
    Finding and securing ${seoCategory} rentals in ${displayCity} has never been easier thanks to Rents.ma, the premier online marketplace dedicated to connecting renters with trusted providers across Morocco’s most vibrant cities.
    Whether you’re a local resident planning a weekend escape or an international visitor seeking reliable transportation, accommodation, or specialized equipment, our platform offers an intuitive, end-to-end rental experience tailored to your needs.
    Start by visiting the Rents.ma homepage, where you can enter ${displayCity} in the search bar and select the ${seoCategory} category to filter hundreds of listings.
    Our dynamic filter panel allows you to refine your search by price range, availability dates, provider rating, customer reviews, amenities, fuel type, seating capacity, property size, and other key attributes relevant to ${seoCategory}.
    High-resolution photos and detailed descriptions accompany each listing, showcasing every aspect of the vehicle, property, or equipment—from engine specifications and passenger capacity to bedroom layouts, Wi-Fi access, air conditioning, cleaning services, pet policies, and more.
    Once you find a listing that matches your criteria, click through to the listing detail page to view real-time availability calendars, transparent pricing breakdowns, and provider policies on deposits, cancellations, and damage coverage.
    Our secure booking engine guides you step by step: select your rental duration, choose optional add-ons like comprehensive insurance packages, GPS navigation, extra driver privileges, baby seats, daily housekeeping, or equipment accessories, and then provide your verification details, including a valid driver’s license, government-issued ID, or credit card authorization.
    Rents.ma supports multiple payment methods—major credit cards, bank transfers, digital wallets, and cash on delivery in select locations—so you can choose the option that best suits your preferences.
    After completing payment, you receive an instant confirmation email and SMS containing your booking reference, detailed pickup or check-in instructions, and direct contact information for the provider.
    On the day of your rental, simply present your confirmation code and required documentation at the designated pickup location or arrange delivery if offered.
    Before departing, inspect the ${seoCategory} alongside the provider, noting any pre-existing conditions on the inspection form to avoid disputes upon return.
    Enjoy your rental with confidence, knowing that Rents.ma’s 24/7 customer support is available for roadside assistance, emergency replacements, or general inquiries.
    As your rental period concludes, coordinate return logistics through our secure messaging system—drop off at the original pickup point, return to a designated parking lot, or schedule a convenient provider pickup.
    Return the ${seoCategory} clean, fueled, and in the agreed condition to ensure the prompt release of any security deposit, which is processed within 48 business hours of a satisfactory inspection.
    If you need to extend your rental, simply log in to your Rents.ma account, navigate to your active bookings, and submit an extension request; most providers respond within hours, and adjustments are handled seamlessly online.
    After each rental, both renters and providers are encouraged to leave feedback, creating a transparent review ecosystem that drives continuous improvement in service quality and accountability.
    For corporate clients and long-term rentals, Rents.ma offers customized packages with negotiated rates, flexible contract terms, dedicated account managers, and bundled insurance and maintenance plans.
    Simply submit a group or corporate inquiry, specifying your requirements—number of units, rental duration, special equipment needs—and receive competitive quotes from multiple providers within 24 hours.
    Our built-in messaging feature archives all communication and booking details for easy reference and compliance reporting.
    Rents.ma’s advanced search capabilities include eco-friendly filters—such as electric vehicles, hybrid models, and properties with solar power—catering to increasingly sustainable travel preferences.
    Seasonal promotions and loyalty rewards offer additional savings during off-peak periods and peak travel seasons, while our blog and resource center publish expert guides, driving regulations, rental insurance tips, cultural etiquette advice, and curated itineraries for exploring ${displayCity}.
    Whether you’re planning a scenic coastal drive, navigating the historic medina, organizing an off-road desert excursion, or arranging specialized equipment for a local event, Rents.ma provides a one-stop solution for all your ${seoCategory} rental needs.
    Our partnerships with licensed providers, background-checked operators, and audited equipment suppliers ensure that every listing meets rigorous quality and safety standards.
    For travelers who prefer a hands-free experience, optional chauffeur or caretaker services can be booked directly through the platform, complete with standardized insurance coverage and transparent pricing.
    API integrations and white-label solutions empower travel agencies, corporate travel desks, and third-party platforms to embed our listings and booking workflows, expanding provider reach and simplifying rental logistics for enterprise clients.
    Data-driven insights and predictive analytics monitor booking trends, pricing fluctuations, and seasonal demand, enabling Rents.ma to recommend optimal rental windows and forecast availability for future dates.
    Our mobile-optimized interface and upcoming dedicated app deliver real-time alerts for booking confirmations, payment receipts, return reminders, and promotional offers, keeping you informed on the go.
    In summary, Rents.ma offers a seamless, reliable, and comprehensive rental marketplace for ${seoCategory} in ${displayCity}, from initial search and secure booking to pickup, usage, and return.
    Experience unmatched convenience, transparent pricing, and dedicated customer support at every stage—join thousands of satisfied renters today and discover why Rents.ma is Morocco’s most trusted destination for all your rental adventures.
    `;


  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Home",
        "item": "https://rents.ma/en"
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": city,
        "item": `https://rents.ma/en/${city}`
      },
      {
        "@type": "ListItem",
        "position": 3,
        "name": category,
        "item": `https://rents.ma/en/${city}/${singular}-rentals`
      },

    ]
  };


  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/search/${city}/${category}?page=1`;

  const authToken = cookies().get('authToken')?.value;


  try {
    // Fetch job data server-side
    const response = await axios.get(listingEndpoint, {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        ...(authToken && { Authorization: `Bearer ${authToken}` }),
      },
    });

    const listingData = response.data;


    const itemListStructuredData = generateItemListStructuredData(listingData, city);


    const faqSchema = {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": [
        {
          "@type": "Question",
          "name": `How do I book ${seoCategory} rentals in ${displayCity}?`,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": `Search for available ${seoCategory} in ${displayCity}, pick your dates, select any add-ons (insurance, GPS, etc.), then complete payment. You’ll receive instant confirmation via email and SMS.`
          }
        },
        {
          "@type": "Question",
          "name": `What documents do I need to rent a ${seoCategory}?`,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": `You’ll need a valid driver’s license (for vehicles) or government-issued ID, plus a credit/debit card for the security deposit. Some providers may request proof of address or additional ID.`
          }
        },
        {
          "@type": "Question",
          "name": `Can I extend my ${seoCategory} rental in ${displayCity}?`,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": `Yes—log in to your Rents.ma account, go to your active bookings, and submit an extension request. Most providers respond within a few hours and adjust your reservation seamlessly.`
          }
        },
        {
          "@type": "Question",
          "name": `How far in advance can I book ${seoCategory} rentals in ${displayCity}?`,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": `You can book your ${seoCategory} up to 12 months in advance on Rents.ma. During peak season in ${displayCity}, we recommend booking at least two weeks ahead to secure the best options.`
          }
        },
        {
          "@type": "Question",
          "name": `What payment methods are accepted for ${seoCategory} rentals in ${displayCity}?`,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": `We accept all major credit/debit cards, bank transfers, digital wallets (e.g., PayPal, Apple Pay), and—where available—cash on delivery. You’ll see all available options at checkout.`
          }
        },
        {
          "@type": "Question",
          "name": `Is a security deposit required for ${seoCategory} rentals in ${displayCity}?`,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": `Yes. A refundable security deposit is held on your card or collected in cash at pickup. Once the ${seoCategory} is returned in good condition, the deposit is released within 48 business hours.`
          }
        },
        {
          "@type": "Question",
          "name": `What is the cancellation and refund policy for ${seoCategory} rentals in ${displayCity}?`,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": `Free cancellation is available up to 48 hours before your scheduled pickup. Cancellations within 48 hours incur a 20% fee. Refunds are processed to your original payment method within 5–7 business days.`
          }
        },
        {
          "@type": "Question",
          "name": `Can I pick up and drop off my ${seoCategory} at different locations in ${displayCity}?`,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": `One-way rentals are available for many providers—just select a different drop-off city in your search filters. A small one-way fee may apply, and availability varies by provider.`
          }
        },
        {
          "@type": "Question",
          "name": `Are there age restrictions for ${seoCategory} rentals in ${displayCity}?`,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": `Minimum age is 21 for most vehicle rentals; some providers require you to be at least 25. Equipment rentals may have different age rules—please check each listing’s requirements.`
          }
        },
        {
          "@type": "Question",
          "name": `Is insurance included with my ${seoCategory} rental in ${displayCity}?`,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": `Basic insurance coverage is included in all rentals. You can opt for full-coverage packages—covering collision, theft, and liability—during checkout for an additional fee.`
          }
        },
        {
          "@type": "Question",
          "name": `Can I add additional drivers to my ${seoCategory} rental in ${displayCity}?`,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": `Yes. After booking, navigate to “My Bookings” and select “Add Driver.” Each additional driver must meet the same age and license requirements; a small daily fee applies.`
          }
        },
        {
          "@type": "Question",
          "name": `What are the fuel and cleaning policies for ${seoCategory} rentals in ${displayCity}?`,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": `You must return vehicles with the same fuel level as at pickup. Cleaning fees apply if the ${seoCategory} is returned excessively dirty. Equipment should be returned in its original condition to avoid extra charges.`
          }
        },
        {
          "@type": "Question",
          "name": `What happens if my ${seoCategory} breaks down during my rental in ${displayCity}?`,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": `All providers offer 24/7 roadside assistance or replacement. Use the emergency contact number provided in your confirmation SMS or in your account dashboard.`
          }
        },
        {
          "@type": "Question",
          "name": `Do providers in ${displayCity} offer delivery and pickup for ${seoCategory}?`,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": `Many providers offer delivery to your hotel or home with a small fee; some even include it for free. Select “Delivery & Pickup” in the search filters and compare options.`
          }
        },
        {
          "@type": "Question",
          "name": `How do I leave feedback after my ${seoCategory} rental in ${displayCity}?`,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": `Once your rental is complete, you’ll receive an email invitation to review. You can also log in to your account, go to “My Bookings,” and click “Leave a Review” to rate your experience.`
          }
        },
        {
          "@type": "Question",
          "name": `Are there corporate or group packages for ${seoCategory} rentals in ${displayCity}?`,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": `Yes—submit a corporate inquiry via our “Business Rentals” page. You’ll get custom quotes, bulk rates, dedicated support, and flexible terms within 24 hours.`
          }
        },
        {
          "@type": "Question",
          "name": `Can I filter for eco-friendly ${seoCategory} rentals in ${displayCity}?`,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": `Absolutely. Use the “Eco-Friendly” filter to find electric, hybrid, and low-emission options, complete with real-time availability and pricing.`
          }
        },
        {
          "@type": "Question",
          "name": `How do loyalty rewards and promotions work on Rents.ma?`,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": `Earn points for every booking; redeem them for discounts on future rentals. Check our “Rewards” section for seasonal promotions, referral bonuses, and exclusive offers in ${displayCity}.`
          }
        },
        {
          "@type": "Question",
          "name": `What should I do if I need to change or cancel my ${seoCategory} booking in ${displayCity}?`,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": `Log in, go to “My Bookings,” and choose “Modify” or “Cancel.” The system will show any applicable fees and refund amounts before you confirm.`
          }
        }
      ]
    };


    return (


      <MainLayout headerOnDark headerColor="white">
        {/* Page-Specific Structured Data */}
        <Script
          type="application/ld+json"
          id="category-page-structured-data"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebPage",
              name: `${seoCategory} rentals in ${displayCity} from $8/day | Rents.ma`,
              url: `https://rents.ma/en/${city}/${singular}-rentals`,
              description: `Explore the best ${seoCategory} rentals in ${displayCity}. Discover trusted listings and providers on RENTS.ma.`,

            }),
          }}
        />


                {/* Breadcrumb Structured Data */}
          <Script
            type="application/ld+json"
            id="breadcrumb-structured-data"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(breadcrumbSchema),
            }}
          />


          <Script
            type="application/ld+json"
            id="itemlist-structured-data"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(itemListStructuredData),
            }}
          />

          <Script
            type="application/ld+json"
            id="faq-structured-data"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(faqSchema)
            }}
          />


        <Typography component="h1" sx={visuallyHidden}> {seoTitle}</Typography>

        <Typography component="h2" sx={visuallyHidden}> {seoDescription}</Typography>

        <Typography component="h3" sx={visuallyHidden}> {seoH3}</Typography>


        <Typography component="p" sx={visuallyHidden}> {seoPagedetail}</Typography>


        {/* Render Category-Specific Content */}
        <HomeViewCategory listingData={listingData} params={params} category={category} />
      </MainLayout>


    );



  } catch (error) {
    console.error('Error fetching Listing data:', error);


    return <HomeViewCategory params={params} listingData={null} category={category} />;
  }
}







HomeCategoryPage.propTypes = {
  params: PropTypes.shape({
    category: PropTypes.string.isRequired,
    city: PropTypes.string.isRequired,


  }).isRequired,
};

