// Public page of a listing on rents.ma: /{lang}/{city}/{category}/{url}
// (services and jobs have no category in the path). Checked against the live sitemap.
export default function publicListingUrl({ category, url, city, lang = "en" }) {
  const path = ["services", "jobs"].includes(category) ? `${lang}/${city}/${url}` : `${lang}/${city}/${category}/${url}`;
  return `https://rents.ma/${path}`;
}
