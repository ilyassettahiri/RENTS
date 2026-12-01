import { redirect } from 'next/navigation';

// ----------------------------------------------------------------------

// Chat is off for launch (2026-12-01): travellers contact companies by WhatsApp or phone, and no
// page could start a conversation. Old links to the Messages page open the bookings instead.
export default function DashboardChatPage() {
  redirect('/en/dashboard/reservations');
}
