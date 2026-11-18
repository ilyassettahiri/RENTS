// Bookings made on rents.ma only have dates (the customer picks days, not hours), so they are
// stored at midnight UTC. Shown in Morocco time that became a made-up "01:00" pickup time on the
// dashboard, the rental slip and the WhatsApp messages sent to customers. Bookings created from
// the dashboard always have a real time (09:00 by default).
export function hasBookingTime(iso) {
  if (!iso) return false;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return false;
  return !(d.getUTCHours() === 0 && d.getUTCMinutes() === 0 && d.getUTCSeconds() === 0);
}

// toLocaleString options with the hour and minute only when the booking has a time
export function withBookingTime(iso, options) {
  if (hasBookingTime(iso)) return { ...options, hour: "2-digit", minute: "2-digit" };
  const { hour, minute, hourCycle, ...rest } = options;
  return rest;
}
