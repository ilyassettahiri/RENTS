import MainLayout from 'src/layouts/main';


import { notFound } from 'next/navigation';


import axios from 'axios';
import Script from 'next/script';
import { cookies } from 'next/headers';

import ListingView from 'src/sections/listing-page/listing-view';
import PropTypes from 'prop-types';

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

function stripHtmlTags(html) {
  if (!html) return '';
  return html.replace(/<\/?[^>]+(>|$)/g, ''); // Removes HTML tags
}

const cities = [
  { value: 'casablanca', label: 'الدار البيضاء' },
  { value: 'marrakech', label: 'مراكش' },
  { value: 'fes', label: 'فاس' },
  { value: 'sale', label: 'سلا' },
  { value: 'tangier', label: 'طنجة' },
  { value: 'rabat', label: 'الرباط' },
  { value: 'meknes', label: 'مكناس' },
  { value: 'oujda', label: 'وجدة' },
  { value: 'kenitra', label: 'القنيطرة' },
  { value: 'agadir', label: 'أكادير' },
  { value: 'tetouan', label: 'تطوان' },
  { value: 'safi', label: 'آسفي' },
  { value: 'temara', label: 'تمارة' },
  { value: 'inzegan', label: 'إنزكان' },
  { value: 'mohammedia', label: 'المحمدية' },
  { value: 'laayoune', label: 'العيون' },
  { value: 'khouribga', label: 'خريبكة' },
  { value: 'beni-mellal', label: 'بني ملال' },
  { value: 'el-jadida', label: 'الجديدة' },
  { value: 'taza', label: 'تازة' },
  { value: 'ait-melloul', label: 'آيت ملول' },
  { value: 'nador', label: 'الناظور' },
  { value: 'settat', label: 'سطات' },
  { value: 'ksar-el-kbir', label: 'القصر الكبير' },
  { value: 'larache', label: 'العرائش' },
  { value: 'khemisset', label: 'الخميسات' },
  { value: 'guelmim', label: 'كلميم' },
  { value: 'berrechid', label: 'برشيد' },
  { value: 'wad-zam', label: 'وادي زم' },
  { value: 'fikih-ben-saleh', label: 'الفقيه بن صالح' },
  { value: 'taourirt', label: 'تاوريرت' },
  { value: 'berkane', label: 'بركان' },
  { value: 'sidi-slimane', label: 'سيدي سليمان' },
  { value: 'errachidia', label: 'الرشيدية' },
  { value: 'sidi-kacem', label: 'سيدي قاسم' },
  { value: 'khenifra', label: 'خنيفرة' },
  { value: 'tifelt', label: 'تيفلت' },
  { value: 'ouarzazate', label: 'ورزازات' },
  { value: 'zagora', label: 'زاكورة' },
  { value: 'taghazout', label: 'تغازوت' },
  { value: 'essaouira', label: 'الصويرة' },
  { value: 'taroudant', label: 'تارودانت' },
  { value: 'el-kelaa-des-sraghna', label: 'قلعة السراغنة' },
  { value: 'oulad-teima', label: 'أولاد تايمة' },
  { value: 'youssoufia', label: 'اليوسفية' },
  { value: 'sefrou', label: 'صفرو' },
  { value: 'ben-guerir', label: 'بن جرير' },
  { value: 'tan-tan', label: 'طانطان' },
  { value: 'ouazzane', label: 'وزان' },
  { value: 'guercif', label: 'جرسيف' },
  { value: 'dakhla', label: 'الداخلة' },
  { value: 'hoceima', label: 'الحسيمة' },
  { value: 'morocco', label: 'جميع أنحاء المغرب' },
];


