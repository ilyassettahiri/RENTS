// Labels and colours for store statuses, shared by the overview and the companies pages.

export const APPROVAL = {
  pending_review: { label: 'Waiting for review', color: 'warning' },
  approved: { label: 'Approved', color: 'success' },
  rejected: { label: 'Rejected', color: 'error' },
  suspended: { label: 'Suspended', color: 'error' },
};

/** Subscription as one label: from subscription_status + stage (Onlinestore::subscriptionStage). */
export function subscriptionLabel(store) {
  // admin/overview sends "stage", admin/stores sends "subscription_stage"
  const stage = store.stage ?? store.subscription_stage;
  if (store.subscription_status === 'free') return { label: 'Free (owner)', color: 'default' };
  if (store.admin_status !== 'approved') return { label: '—', color: 'default' };
  if (stage === 'hidden') return { label: 'Unpaid: hidden', color: 'error' };
  if (stage === 'overdue') return { label: 'Payment due', color: 'warning' };
  if (stage === 'remind_1' || stage === 'remind_7') {
    return { label: store.subscription_status === 'trial' ? 'Free month ending' : 'Ending soon', color: 'info' };
  }
  if (store.subscription_status === 'trial') return { label: 'Free month', color: 'info' };
  return { label: 'Paid', color: 'success' };
}

export function fDay(iso) {
  return iso ? new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';
}

export function fDh(amount) {
  return `${Number(amount || 0).toLocaleString('fr-FR')} DH`;
}
