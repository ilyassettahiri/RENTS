// Nationality as people read it: some bookings store a 2-letter country code ("FR", "MA"),
// which showed as is. Codes become the country name in the portal language ("France");
// names typed by hand ("Morocco") and unknown codes are shown unchanged.
export default function countryName(value, lang = "fr") {
  const text = String(value || "").trim();
  if (!/^[A-Za-z]{2}$/.test(text) || typeof Intl === "undefined" || !Intl.DisplayNames) return text;
  try {
    const name = new Intl.DisplayNames([lang === "en" ? "en" : "fr"], { type: "region", fallback: "code" }).of(
      text.toUpperCase()
    );
    return name || text;
  } catch (e) {
    return text;
  }
}
