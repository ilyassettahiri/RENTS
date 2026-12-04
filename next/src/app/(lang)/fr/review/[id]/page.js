import PropTypes from 'prop-types';

import MainLayout from 'src/layouts/main';
import { NO_INDEX_ROBOTS } from 'src/app/no-index-metadata';

import ReviewInviteView from 'src/sections/review-invite/review-invite-view';

// ----------------------------------------------------------------------

// One-tap review page from the review email (signed link for one booking). Personal: kept out
// of Google, never cached.
export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Donnez votre avis | RENTS.ma',
  robots: NO_INDEX_ROBOTS,
};

export default function ReviewInvitePage({ params, searchParams }) {
  return (
    <MainLayout>
      <ReviewInviteView id={String(params.id)} exp={searchParams?.exp ? String(searchParams.exp) : ''} sig={searchParams?.sig ? String(searchParams.sig) : ''} initialRating={Number(searchParams?.rating) || 0} />
    </MainLayout>
  );
}

ReviewInvitePage.propTypes = {
  params: PropTypes.shape({ id: PropTypes.string }),
  searchParams: PropTypes.object,
};
