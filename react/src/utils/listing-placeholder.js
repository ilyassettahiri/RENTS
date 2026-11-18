// Shown when a listing has no photo. It used to be a stock photo of a car from unsplash.com, so
// a seller of surf boards or tours saw a vehicle that is not theirs (and the page depended on an
// outside image host). A neutral grey tile with a picture icon, as an inline SVG.
const svg =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">' +
  '<rect width="400" height="400" fill="#f1f3f6"/>' +
  '<g fill="none" stroke="#b8c0cc" stroke-width="14" stroke-linejoin="round" stroke-linecap="round">' +
  '<rect x="110" y="125" width="180" height="150" rx="18"/>' +
  '<path d="M125 255l50-55 40 40 30-30 40 45"/>' +
  "</g>" +
  '<circle cx="240" cy="170" r="16" fill="#b8c0cc"/>' +
  "</svg>";

const LISTING_PLACEHOLDER = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

export default LISTING_PLACEHOLDER;
