// Price of a rental before any discount, same rule as the API (Listing::rentalTotal) and the
// public site (next/src/utils/price-display.js), 2026-12-03:
// - per hour / tour / trip: counted once;
// - per week / month / year: started weeks, months, years;
// - per day / night: the monthly price per day from 30 days, the weekly one from 7, else the price.
const PER_BOOKING = ["hour", "tour", "trip"];
const DAYS_PER_UNIT = { week: 7, month: 30, year: 365 };

export function rentalQuote({ price, per, weekly_price: weekly, monthly_price: monthly } = {}, days = 1) {
  const base = Number(price) || 0;
  const unit = String(per || "").trim().toLowerCase();
  const d = Math.max(1, Number(days) || 1);
  if (PER_BOOKING.includes(unit)) return { total: base, rate: base, tier: null };
  if (DAYS_PER_UNIT[unit]) return { total: Math.ceil(d / DAYS_PER_UNIT[unit]) * base, rate: base, tier: null };
  const clean = (v) => (Number(v) > 0 && (base <= 0 || Number(v) <= base) ? Number(v) : null);
  const long = ["day", "night", ""].includes(unit);
  const m = long ? clean(monthly) : null;
  const w = long ? clean(weekly) : null;
  const [rate, tier] = m !== null && d >= 30 ? [m, "monthly"] : w !== null && d >= 7 ? [w, "weekly"] : [base, null];
  return { total: Math.round(d * rate * 100) / 100, rate, tier };
}

export default rentalQuote;
