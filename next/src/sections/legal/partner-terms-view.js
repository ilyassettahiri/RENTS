'use client';

import PropTypes from 'prop-types';

import LegalView from 'src/sections/legal/legal-view';
import { PARTNER_TERMS } from 'src/sections/legal/partner-terms-content';

// Partner terms page (/partners/terms, /fr/partners/terms), same layout as the other legal pages.

export default function PartnerTermsView({ lang = 'en' }) {
  return <LegalView doc={PARTNER_TERMS[lang === 'fr' ? 'fr' : 'en']} lang={lang} heroWidth="md" current="partners" />;
}

PartnerTermsView.propTypes = { lang: PropTypes.string };
