import { withBookingTime } from "utils/booking-time";
import { startsOnSite } from "utils/booking-kind";
// Ready-made WhatsApp messages for a booking (confirmation, pickup / return reminders,
// payment due, thank you), filled with the booking's details. Written in the customer's
// language (French or English, chosen by the seller), not the dashboard's, so they are plain
// strings here rather than i18n keys.

const fmtDate = (iso, lang) => {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString(
    lang === "fr" ? "fr-FR" : "en-GB",
    withBookingTime(iso, { timeZone: "Africa/Casablanca", weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })
  );
};

const money = (n, lang) =>
  `${(Number(n) || 0).toLocaleString(lang === "fr" ? "fr-FR" : "en-GB", { maximumFractionDigits: 2 })} MAD`;

// French for Moroccan, French, Belgian... customers; English otherwise (the seller can switch)
export function guessCustomerLanguage(nationality) {
  return /^(ma|fr|be|lu|mc|sn|ci|tn|dz|morocc|maroc|france|belg)/i.test(String(nationality || "").trim()) ? "fr" : "en";
}

export const TEMPLATE_KEYS = ["confirmation", "pickup", "return", "payment", "thanks"];

export const TEMPLATE_LABELS = {
  confirmation: "Booking confirmation",
  pickup: "Pickup reminder",
  return: "Return reminder",
  payment: "Payment reminder",
  thanks: "Thank you",
  late: "Late return",
};

// Activities, tours, excursions and services (utils/booking-kind): nothing is picked up or
// returned, so no return / late-return messages and no ID-and-licence reminder.
export function templateKeysFor(booking = {}) {
  if (startsOnSite(booking.category)) return TEMPLATE_KEYS.filter((k) => k !== "return");
  return booking.status === "overdue" ? ["late", ...TEMPLATE_KEYS] : TEMPLATE_KEYS;
}

export function templateLabel(key, booking = {}) {
  if (key === "pickup" && startsOnSite(booking.category)) return "Booking reminder";
  return TEMPLATE_LABELS[key];
}

