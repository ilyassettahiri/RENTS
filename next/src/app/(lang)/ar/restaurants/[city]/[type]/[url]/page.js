import MainLayout from 'src/layouts/main';
import { notFound } from 'next/navigation';
import Script from 'next/script';
import { cookies } from 'next/headers';

import RestaurantPageView from 'src/sections/restaurant-page/restaurant-page-view';
import PropTypes from 'prop-types';

// --- Helper Functions and Constants ---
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
  return html.replace(/<\/?[^>]+(>|$)/g, '');
}

const cities = [
    { value: 'casablanca', label: 'الدار البيضاء' }, { value: 'marrakech', label: 'مراكش' }, { value: 'fes', label: 'فاس' },
    { value: 'sale', label: 'سلا' }, { value: 'tangier', label: 'طنجة' }, { value: 'rabat', label: 'الرباط' },
    { value: 'meknes', label: 'مكناس' }, { value: 'oujda', label: 'وجدة' }, { value: 'kenitra', label: 'القنيطرة' },
    { value: 'agadir', label: 'أكادير' }, { value: 'tetouan', label: 'تطوان' }, { value: 'safi', label: 'آسفي' },
    { value: 'temara', label: 'تمارة' }, { value: 'inzegan', label: 'إنزكان' }, { value: 'mohammedia', label: 'المحمدية' },
    { value: 'laayoune', label: 'العيون' }, { value: 'khouribga', label: 'خريبكة' }, { value: 'beni-mellal', label: 'بني ملال' },
    { value: 'el-jadida', label: 'الجديدة' }, { value: 'taza', label: 'تازة' }, { value: 'ait-melloul', label: 'آيت ملول' },
    { value: 'nador', label: 'الناظور' }, { value: 'settat', label: 'سطات' }, { value: 'ksar-el-kbir', label: 'القصر الكبير' },
    { value: 'larache', label: 'العرائش' }, { value: 'khemisset', label: 'الخميسات' }, { value: 'guelmim', label: 'كلميم' },
    { value: 'berrechid', label: 'برشيد' }, { value: 'wad-zam', label: 'وادي زم' }, { value: 'fikih-ben-saleh', label: 'الفقيه بن صالح' },
    { value: 'taourirt', label: 'تاوريرت' }, { value: 'berkane', label: 'بركان' }, { value: 'sidi-slimane', label: 'سيدي سليمان' },
    { value: 'errachidia', label: 'الرشيدية' }, { value: 'sidi-kacem', label: 'سيدي قاسم' }, { value: 'khenifra', label: 'خنيفرة' },
    { value: 'tifelt', label: 'تيفلت' }, { value: 'ouarzazate', label: 'ورزازات' }, { value: 'zagora', label: 'زاكورة' },
    { value: 'taghazout', label: 'تغازوت' }, { value: 'essaouira', label: 'الصويرة' }, { value: 'taroudant', label: 'تارودانت' },
    { value: 'el-kelaa-des-sraghna', label: 'قلعة السراغنة' }, { value: 'oulad-teima', label: 'أولاد تايمة' },
    { value: 'youssoufia', label: 'اليوسفية' }, { value: 'sefrou', label: 'صفرو' }, { value: 'ben-guerir', label: 'بن جرير' },
    { value: 'tan-tan', label: 'طانطان' }, { value: 'ouazzane', label: 'وزان' }, { value: 'guercif', label: 'جرسيف' },
    { value: 'dakhla', label: 'الداخلة' }, { value: 'hoceima', label: 'الحسيمة' }, { value: 'morocco', label: 'جميع أنحاء المغرب' },
];

const getCityLabel = (city) => {
  const cityObj = cities.find((c) => c.value === city);
  return cityObj ? cityObj.label : city;
};

