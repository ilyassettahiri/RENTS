import { withBookingTime } from "utils/booking-time";
// Printable rental slip for a reservation (opened in a new window, then the print dialog).
// Used at handover: who rents what, for which dates, how much is paid and still due, and
// signature lines, and blank lines filled in by hand at handover (ID, licence, plate, fuel / km,
// condition), as on a paper rental contract. Values are escaped before going into the page.

const esc = (v) =>
  String(v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const money = (n, locale) => `${(Number(n) || 0).toLocaleString(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} MAD`;

// onSite: activities, tours, excursions and services (utils/booking-kind). Nothing is handed over, so
// the slip has no vehicle lines (licence, plate, fuel / km, condition, deposit).
export default function printRentalSlip({ id, attributes: a = {}, store = {}, t, language, onSite = false }) {
  const locale = language === "fr" ? "fr-FR" : "en-GB";
  const when = (iso) =>
    iso ? new Date(iso).toLocaleString(locale, withBookingTime(iso, { weekday: "short", day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })) : "—";
  const days = a.reservationstart && a.reservationsend
    ? Math.max(1, Math.ceil((new Date(a.reservationsend) - new Date(a.reservationstart)) / 864e5))
    : null;
  const total = Number(a.total) || 0;
  const paid = Math.min(Number(a.total_paid) || 0, total);
  const due = Math.max(0, total - paid);
  const customer = a.name || `${a.first_name || ""} ${a.last_name || ""}`.trim();
  const payment = { ondelivery: t(onSite ? "Cash on site" : "Cash at pickup"), bank_transfer: t("Bank transfer"), creditcard: t("Card"), cmi: t("Card") }[a.payment_method] || a.payment_method || "—";
  const storeLine = [store.address, store.city].filter(Boolean).join(", ");

  const row = (label, value) => `<tr><th>${esc(label)}</th><td>${esc(value)}</td></tr>`;
  // Blank line to fill in by hand at handover (ID, licence, plate, fuel / km, condition)
  const blank = (label) => `<tr class="fill"><th>${esc(label)}</th><td></td></tr>`;

  const html = `<!doctype html>
<html lang="${language === "fr" ? "fr" : "en"}"><head><meta charset="utf-8">
<title>${esc(t(onSite ? "Booking slip" : "Rental slip"))} #RES-${esc(id)}</title>
<style>
  * { box-sizing: border-box; }
  body { font-family: -apple-system, "Segoe UI", Roboto, Arial, sans-serif; color: #1f2937; margin: 0; padding: 32px; font-size: 13px; }
  .head { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #1f2937; padding-bottom: 12px; margin-bottom: 18px; }
  h1 { font-size: 20px; margin: 0 0 4px; }
  .muted { color: #6b7280; }
  h2 { font-size: 13px; text-transform: uppercase; letter-spacing: .05em; margin: 18px 0 6px; color: #374151; }
  table { width: 100%; border-collapse: collapse; }
  th { text-align: left; width: 38%; font-weight: 600; padding: 5px 8px 5px 0; vertical-align: top; color: #4b5563; }
  td { padding: 5px 0; }
  tr + tr th, tr + tr td { border-top: 1px solid #f0f0f0; }
  .money td { font-weight: 600; }
  .due td { font-size: 15px; font-weight: 700; }
  .fill td { border-bottom: 1px dotted #9ca3af; height: 22px; }
  .notes { border: 1px solid #d1d5db; border-radius: 6px; height: 70px; margin-top: 4px; }
  .sign { display: flex; gap: 32px; margin-top: 40px; }
  .sign div { flex: 1; border-top: 1px solid #9ca3af; padding-top: 6px; color: #4b5563; }
  .foot { margin-top: 28px; font-size: 11px; color: #9ca3af; }
  @media print { body { padding: 16px; } .noprint { display: none; } }
</style></head><body>
<div class="head">
  <div>
    <h1>${esc(store.name || "RENTS.ma")}</h1>
    <div class="muted">${esc(storeLine)}</div>
    <div class="muted">${esc([store.phone, store.email].filter(Boolean).join(" · "))}</div>
    ${store.patente_number ? `<div class="muted">${esc(t("Patente"))}: ${esc(store.patente_number)}</div>` : ""}
  </div>
  <div style="text-align:right">
    <div style="font-size:16px;font-weight:700">${esc(t(onSite ? "Booking slip" : "Rental slip"))}</div>
    <div>#RES-${esc(id)}</div>
    <div class="muted">${esc(new Date().toLocaleDateString(locale))}</div>
  </div>
</div>

<h2>${esc(t("Customer"))}</h2>
<table>
  ${row(t("Full Name"), customer || "—")}
  ${row(t("Phone Number"), a.phone || "—")}
  ${row(t("Email"), a.email || "—")}
  ${a.nationality ? row(t("Nationality"), a.nationality) : ""}
  ${[a.address, a.city, a.country].filter(Boolean).length ? row(t("Address"), [a.address, a.city, a.country].filter(Boolean).join(", ")) : ""}
</table>

<h2>${esc(t(onSite ? "Booking" : "Rental"))}</h2>
<table>
  ${row(t(onSite ? "Listing" : "Vehicle / listing"), a.title || "—")}
  ${row(t(onSite ? "Start" : "Pickup"), when(a.reservationstart))}
  ${row(t(onSite ? "End" : "Return"), when(a.reservationsend))}
  ${days ? row(t("Duration"), `${days} ${days === 1 ? t("day") : t("days")}`) : ""}
  ${Number(a.persons) > (onSite ? 0 : 1) ? row(t("People"), String(Number(a.persons))) : ""}
</table>

<h2>${esc(t("Payment"))}</h2>
<table>
  <tr class="money"><th>${esc(t("Total"))}</th><td>${esc(money(total, locale))}</td></tr>
  <tr class="money"><th>${esc(t("Already paid"))}</th><td>${esc(money(paid, locale))}</td></tr>
  <tr class="due"><th>${esc(t("Still to pay"))}</th><td>${esc(money(due, locale))}</td></tr>
  ${row(t("Payment method"), payment)}
  ${onSite ? "" : blank(t("Deposit"))}
</table>

<h2>${esc(t(onSite ? "On the day" : "At handover"))}</h2>
<table>
  ${blank(t("ID / passport no."))}
  ${onSite ? "" : `${blank(t("Driving licence no."))}
  ${blank(t("Plate / serial no."))}
  ${blank(t("Fuel and km at pickup"))}
  ${blank(t("Fuel and km at return"))}`}
</table>
<div class="muted" style="margin-top:10px">${esc(t(onSite ? "Notes" : "Condition of the vehicle (scratches, damage)"))}</div>
<div class="notes"></div>

<div class="sign">
  <div>${esc(t("Customer signature"))}</div>
  <div>${esc(t(onSite ? "Provider signature" : "Seller signature"))}</div>
</div>
<div class="foot">${esc(t("Booked via RENTS.ma"))} · #RES-${esc(id)}</div>
<script>window.onload = function () { window.print(); };</script>
</body></html>`;

  const win = window.open("", "_blank");
  if (!win) return false; // pop-up blocked
  win.document.open();
  win.document.write(html);
  win.document.close();
  return true;
}
