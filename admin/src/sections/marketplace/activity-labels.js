// Plain-English sentences for the activity history (GET admin/activity).

import { fDh } from './status';

const FIELD = {
  status: 'status', admin_status: 'approval', subscription_status: 'subscription', subscription_ends_at: 'paid until',
  payment_status: 'payment', price: 'price', total: 'total', reservationstart: 'start', reservationsend: 'end', rating: 'rating',
};

export const DOC_LABEL = {
  rc: 'Commercial register extract', ice: 'ICE certificate', tp: 'Taxe professionnelle', manager_id: "Manager's ID",
  transport_authorization: 'Car rental authorization', insurance: 'Insurance certificate',
  liability_insurance: 'Civil liability insurance',
};

// Reasons a traveller can give when reporting a problem (POST reports)
export const REPORT_REASON = {
  not_as_described: 'Not as described', no_show: "Company didn't show up", different_price: 'Different price asked',
  safety: 'Safety problem', scam: 'Suspected scam', other: 'Other',
};

const val = (v) => (v === null || v === undefined || v === '' ? '—' : String(v));

/** 159744 -> "156 KB" (database backups) */
const fSize = (b) => (b >= 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);

/** "status: active → inactive, price: 100 → 150" plus the other changed fields by name. */
export function changesText(details) {
  if (!details) return '';
  const parts = Object.entries(details.values || {}).map(([k, [a, b]]) => `${FIELD[k] || k}: ${val(a)} → ${val(b)}`);
  const others = (details.fields || []).filter((f) => !(details.values || {})[f]);
  if (others.length) parts.push(`changed ${others.join(', ')}`);
  if (details.private_fields_changed) parts.push('private details changed');
  return parts.join(' · ');
}

