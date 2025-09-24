import MainLayout from 'src/layouts/main';
import { notFound } from 'next/navigation';
import Script from 'next/script';
import { cookies } from 'next/headers';

import ActivitiePageView from 'src/sections/activitie-page/activitie-page-view';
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
async function getActivityData(url) {
  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/activities/${url}`;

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
    console.error('Failed to fetch activity data:', error);
    return null;
  }
}

// --- Server-Side Metadata Generation ---
export async function generateMetadata({ params }) {
  const { city, type, url } = params;
  const activityData = await getActivityData(url);
  const cityLabel = getCityLabel(city);

  let listingPicture = '/android-chrome-512x512.png';
  let listingTitle = `أفضل نشاط ${type} في ${cityLabel} - تجارب مميزة على Rents.ma`;
  let listingDescription = `استكشف أفضل نشاط ${type} في ${cityLabel}. احجز تجربتك القادمة مع مقدمي خدمة موثوقين عبر Rents.ma.`;

  if (activityData?.data?.attributes) {
    const attributes = activityData.data.attributes;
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
    keywords: `أنشطة ${type} في ${cityLabel}, فعاليات في ${cityLabel}, تجارب سياحية في ${cityLabel}`,
    openGraph: {
      type: 'website',
      locale: 'ar_MA',
      url: `https://rents.ma/ar/activities/${city}/${type}/${url}`,
      title: `${listingTitle}`,
      description: listingDescription,
      images: [{ url: listingPicture, width: 1200, height: 630, alt: `${listingTitle}` }],
    },
    twitter: { card: 'summary_large_image', title: `${listingTitle}`, description: listingDescription, image: listingPicture },
    alternates: {
      canonical: `https://rents.ma/ar/activities/${city}/${type}/${url}`,
      languages: {
        en: `https://rents.ma/en/activities/${city}/${type}/${url}`,
        fr: `https://rents.ma/fr/activities/${city}/${type}/${url}`,
        ar: `https://rents.ma/ar/activities/${city}/${type}/${url}`,
      },
    },
  };
}

// --- Page Component ---
export default async function ActivitiePage({ params }) {
  const { city, type, url } = params;
  const serviceData = await getActivityData(url);

  if (!serviceData || !serviceData.data) {
    notFound();
  }

  const attributes = serviceData.data.attributes;
  const cityLabel = getCityLabel(city);

  // --- Start of SEO & Schema Variable Generation ---
  const listingTitle = attributes.title || `نشاط في ${cityLabel}`;
  const listingDescription = stripHtmlTags(attributes.description) || `اكتشف هذا النشاط المميز في ${cityLabel}.`;
  const listingPicture = attributes.picture ? `${process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL}${attributes.picture}` : null;

  const seoH2 = `استكشف ${type} في ${cityLabel}: تجربة لا تُنسى`;

  const activitySchema = {
    "@context": "https://schema.org", "@type": "Event", "name": listingTitle, "description": listingDescription.substring(0, 250), "image": listingPicture,
    "startDate": new Date().toISOString(), "endDate": "2026-12-31T23:59:59Z",
    "location": { "@type": "Place", "name": cityLabel, "address": { "@type": "PostalAddress", "addressLocality": attributes.city || city, "addressCountry": "MA" } },
    "offers": { "@type": "Offer", "url": `https://rents.ma/ar/activities/${city}/${type}/${url}`, "price": attributes.price || "0", "priceCurrency": "MAD", "availability": "https://schema.org/InStock", "validFrom": new Date().toISOString() },
    "organizer": { "@type": "Organization", "name": attributes.seller?.name || "RENTS.ma", "url": "https://rents.ma" },
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org", "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "الرئيسية", "item": "https://rents.ma/ar" },
      { "@type": "ListItem", "position": 2, "name": "أنشطة", "item": `https://rents.ma/ar/activities` },
      { "@type": "ListItem", "position": 3, "name": cityLabel, "item": `https://rents.ma/ar/activities/${city}` },
      { "@type": "ListItem", "position": 4, "name": type, "item": `https://rents.ma/ar/activities/${city}/${type}` },
      { "@type": "ListItem", "position": 5, "name": listingTitle, "item": `https://rents.ma/ar/activities/${city}/${type}/${url}` },
    ],
  };

  const localBusinessSchema = {
    "@context": "https://schema.org", "@type": "LocalBusiness", "name": attributes.seller?.name || "RENTS.ma",
    "address": { "@type": "PostalAddress", "streetAddress": attributes.address || "العنوان غير متوفر", "addressLocality": attributes.city || city, "postalCode": attributes.zip || "الرمز البريدي غير متوفر", "addressCountry": "MA" },
    "url": `https://rents.ma/ar/activities/${city}/${type}/${url}`, "telephone": attributes.phone ? `+212${attributes.phone}` : "",
  };
  // --- End of SEO & Schema Variable Generation ---

  return (
    <MainLayout headerOnDark headerColor="black" headerColorMobile="white"
      dir="rtl"
    >
      {/* JSON-LD Schemas */}
      <Script id="activity-schema" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(activitySchema) }} />
      <Script id="breadcrumb-schema" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <Script id="local-business-schema" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessSchema) }} />

      {/* Visually Hidden Semantic HTML for SEO */}
      <article style={visuallyHidden}>
        <h1>{listingTitle}</h1>
        <h2>{seoH2}</h2>
        <p>{listingDescription}</p>
      </article>

      <ActivitiePageView params={params} serviceData={serviceData} />
    </MainLayout>
  );
}

ActivitiePage.propTypes = {
  params: PropTypes.shape({
    city: PropTypes.string.isRequired,
    type: PropTypes.string.isRequired,
    url: PropTypes.string.isRequired,
  }).isRequired,
};
