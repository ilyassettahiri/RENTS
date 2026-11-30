// "Recently viewed" (home page): the last listings this visitor opened, kept only in their own
// browser (localStorage), never sent to the server. Saved as small card data so the home page can
// show them without asking the API. Any storage problem (private mode, full) is ignored.

const KEY = 'rents_recently_viewed';
const MAX = 8;

export function readRecentlyViewed() {
  try {
    const list = JSON.parse(window.localStorage.getItem(KEY) || '[]');
    return Array.isArray(list) ? list.filter((item) => item?.attributes?.url) : [];
  } catch (error) {
    return [];
  }
}

/** listing = the listing page's data ({ id, attributes }) */
export function rememberListing(listing) {
  const a = listing?.attributes;
  if (!a?.url || !a?.category || a.category === 'excursions') return;
  const id = String(listing.id ?? a.id);
  const card = {
    type: 'listings',
    id,
    attributes: {
      id,
      title: a.title,
      price: a.price,
      currency: a.currency,
      per: a.per,
      city: a.city,
      category: a.category,
      url: a.url,
      phone: a.phone,
      averageRating: Number(a.average_rating ?? a.averageRating) || 0,
      totalReviews: Number(a.total_reviews ?? a.totalReviews) || 0,
      // The listing page sends "picture"; cards read "picturesmall" (same file names)
      images: (a.images || []).slice(0, 4).map((img) => ({ picturesmall: img.picturesmall || img.picture })),
    },
  };
  try {
    const list = readRecentlyViewed().filter((item) => String(item.id) !== id);
    window.localStorage.setItem(KEY, JSON.stringify([card, ...list].slice(0, MAX)));
  } catch (error) {
    // storage not available: nothing to remember
  }
}

export function clearRecentlyViewed() {
  try {
    window.localStorage.removeItem(KEY);
  } catch (error) {
    // ignore
  }
}
