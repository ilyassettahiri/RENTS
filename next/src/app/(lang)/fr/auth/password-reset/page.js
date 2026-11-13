import PropTypes from 'prop-types';

import PasswordResetView from 'src/sections/auth/password-reset-view';

// ----------------------------------------------------------------------

// French password reset page. It was missing, so /fr/auth/password-reset showed a fake
// listing page ("Location Password-reset à Auth") that Google could index.
// Kept out of Google by fr/auth/layout.js (noindex).
export const metadata = {
  title: 'Réinitialiser votre mot de passe - RENTS.ma',
  description: 'Choisissez un nouveau mot de passe pour votre compte RENTS.ma.',
  alternates: {
    canonical: 'https://rents.ma/fr/auth/password-reset',
    languages: {
      en: 'https://rents.ma/en/auth/password-reset',
      fr: 'https://rents.ma/fr/auth/password-reset',
    },
  },
};

export default function PasswordResetPage({ searchParams }) {
  return <PasswordResetView searchParams={searchParams} />;
}

PasswordResetPage.propTypes = {
  searchParams: PropTypes.object.isRequired,
};
