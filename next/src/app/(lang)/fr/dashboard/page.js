import { redirect } from 'next/navigation';

// /fr/dashboard had no page: signed-in customers who typed it got a 404. Send them to their bookings.
export default function DashboardIndexPage() {
  redirect('/fr/dashboard/reservations');
}
