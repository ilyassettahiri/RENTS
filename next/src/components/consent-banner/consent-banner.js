'use client';

import { useRef, useState, useEffect } from 'react';

import { GA_ID, getConsent, setConsent, isValidGaId, CONSENT_OPEN_EVENT } from 'src/utils/consent';

import { useTranslate } from 'src/locales/use-locales';

import styles from './consent-banner.module.css';

// ----------------------------------------------------------------------

// Asks visitors whether Google Analytics may be used (see src/utils/consent.js). Shown until they
// choose, again after 6 months, and from the "Cookies" link in the footer. "Accept" and "Decline"
// look the same: declining is as easy as accepting. Nothing is shown when Google Analytics isn't
// set up (no NEXT_PUBLIC_GOOGLE_ANALYTICS_ID).
export default function ConsentBanner() {
  const { t, currentLang } = useTranslate();
  const [open, setOpen] = useState(false);
  const firstButton = useRef(null);
  const reopened = useRef(false);

  useEffect(() => {
    if (!isValidGaId(GA_ID)) return undefined;
    if (getConsent() === null) setOpen(true);
    const show = () => {
      reopened.current = true;
      setOpen(true);
    };
    window.addEventListener(CONSENT_OPEN_EVENT, show);
    return () => window.removeEventListener(CONSENT_OPEN_EVENT, show);
  }, []);

  // Opened from the footer link: move the keyboard focus to the banner
  useEffect(() => {
    if (open && reopened.current) firstButton.current?.focus();
  }, [open]);

  if (!open) return null;

  const choose = (choice) => {
    setConsent(choice);
    setOpen(false);
  };
  const privacyHref = currentLang?.value === 'fr' ? '/fr/privacy-policy#cookies' : '/privacy-policy#cookies';

  return (
    <section className={styles.banner} aria-label={t('cookieBannerTitle')}>
      <p className={styles.text}>
        <strong className={styles.title}>{t('cookieBannerTitle')}</strong>
        {t('cookieBannerText')}{' '}
        <a href={privacyHref} className={styles.link}>
          {t('cookieLearnMore')}
        </a>
      </p>
      <div className={styles.actions}>
        <button ref={firstButton} type="button" className={styles.button} onClick={() => choose('denied')}>
          {t('cookieDecline')}
        </button>
        <button type="button" className={styles.button} onClick={() => choose('granted')}>
          {t('cookieAccept')}
        </button>
      </div>
    </section>
  );
}
