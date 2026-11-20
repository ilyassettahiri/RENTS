import { notFound } from 'next/navigation';

// Addresses that match no route at all (/frqs, /xyzabc) got Next.js's bare default 404, without
// the site header, footer or popular rental links, because the app has two root layouts. This
// catch-all sends them to (site)/not-found.js instead. Real routes always win over a catch-all.
export default function UnknownPage() {
  notFound();
}
