'use client';

import PropTypes from 'prop-types';

import LegalView from 'src/sections/legal/legal-view';
import { TERMS } from 'src/sections/legal/legal-content';

// ----------------------------------------------------------------------

export default function TermconditionView({ lang = 'en' }) {
  return <LegalView doc={TERMS[lang === 'fr' ? 'fr' : 'en']} lang={lang} heroWidth="md" current="terms" />;
}

TermconditionView.propTypes = {
  lang: PropTypes.string,
};