const categoryTranslationsAr = {
  activities: 'أنشطة',
  apartments: 'شقق',
  cars: 'سيارات',
  motorcycles: 'دراجات نارية',
  surf: 'ركوب الأمواج',
  transportation: 'نقل',
  offices: 'مكاتب',
  engins: 'محركات',
  bicycles: 'دراجات هوائية',
  villas: 'فيلات',
  boats: 'قوارب',
  'airport-taxis': 'سيارات الأجرة للمطار',
  riads: 'رياضات',
  scooters: 'سكوترات',
  diving: 'الغوص',
  trucks: 'شاحنات',
  caravans: 'مقطورات',
  clothes: 'ملابس',
  drones: 'طائرات بدون طيار',
  eclairage: 'إضاءة',
  'electrical-tools': 'أدوات كهربائية',
  football: 'كرة القدم',
  tennis: 'التنس',
  furniture: 'أثاث',
  gaming: 'الألعاب',
  golf: 'الجولف',
  'home-appliances': 'الأجهزة المنزلية',
  jewelry: 'مجوهرات',
  ladders: 'سلالم',
  lighting: 'إضاءة',
  books: 'كتب',
  shops: 'متاجر',
  houses: 'منازل',
  'mechanical-tools': 'أدوات ميكانيكية',
  mobilier: 'أثاث',
  boxing: 'ملاكمة',
  cameras: 'كاميرات',
  tents: 'خيام',
  lands: 'أراضٍ',
  audio: 'صوتيات',
  tablets: 'أجهزة لوحية',
  laptops: 'أجهزة كمبيوتر محمولة',
  'sound-systems': 'أنظمة الصوت',
  routers: 'أجهزة التوجيه',
  chargers: 'شواحن',
  gym: 'صالة رياضية',
  musical: 'موسيقى',
  tours: 'جولات',
  'power-tools': 'أدوات كهربائية',
  'pressure-washers': 'غسالات الضغط',
  printers: 'طابعات',
  hunting: 'صيد',
  billiard: 'بلياردو',
};

const translateCategoryToAr = (category) => categoryTranslationsAr[category] || category;
const getCityLabel = (city) => {
  const cityObj = cities.find((c) => c.value === city);
  return cityObj ? cityObj.label : city;
};


/**
 * Fetches listing data from the API.
 * Next.js automatically deduplicates identical fetch requests.
 */
async function getListingData(category, url) {
  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/listings/${category}/${url}`;

  const cookieStore = cookies();
  const authToken = cookieStore.get('authToken')?.value;

  const headers = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  };

  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }

  try {
    const res = await fetch(listingEndpoint, {
      method: 'GET',
      headers,
      next: { revalidate: 3600 }, // Caches the data for 1 hour
    });

    if (!res.ok) {
      // Returning null will trigger notFound() in the calling functions
      return null;
    }

    return res.json();
  } catch (error) {
    console.error('Failed to fetch listing data:', error);
    return null;
  }
}

export async function generateMetadata({ params }) {
  const { category, type, city, url } = params;

  const translatedCategory = translateCategoryToAr(category); // Get Arabic translation

  const cityLabel = getCityLabel(city);

  const listingData = await getListingData(category, url);


  let listingPicture = '/android-chrome-512x512.png'; // Default image
  let listingTitle = `Best ${translatedCategory} for Rent in ${city} - ${translatedCategory} Available`; // Default title
  let listingDescription = `Discover this exclusive ${translatedCategory} (${translatedCategory}) for rent in ${cityLabel}. Explore details, pricing, and connect with trusted providers on Rents.ma.`; // Default description




    listingTitle = listingData?.data?.attributes?.title || listingTitle;
    const rawDescription = listingData?.data?.attributes?.description || '';
    const plainDescription = stripHtmlTags(rawDescription); // Remove HTML tags
    listingDescription = plainDescription.substring(0, 120).trim() || listingDescription; // First 300 characters


    listingPicture = `${process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL}${listingData?.data?.attributes?.picture || '/android-chrome-512x512.png'}`;




  return {


    title: `${listingTitle}`,
    description: `تأجير ${translatedCategory} في ${cityLabel}, ${listingDescription}`,

    keywords: `${translatedCategory} للإيجار في ${cityLabel}, ${cityLabel} ${translatedCategory} للإيجار, أفضل ${translatedCategory} في ${cityLabel}, مزودين موثوقين ${translatedCategory} في ${cityLabel}`,
    openGraph: {
      type: 'article',
      locale: 'ar_MA',
      url: `https://rents.ma/ar/${city}/${category}/${type}/${url}`,
      title: `${listingTitle} | تأجير ${translatedCategory} في ${cityLabel}`,
      description: `تأجير ${translatedCategory} في ${cityLabel} ${listingDescription}`,

      images: [
        {
          url: listingPicture, // استبدل بصورة خاصة بالقائمة إذا كانت متوفرة
          width: 1200,
          height: 630,
          alt: `أفضل ${translatedCategory} للإيجار في ${cityLabel} - ${translatedCategory}`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',

      title: `${listingTitle} | تأجير ${translatedCategory} في ${cityLabel}`,
      description: `تأجير ${translatedCategory} في ${cityLabel} ${listingDescription}`,


      image: listingPicture, // استبدل بصورة خاصة بالقائمة إذا كانت متوفرة
    },
    alternates: {
      canonical: `https://rents.ma/ar/${city}/${category}/${type}/${url}`,
      languages: {
        en: `https://rents.ma/en/${city}/${category}/${type}/${url}`,
        ar: `https://rents.ma/ar/${city}/${category}/${type}/${url}`,
        fr: `https://rents.ma/fr/${city}/${category}/${type}/${url}`,
      },
    },
  };
}

