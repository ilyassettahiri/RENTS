import MainLayout from 'src/layouts/main';
import { notFound } from 'next/navigation';
import Script from 'next/script';
import { cookies } from 'next/headers';

import TourPageView from 'src/sections/tour-page/tour-page-view';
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
async function getTourData(url) {
  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/tours/${url}`;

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
    console.error('Failed to fetch tour data:', error);
    return null;
  }
}

// --- Server-Side Metadata Generation ---
export async function generateMetadata({ params }) {
  const { city, type, url } = params;
  const tourData = await getTourData(url);
  const cityLabel = getCityLabel(city);

  let listingPicture = '/android-chrome-512x512.png';
  let listingTitle = `أفضل جولة ${type} في ${cityLabel} - Rents.ma`;
  let listingDescription = `استكشف أفضل جولة ${type} في ${cityLabel}. احجز تجربتك السياحية القادمة مع مقدمي خدمة موثوقين عبر Rents.ma.`;

  if (tourData?.data?.attributes) {
    const attributes = tourData.data.attributes;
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
    keywords: `جولة ${type} في ${cityLabel}, أفضل الجولات في ${cityLabel}, رحلات سياحية في ${cityLabel}`,
    openGraph: {
      type: 'website',
      locale: 'ar_MA',
      url: `https://rents.ma/ar/tours/${city}/${type}/${url}`,
      title: `${listingTitle}`,
      description: listingDescription,
      images: [{ url: listingPicture, width: 1200, height: 630, alt: `${listingTitle}` }],
    },
    twitter: { card: 'summary_large_image', title: `${listingTitle}`, description: listingDescription, image: listingPicture },
    alternates: {
      canonical: `https://rents.ma/ar/tours/${city}/${type}/${url}`,
      languages: {
        en: `https://rents.ma/en/tours/${city}/${type}/${url}`,
        ar: `https://rents.ma/ar/tours/${city}/${type}/${url}`,
        fr: `https://rents.ma/fr/tours/${city}/${type}/${url}`,
      },
    },
  };
}

// --- Page Component ---
export default async function TourPage({ params }) {
  const { city, type, url } = params;
  const serviceData = await getTourData(url);

  if (!serviceData || !serviceData.data) {
    notFound();
  }

  const attributes = serviceData.data.attributes;
  const cityLabel = getCityLabel(city);

  // --- Start of SEO & Schema Variable Generation ---
  const listingTitle = attributes.title || `جولة ${type} لا تُنسى`;
  const listingDescription = stripHtmlTags(attributes.description) || `اكتشف هذه التجربة السياحية الرائعة.`;
  const listingPicture = attributes.picture ? `${process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL}${attributes.picture}` : null;

  const seoH2 = `تجربة جولة ${type} مدهشة انطلاقاً من ${cityLabel}`;

  const tourSchema = {
    "@context": "https://schema.org",
    "@type": "TouristTrip",
    "name": listingTitle,
    "description": listingDescription.substring(0, 250),
    "image": listingPicture,
    "touristType": type,
    "provider": {
      "@type": "Organization",
      "name": attributes.seller?.name || "جولات Rents.ma",
      "url": "https://rents.ma",
    },
    "offers": {
      "@type": "Offer",
      "price": attributes.price || "0",
      "priceCurrency": "MAD",
      "availability": "https://schema.org/InStock",
      "url": `https://rents.ma/ar/tours/${city}/${type}/${url}`,
    },
    "itinerary": {
      "@type": "ItemList",
      "itemListElement": [{ "@type": "ListItem", "position": 1, "item": { "@type": "TouristAttraction", "name": `جولة في ${cityLabel}` } }],
    },
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "الرئيسية", "item": "https://rents.ma/ar" },
      { "@type": "ListItem", "position": 2, "name": "جولات", "item": `https://rents.ma/ar/tours` },
      { "@type": "ListItem", "position": 3, "name": cityLabel, "item": `https://rents.ma/ar/tours/${city}` },
      { "@type": "ListItem", "position": 4, "name": type, "item": `https://rents.ma/ar/tours/${city}/${type}` },
      { "@type": "ListItem", "position": 5, "name": listingTitle, "item": `https://rents.ma/ar/tours/${city}/${type}/${url}` },
    ],
  };
  // --- End of SEO & Schema Variable Generation ---

  return (
    <MainLayout headerOnDark headerColor="black" headerColorMobile="white"
      dir="rtl"
    >
      {/* JSON-LD Schemas */}
      <Script id="tour-schema" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(tourSchema) }} />
      <Script id="breadcrumb-schema" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />

      {/* Visually Hidden Semantic HTML for SEO */}
      <article style={visuallyHidden}>
        <h1>{listingTitle}</h1>
        <h2>{seoH2}</h2>
        <p>{listingDescription}</p>
      </article>

      <TourPageView params={params} serviceData={serviceData} />
    </MainLayout>
  );
}

TourPage.propTypes = {
  params: PropTypes.shape({
    city: PropTypes.string.isRequired,
    type: PropTypes.string.isRequired,
    url: PropTypes.string.isRequired,
  }).isRequired,
};
