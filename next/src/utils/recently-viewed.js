// "Recently viewed" (home page): the last listings this visitor opened, kept only in their own
// browser (localStorage), never sent to the server. Saved as small card data so the home page can
// show them without asking the API. Any storage problem (private mode, full) is ignored.

const KEY = 'rents_recently_viewed';
const MAX = 8;

// The listing page sends the full-size photo name ("x_abc.webp"); the cards load it from the
// thumbnail folder, which only has "x_abcsmall.webp", so every recently viewed card showed a
// broken image (2026-12-01). Turn a full-size name into its thumbnail name.
function thumbName(name) {
  const value = String(name || '');
  if (!value || /^https?:\/\//.test(value) || /small\.webp$/.test(value)) return value;
  return value.replace(/\.webp$/, 'small.webp');
}

// Also repairs cards saved before the fix, so visitors don't keep a broken one.
function withThumbs(item) {
  const images = item?.attributes?.images;
  if (!Array.isArray(images)) return item;
  return {
    ...item,
    attributes: { ...item.attributes, images: images.map((img) => ({ picturesmall: thumbName(img?.picturesmall) })) },
  };
}

export function readRecentlyViewed() {
  try {
    const list = JSON.parse(window.localStorage.getItem(KEY) || '[]');
    return Array.isArray(list) ? list.filter((item) => item?.attributes?.url).map(withThumbs) : [];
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
      // The listing page sends "picture" (full size); cards read "picturesmall" (thumbnail)
      images: (a.images || []).slice(0, 4).map((img) => ({ picturesmall: img.picturesmall || thumbName(img.picture) })),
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