export function buildWhatsappMessage(key, { booking: a = {}, store = {}, lang = "en", listingUrl = "" }) {
  const fr = lang === "fr";
  const onSite = startsOnSite(a.category);
  const name = (a.first_name || a.name || "").trim().split(" ")[0] || "";
  const hello = name ? (fr ? `Bonjour ${name},` : `Hello ${name},`) : fr ? "Bonjour," : "Hello,";
  const ref = `#RES-${a.id ?? ""}`;
  const vehicle = a.title || (fr ? "votre location" : "your rental");
  const start = fmtDate(a.reservationstart, lang);
  const end = fmtDate(a.reservationsend, lang);
  const total = Number(a.total) || 0;
  const paid = Math.min(Number(a.total_paid) || 0, total);
  const due = Math.max(0, total - paid);
  // address, plus the city unless the address already names it
  const addr = String(store.address || "").trim();
  const city = String(store.city || "").trim();
  const where = city && !addr.toLowerCase().includes(city.toLowerCase()) ? [addr, city].filter(Boolean).join(", ") : addr || city;
  const sign = store.name ? `\n\n${store.name}${store.phone ? ` · ${store.phone}` : ""}` : "";
  const dueLine = due > 0 && onSite
    ? (fr ? `\nÀ payer sur place : ${money(due, lang)}` : `\nTo pay on site: ${money(due, lang)}`)
    : due > 0 ? (fr ? `\nÀ payer au départ : ${money(due, lang)}` : `\nTo pay at pickup: ${money(due, lang)}`) : "";
  const whereLine = where ? (fr ? `\nAdresse : ${where}` : `\nAddress: ${where}`) : "";
  const storeLink = store.url ? `https://rents.ma/${fr ? "fr" : "en"}/store/${store.url}` : "https://rents.ma";

  // On-site wording: a start and an end, the customer comes as booked, no licence
  const people = Number(a.persons) > 0 ? Number(a.persons) : 0;
  const peopleLine = people ? (fr ? `\nPersonnes : ${people}` : `\nPeople: ${people}`) : "";
  const O = {
    confirmation: fr
      ? `${hello}\nVotre réservation ${ref} est confirmée ✅\n${a.title || "Votre réservation"}\nDébut : ${start}\nFin : ${end}${peopleLine}${whereLine}${dueLine}\n\nMerci de vous présenter un peu avant l'heure prévue. À bientôt !${sign}`
      : `${hello}\nYour booking ${ref} is confirmed ✅\n${a.title || "Your booking"}\nStart: ${start}\nEnd: ${end}${peopleLine}${whereLine}${dueLine}\n\nPlease arrive a little before the start time. See you soon!${sign}`,
    pickup: fr
      ? `${hello}\nPetit rappel : votre réservation ${a.title ? `« ${a.title} » ` : ""}commence le ${start}.${peopleLine}${whereLine}${dueLine}\n\nRépondez à ce message si vous avez un empêchement.${sign}`
      : `${hello}\nA quick reminder: your booking${a.title ? ` "${a.title}"` : ""} starts on ${start}.${peopleLine}${whereLine}${dueLine}\n\nReply to this message if anything changes.${sign}`,
    thanks: listingUrl
      ? fr
        ? `${hello}\nMerci d'avoir réservé ${a.title ? `« ${a.title} » ` : ""}avec nous ! Nous espérons que vous avez passé un bon moment.\nSi vous avez apprécié, un petit avis sur rents.ma nous aiderait beaucoup : ${listingUrl}${sign}`
        : `${hello}\nThank you for booking${a.title ? ` "${a.title}"` : ""} with us! We hope you had a great time.\nIf you did, a short review on rents.ma would help us a lot: ${listingUrl}${sign}`
      : fr
        ? `${hello}\nMerci d'avoir réservé ${a.title ? `« ${a.title} » ` : ""}avec nous ! Nous espérons que vous avez passé un bon moment.\nPour votre prochaine sortie : ${storeLink}${sign}`
        : `${hello}\nThank you for booking${a.title ? ` "${a.title}"` : ""} with us! We hope you had a great time.\nFor your next outing: ${storeLink}${sign}`,
  };
  if (onSite && O[key]) return O[key];

  const T = {
    confirmation: fr
      ? `${hello}\nVotre réservation ${ref} est confirmée ✅\n${vehicle}\nDépart : ${start}\nRetour : ${end}${whereLine}${dueLine}\n\nMerci d'apporter votre pièce d'identité (ou passeport) et votre permis. À bientôt !${sign}`
      : `${hello}\nYour booking ${ref} is confirmed ✅\n${vehicle}\nPickup: ${start}\nReturn: ${end}${whereLine}${dueLine}\n\nPlease bring your ID (or passport) and driving licence. See you soon!${sign}`,
    pickup: fr
      ? `${hello}\nPetit rappel : vous récupérez ${vehicle} le ${start}.${whereLine}${dueLine}\n\nN'oubliez pas votre pièce d'identité et votre permis. Répondez à ce message si vous avez un empêchement.${sign}`
      : `${hello}\nA quick reminder: you pick up ${vehicle} on ${start}.${whereLine}${dueLine}\n\nDon't forget your ID and driving licence. Reply to this message if anything changes.${sign}`,
    return: fr
      ? `${hello}\nVotre location de ${vehicle} se termine le ${end}.${whereLine ? `\nRetour à l'adresse : ${where}` : ""}\n\nMerci de la rendre à l'heure. Vous souhaitez prolonger ? Répondez à ce message.${sign}`
      : `${hello}\nYour rental of ${vehicle} ends on ${end}.${whereLine ? `\nPlease return it to: ${where}` : ""}\n\nThank you for returning it on time. Want to extend? Just reply to this message.${sign}`,
    payment: fr
      ? `${hello}\nPour votre réservation ${ref} (${vehicle}) :\nTotal : ${money(total, lang)}\nDéjà payé : ${money(paid, lang)}\nReste à payer : ${money(due, lang)}\n\nMerci !${sign}`
      : `${hello}\nFor your booking ${ref} (${vehicle}):\nTotal: ${money(total, lang)}\nAlready paid: ${money(paid, lang)}\nStill to pay: ${money(due, lang)}\n\nThank you!${sign}`,
    late: fr
      ? `${hello}\nVotre location de ${vehicle} devait se terminer le ${end}.\nMerci de nous rapporter le véhicule au plus vite, ou répondez à ce message pour prolonger la location.${whereLine}${sign}`
      : `${hello}\nYour rental of ${vehicle} was due back on ${end}.\nPlease return the vehicle as soon as possible, or reply to this message to extend your rental.${whereLine}${sign}`,
    // With the listing's page (where reviews are left): ask for a review; otherwise the store page
    thanks: listingUrl
      ? fr
        ? `${hello}\nMerci d'avoir loué ${vehicle} avec nous ! Nous espérons que tout s'est bien passé.\nSi vous avez apprécié, un petit avis sur rents.ma nous aiderait beaucoup : ${listingUrl}${sign}`
        : `${hello}\nThank you for renting ${vehicle} with us! We hope you enjoyed it.\nIf you did, a short review on rents.ma would help us a lot: ${listingUrl}${sign}`
      : fr
        ? `${hello}\nMerci d'avoir loué ${vehicle} avec nous ! Nous espérons que tout s'est bien passé.\nPour votre prochaine location : ${storeLink}${sign}`
        : `${hello}\nThank you for renting ${vehicle} with us! We hope you enjoyed it.\nFor your next rental: ${storeLink}${sign}`,
  };
  return T[key] || T.confirmation;
}