const T = {
  'account.created': () => 'Created an account',
  'account.signed_in': () => 'Signed in',
  'account.sign_in_failed': () => 'Failed sign-in (wrong password)',
  'account.sign_in_blocked': () => 'Tried to sign in while suspended',
  'account.updated': (d) => `Updated their profile (${changesText(d)})`,
  'account.email_changed': () => 'Changed the account email',
  'account.password_changed': () => 'Changed the password',
  'account.status_changed': (d) => `Account ${changesText(d)}`,
  'account.suspended': (d) => `Suspended the account${d?.reason ? `: “${d.reason}”` : ''}`,
  'account.reactivated': () => 'Reactivated the account',
  'account.deleted': () => 'Deleted the account',
  'listing.created': (d) => `Created listing “${d?.title || ''}”`,
  'listing.updated': (d) => `Edited listing “${d?.title || ''}” (${changesText(d)})`,
  'listing.status_changed': (d) => `Listing “${d?.title || ''}”: ${changesText(d)}`,
  'listing.moderated': (d) => `Listing “${d?.title || ''}”: ${changesText(d)}`,
  'listing.suspended_by_admin': (d) => `Suspended listing “${d?.title || ''}”${d?.reason ? `: “${d.reason}”` : ''}`,
  'listing.restored_by_admin': (d) => `Put listing “${d?.title || ''}” back online`,
  'listing.deleted': (d) => `Deleted listing “${d?.title || ''}”`,
  'listing.dates_reminder_sent': (d) => `Reminder sent: booking dates of “${d?.title || ''}” end on ${d?.enddate || ''}`,
  'booking.created': (d) => `New booking${d?.listing ? ` for “${d.listing}”` : ''}${d?.total ? ` · ${fDh(d.total)}` : ''}${d?.start ? ` · ${d.start} → ${d.end}` : ''}`,
  'booking.status_changed': (d) => `Booking${d?.listing ? ` for “${d.listing}”` : ''}: ${changesText(d)}`,
  'booking.updated': (d) => `Changed a booking (${changesText(d)})`,
  'booking.deleted': () => 'Deleted a booking',
  'booking.status_changed_by_admin': (d) => `Booking ${changesText(d)} by rents.ma${d?.reason ? `: “${d.reason}”` : ''}`,
  'report.created': (d) => `Reported a problem: ${REPORT_REASON[d?.reason] || d?.reason || ''}`,
  'report.resolved': () => 'Marked a report as resolved',
  'report.reopened': () => 'Reopened a report',
  'store.created': (d) => `Created store “${d?.name || ''}”`,
  'store.updated': (d) => `Edited store details (${changesText(d)})`,
  'store.approval_changed': (d) => `Store ${changesText(d)}${d?.reason ? `: “${d.reason}”` : ''}`,
  'store.subscription_changed': (d) => `Subscription ${changesText(d)}`,
  'store.reminder_sent': (d) => `Sent a subscription reminder (${d?.email || ''})`,
  'store.message_sent': (d) => `Emailed the company: “${d?.subject || ''}”`,
  'store.deleted': (d) => `Deleted store “${d?.name || ''}”`,
  'review.created': (d) => `Posted a ${'★'.repeat(d?.rating || 0)} review${d?.listing ? ` on “${d.listing}”` : ''}`,
  'review.status_changed': (d) => `Review ${changesText(d)}`,
  'review.updated': (d) => `Edited a review (${changesText(d)})`,
  'review.deleted': () => 'Deleted a review',
  'payment.receipt_sent': (d) => `Declared a payment of ${fDh(d?.amount)} for ${d?.months} month(s) (${d?.method === 'cash' ? 'cash' : 'bank transfer'})`,
  'payment.receipt_confirmed': (d) => `Confirmed a payment of ${fDh(d?.amount)} (${d?.months} month(s))`,
  'payment.receipt_rejected': (d) => `Refused a payment receipt${d?.reason ? `: “${d.reason}”` : ''}`,
  'payment.recorded': (d) => `Recorded a payment of ${fDh(d?.amount)} (${d?.method === 'cash' ? 'cash' : 'bank transfer'})`,
  'article.created': (d) => `Published article “${d?.title || ''}”`,
  'article.updated': (d) => `Edited article “${d?.title || ''}”`,
  'article.deleted': (d) => `Deleted article “${d?.title || ''}”`,
  'verification.details_saved': (d) => `Saved company details (${d?.legal_name || ''}, ${d?.legal_form || ''})`,
  'verification.document_uploaded': (d) => `Uploaded a document: ${DOC_LABEL[d?.document] || d?.document}${d?.replaced ? ' (replacing the previous one)' : ''}`,
  'verification.document_approved': (d) => `Approved document: ${DOC_LABEL[d?.document] || d?.document}`,
  'verification.document_rejected': (d) => `Refused document: ${DOC_LABEL[d?.document] || d?.document}${d?.reason ? `: “${d.reason}”` : ''}`,
  'verification.submitted': () => 'Sent the company application for review',
  'verification.reminder_sent': (d) => `Reminder sent: ${d?.missing || 0} item(s) missing in the verification`,
  'verification.terms_accepted': (d) => `Accepted the partner terms (version ${d?.version || ''})`,
  'settings.updated': (d) => `Changed settings: ${d?.price} DH / month, ${d?.trial_days} free days, ${d?.grace_days} grace days`,
  'backup.offsite_copied': (d) => `Database backup copied off the server: ${d?.file || ''}${d?.size ? ` (${fSize(d.size)})` : ''}${d?.copies ? ` · ${d.copies} ${d.copies === 1 ? 'copy' : 'copies'} kept` : ''}`,
  'backup.offsite_failed': (d) => `Database backup NOT copied off the server: ${d?.message || d?.reason || ''}`,
  'backup.files_copied': (d) =>
    `Photos and documents copied off the server: ${d?.copied ?? 0} new or changed file${d?.copied === 1 ? '' : 's'}${d?.bytes ? ` (${fSize(d.bytes)})` : ''}${d?.files ? ` · ${d.files} in all` : ''}${d?.moved ? ` · ${d.moved} deleted on the site, copies kept 30 days` : ''}`,
  'backup.files_failed': (d) => `Photos and documents NOT fully copied off the server: ${d?.message || ''}`,
};

export function describe(row) {
  const fn = T[row.action];
  return fn ? fn(row.details || {}) : row.action;
}

export const ROLE = {
  'super-admin': { label: 'rents.ma', color: 'primary' },
  seller: { label: 'Seller', color: 'info' },
  customer: { label: 'Customer', color: 'secondary' },
  system: { label: 'System', color: 'default' },
  guest: { label: 'Not signed in', color: 'warning' },
};

export const TYPE_LABEL = {
  verification: 'Verification', listing: 'Listings', booking: 'Bookings', store: 'Stores', review: 'Reviews', payment: 'Payments', report: 'Reports', account: 'Accounts', article: 'Articles', settings: 'Settings',
  backup: 'Backups',
};
