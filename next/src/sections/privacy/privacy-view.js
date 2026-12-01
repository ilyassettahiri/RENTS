'use client';

import PropTypes from 'prop-types';

import LegalView from 'src/sections/legal/legal-view';
import { PRIVACY } from 'src/sections/legal/legal-content';

// ----------------------------------------------------------------------

export default function PrivacyView({ lang = 'en' }) {
  return <LegalView doc={PRIVACY[lang === 'fr' ? 'fr' : 'en']} lang={lang} current="privacy" />;
}

PrivacyView.propTypes = {
  lang: PropTypes.string,
};