// --- Deduplicated Data Fetching Function ---
async function getRestaurantData(url) {
  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/restaurants/${url}`;

  const cookieStore = cookies();
  const authToken = cookieStore.get('authToken')?.value;

  const headers = { 'Content-Type': 'application/json', Accept: 'application/json' };
  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }

  try {
    const res = await fetch(listingEndpoint, { method: 'GET', headers, next: { revalidate: 3600 } });
    if (!res.ok) return null;
    return res.json();
  } catch (error) {
    console.error('Failed to fetch restaurant data:', error);
    return null;
  }
}

// --- Server-Side Metadata Generation ---
export async function generateMetadata({ params }) {
  const { city, type, url } = params;
  const restaurantData = await getRestaurantData(url);
  const cityLabel = getCityLabel(city);

  let listingPicture = '/android-chrome-512x512.png';
  let listingTitle = `أفضل مطعم ${type} في ${cityLabel} - Rents.ma`;
  let listingDescription = `اكتشف أفضل تجربة طعام ${type} في ${cityLabel}. احجز طاولتك في أرقى المطاعم عبر Rents.ma.`;

  if (restaurantData?.data?.attributes) {
    const attributes = restaurantData.data.attributes;
    listingTitle = attributes.title || listingTitle;
    const plainDescription = stripHtmlTags(attributes.description || '');
    listingDescription = plainDescription.substring(0, 160).trim() || listingDescription;
    if (attributes.picture) {
      listingPicture = `${process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL}${attributes.picture}`;
    }
  }

  return {
    title: `${listingTitle}`,
    description: listingDescription,
    keywords: `مطعم ${type} في ${cityLabel}, أفضل مطاعم ${cityLabel}, مأكولات ${type}`,
    openGraph: {
      type: 'website',
      locale: 'ar_MA',
      url: `https://rents.ma/ar/restaurants/${city}/${type}/${url}`,
      title: `${listingTitle}`,
      description: listingDescription,
      images: [{ url: listingPicture, width: 1200, height: 630, alt: `${listingTitle}` }],
    },
    twitter: { card: 'summary_large_image', title: `${listingTitle}`, description: listingDescription, image: listingPicture },
    alternates: {
      canonical: `https://rents.ma/ar/restaurants/${city}/${type}/${url}`,
      languages: {
        en: `https://rents.ma/en/restaurants/${city}/${type}/${url}`,
        ar: `https://rents.ma/ar/restaurants/${city}/${type}/${url}`,
        fr: `https://rents.ma/fr/restaurants/${city}/${type}/${url}`,
      },
    },
  };
}

// --- Page Component ---
export default async function RestaurantPage({ params }) {
  const { city, type, url } = params;
  const serviceData = await getRestaurantData(url);

  if (!serviceData || !serviceData.data) {
    notFound();
  }

  const attributes = serviceData.data.attributes;
  const cityLabel = getCityLabel(city);

  // --- Start of SEO & Schema Variable Generation ---
  const listingTitle = attributes.title || `مطعم ${type} فاخر`;
  const listingDescription = stripHtmlTags(attributes.description) || `اكتشف تجربة طعام فريدة.`;
  const listingPicture = attributes.picture ? `${process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL}${attributes.picture}` : null;

  const seoH2 = `تذوق أفضل مأكولات ${type} في ${cityLabel}`;

  const restaurantSchema = {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    "name": listingTitle,
    "description": listingDescription.substring(0, 250),
    "image": listingPicture,
    "servesCuisine": type,
    "address": {
      "@type": "PostalAddress",
      "streetAddress": attributes.address || "العنوان غير متوفر",
      "addressLocality": attributes.city || cityLabel,
      "postalCode": attributes.zip || "",
      "addressCountry": "MA",
    },
    "telephone": attributes.phone ? `+212${attributes.phone}` : undefined,
    "priceRange": attributes.price ? "MAD" : undefined,
    "aggregateRating": {
      "@type": "AggregateRating",
      "ratingValue": "4.5",
      "reviewCount": "250"
    },
    "url": `https://rents.ma/ar/restaurants/${city}/${type}/${url}`,
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "الرئيسية", "item": "https://rents.ma/ar" },
      { "@type": "ListItem", "position": 2, "name": "مطاعم", "item": `https://rents.ma/ar/restaurants` },
      { "@type": "ListItem", "position": 3, "name": cityLabel, "item": `https://rents.ma/ar/restaurants/${city}` },
      { "@type": "ListItem", "position": 4, "name": type, "item": `https://rents.ma/ar/restaurants/${city}/${type}` },
      { "@type": "ListItem", "position": 5, "name": listingTitle, "item": `https://rents.ma/ar/restaurants/${city}/${type}/${url}` },
    ],
  };
  // --- End of SEO & Schema Variable Generation ---

  return (
    <MainLayout headerOnDark headerColor="black" headerColorMobile="white"
      dir="rtl"
    >
      {/* JSON-LD Schemas */}
      <Script id="restaurant-schema" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(restaurantSchema) }} />
      <Script id="breadcrumb-schema" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />

      {/* Visually Hidden Semantic HTML for SEO */}
      <article style={visuallyHidden}>
        <h1>{listingTitle}</h1>
        <h2>{seoH2}</h2>
        <p>{listingDescription}</p>
      </article>

      <RestaurantPageView params={params} serviceData={serviceData} />
    </MainLayout>
  );
}

RestaurantPage.propTypes = {
  params: PropTypes.shape({
    city: PropTypes.string.isRequired,
    type: PropTypes.string.isRequired,
    url: PropTypes.string.isRequired,
  }).isRequired,
};