export default async function ListingPage({ params }) {

  const { city, category, type, url } = params;

   // This second call hits the Next.js cache, NO new network request is made.
    const listingData = await getListingData(category, url);

    if (!listingData || !listingData.data) {
      notFound();
    }

  const cityLabel = getCityLabel(city);

  const authToken = cookies().get('authToken')?.value;
  const translatedCategory = translateCategoryToAr(category); // Get Arabic translation



    const attributes = listingData?.data?.attributes || {};

    // Extract the necessary fields from the API response
    const listingTitle = attributes.title || '';
    const price = attributes.price || '';
    const description = attributes.description || '';
    const picture = attributes.picture || '/android-chrome-512x512.png';
    // Use the listing's end date (if available) as the price validity date
    const priceValidUntil = attributes.enddate || '2025-12-31';
    const aggregateRatingValue = '4.9';
    const reviewCount = '1778';
    // Ensure reviews are available; default to an empty array if not provided
    const reviewsArray = attributes.reviewslistings || [];

    // Map each review from the API to a JSON-LD compliant review object
    const reviewObjects = reviewsArray.map((review) => ({
      "@type": "Review",
      "author": review.name,
      "datePublished": review.created_at,
      "reviewBody": review.message,
      "reviewRating": {
        "@type": "Rating",
        "ratingValue": review.rating,
        "bestRating": "5",
        "worstRating": "0",
      },
    }));

    const seoH2 = `تأجير ${translatedCategory} في ${cityLabel} – أسعار رخيصة`;
    const seoH3 = `هل تبحث عن ${translatedCategory} في ${cityLabel}? اكتشف "${listingTitle}" حصريًا على Rents.ma.`;


    const breadcrumbSchema = {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": [
        {
          "@type": "ListItem",
          "position": 1,
          "name": "Home",
          "item": "https://rents.ma/ar"
        },
        {
          "@type": "ListItem",
          "position": 2,
          "name": cityLabel,
          "item": `https://rents.ma/ar/${city}`
        },
        {
          "@type": "ListItem",
          "position": 3,
          "name": translatedCategory,
          "item": `https://rents.ma/ar/${city}/${category}`
        },
        {
          "@type": "ListItem",
          "position": 4,
          "name": type,
          "item": `https://rents.ma/ar/${city}/${category}/${type}`
        },
        {
          "@type": "ListItem",
          "position": 5,
          "name": listingTitle,
          "item": `https://rents.ma/ar/${city}/${category}/${type}/${url}`
        }
      ]
    };


    const faq = {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: 'كم السعر؟',
          acceptedAnswer: { "@type": "Answer", text: `السعر هو ${price} درهم في اليوم.` },
        },
        {
          "@type": "Question",
          name: `أين يقع هذا ${translatedCategory}؟`,
          acceptedAnswer: { "@type": "Answer", text: `هذا ${translatedCategory} متوفر في ${cityLabel}.` },
        },
      ],
    };

    return (
      <MainLayout headerOnDark headerColor="black" headerColorMobile="white">
        {/* بيانات منظمة خاصة بالقائمة */}
        <Script
          type="application/ld+json"
          id="listing-page-structured-data"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Product",
              "name": listingTitle,
              "image": `${process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL}${picture}`,
              "description": stripHtmlTags(description),
              "sku": listingData.data.id, // Use your product's ID here
              "brand": {
                "@type": "Brand",
                "name": "RENTS.ma",
              },
              "offers": {
                "@type": "Offer",
                "url": `https://rents.ma/ar/${city}/${category}/${type}/${url}`,
                "priceCurrency": "MAD",
                "price": price,
                "priceValidUntil": priceValidUntil,
                "availability": "http://schema.org/InStock",



                "hasMerchantReturnPolicy": {
                  "@type": "MerchantReturnPolicy",
                  "url": "https://rents.ma/privacy-policy"
                },
                // Added Shipping Details with address taken from attributes
                "shippingDetails": {
                  "@type": "OfferShippingDetails",
                  "shippingDestination": {
                    "@type": "DefinedRegion",
                    "addressLocality": attributes.city || "",
                    "addressCountry": attributes.country || "",
                    "postalCode": attributes.zip || ""
                  }
                }


              },
              "aggregateRating": {
                "@type": "AggregateRating",
                "ratingValue": aggregateRatingValue,
                "reviewCount": reviewCount,
              },
              "review": reviewObjects,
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



          {/* LocalBusiness Structured Data */}
          <Script
            type="application/ld+json"
            id="local-business-schema"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "LocalBusiness",
                "name": attributes.seller?.name || "RENTS.ma",
                "address": {
                  "@type": "PostalAddress",
                  "streetAddress": attributes.address || "No Address Provided",
                  "addressLocality": attributes.city || city,
                  // If you have a region property, replace the value below accordingly.
                  "addressRegion": attributes.city || "",
                  "postalCode": attributes.zip || "No Postal Code",
                  "addressCountry": attributes.country || "MA"
                },
                "url": `https://rents.ma/en/${city}/${category}/${type}/${url}`,
                "telephone": attributes.phone ? `+212${attributes.phone}` : ""
              })
            }}
          />



        {/* FAQ JSON-LD */}
        <Script type="application/ld+json" id="faq-ld"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faq) }} />

        {/* Server-rendered hero & Q&A */}
        <article style={visuallyHidden}>
          <h1 style={{ fontSize: '1rem' }}>{listingTitle}</h1>
          <h2>{seoH2}</h2>
          <h3>{seoH3}</h3>
          <p className="description">{stripHtmlTags(description)}</p>
        </article>

        <section style={visuallyHidden}>
          <h4>الأسئلة الشائعة</h4>
          <div>
            <h5>كم السعر؟</h5>
            <p>السعر هو {price} درهم في اليوم.</p>
          </div>
          <div>
            <h5>أين يقع هذا {translatedCategory}؟</h5>
            <p>هذا {translatedCategory} متوفر في {cityLabel}.</p>
          </div>
        </section>


        {/* عرض محتوى القائمة */}
        <ListingView params={params} listingData={listingData} />
      </MainLayout>
    );


}

ListingPage.propTypes = {
  params: PropTypes.shape({
    category: PropTypes.string.isRequired,
    url: PropTypes.string.isRequired,
    type: PropTypes.string.isRequired,
    city: PropTypes.string.isRequired,
  }).isRequired,
};
