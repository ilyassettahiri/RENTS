'use client';

import { GA_ID, isValidGaId, openConsent } from 'src/utils/consent';

import PhoneIcon from 'src/assets/icons/PhoneIcon';
import EmailIcon from 'src/assets/icons/EmailIcon';
import { useTranslate } from 'src/locales/use-locales';
import LocationIcon from 'src/assets/icons/LocationIcon';

import styles from './footer.module.css';

// Site footer, rebuilt as plain HTML + CSS (same look as the previous MUI footer).
// It is on every page: with MUI it ran ~40 styled components on every visit for static links.

const STATIC_URL = process.env.NEXT_PUBLIC_STATIC_IMAGE_BASE_URL;

const SOCIAL_LINKS = [
  { name: 'Facebook', href: 'https://www.facebook.com/profile.php?id=61556972157814', icon: 'facebook' },
  { name: 'Instagram', href: 'https://www.instagram.com/rents.ma', icon: 'instagram' },
  { name: 'Pinterest', href: 'https://www.pinterest.com/rents025', icon: 'pinterest' },
  { name: 'Twitter', href: 'https://x.com/rents0ma', icon: 'twitter' },
  { name: 'LinkedIn', href: 'https://www.linkedin.com/company/rents-ma', icon: 'linkedin' },
  { name: 'YouTube', href: 'https://www.youtube.com/@RENTS-ma', icon: 'youtube' },
];

export default function Footer() {
  const { t, currentLang } = useTranslate();
  const lang = currentLang?.value === 'fr' ? 'fr' : 'en';
  const currentYear = new Date().getFullYear();

  const links = [
    { href: lang === 'fr' ? '/fr/about' : '/about', label: t('about') || 'About Us' },
    { href: lang === 'fr' ? '/fr/contact-us' : '/contact-us', label: t('contactUs') || 'Contact Us' },
    { href: lang === 'fr' ? '/fr/faqs' : '/faqs', label: t('helpCenter') || 'Help Center' },
    { href: '/blog', label: t('blog') || 'Blog' },
    { href: lang === 'fr' ? '/fr/privacy-policy' : '/privacy-policy', label: t('privacyPolicy') || 'Privacy Policy' },
    { href: lang === 'fr' ? '/fr/terms-of-service' : '/terms-of-service', label: t('termsOfService') || 'Terms of Service' },
    // Providers had no visible way to list their rentals (the only link was commented out).
    // Now the partner page (offer, price, approval), which links to the sign-up form.
    { href: lang === 'fr' ? '/fr/partners' : '/partners', label: t('Become a partner') },
  ];

  // Main rental pages, linked from every page (visitors and Google), in the visitor's language.
  const rentalLinks = [
    { href: `/${lang}/tamraght/motorcycle-rentals`, label: t('Scooter rentals in Tamraght') },
    { href: `/${lang}/taghazout/motorcycle-rentals`, label: t('Scooter rentals in Taghazout') },
    { href: `/${lang}/agadir/motorcycle-rentals`, label: t('Scooter rentals in Agadir') },
    { href: `/${lang}/agadir/car-rentals`, label: t('Car rentals in Agadir') },
    { href: `/${lang}/tamraght/car-rentals`, label: t('Car rentals in Tamraght') },
    { href: `/${lang}/tamraght/surf-rentals`, label: t('Surfboard rentals in Tamraght') },
  ];

  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        <div className={styles.columns}>
          {/* Social & payment methods */}
          <div className={styles.column}>
            <h2 className={styles.heading}>{t('Connect with us') || 'Connect With Us'}</h2>

            <div className={styles.social}>
              {SOCIAL_LINKS.map((social) => (
                <a key={social.icon} href={social.href} target="_blank" rel="noopener noreferrer">
                  <img
                    src={`${STATIC_URL}/socialicon/${social.icon}.webp`}
                    alt={social.name}
                    width={35}
                    height={35}
                    loading="lazy"
                    decoding="async"
                  />
                </a>
              ))}
            </div>

            {/* How payment works. It showed Payzone / VISA / Mastercard logos, but nothing is paid
                online on RENTS.ma: travellers pay the company at pickup (2026-12-01). */}
            <div className={styles.payment}>
              <span className={styles.caption}>{t('footerPayTitle')}</span>
              <ul className={styles.payList}>
                <li>{t('footerPayOnline')}</li>
                <li>{t('footerPayPickup')}</li>
                <li>{t('footerPayFree')}</li>
              </ul>
            </div>
          </div>

          {/* Popular rentals */}
          <div className={`${styles.column} ${styles.columnNarrow}`}>
            <h2 className={styles.heading}>{t('Popular rentals')}</h2>
            <nav className={styles.links} aria-label={t('Popular rentals')}>
              {rentalLinks.map((link) => (
                <a key={link.href} href={link.href} className={styles.link}>
                  {link.label}
                </a>
              ))}
            </nav>
          </div>

          {/* Quick links */}
          <div className={`${styles.column} ${styles.columnNarrow}`}>
            <h2 className={styles.heading}>{t('Important links') || 'Important Links'}</h2>
            <nav className={styles.links}>
              {links.map((link) => (
                <a key={link.href} href={link.href} className={styles.link}>
                  {link.label}
                </a>
              ))}
              {/* Shows the cookie banner again, to change the Google Analytics choice */}
              {isValidGaId(GA_ID) && (
                <button type="button" className={`${styles.link} ${styles.linkButton}`} onClick={openConsent}>
                  {t('cookieSettings')}
                </button>
              )}
            </nav>
          </div>

          {/* Contact information */}
          <div className={`${styles.column} ${styles.columnWide}`}>
            <h2 className={styles.heading}>{t('Contact Information') || 'Contact Information'}</h2>

            <div className={styles.contact}>
              <p className={styles.company}>RENTS SARL AU</p>

              <div className={`${styles.contactRow} ${styles.contactRowTop}`}>
                <span className={styles.iconBox}>
                  <LocationIcon width={15} height={15} color="#4da3ff" />
                </span>
                <p className={styles.address}>Tamraght, Agadir 80023, {lang === 'fr' ? 'Maroc' : 'Morocco'}</p>
              </div>

              <div className={styles.contactRow}>
                <span className={styles.iconBox}>
                  <PhoneIcon width={14} height={14} color="#4da3ff" />
                </span>
                <a href="tel:+212673044836" className={styles.contactLink}>
                  +212 673-044836
                </a>
              </div>

              <div className={styles.contactRow}>
                <span className={styles.iconBox}>
                  <EmailIcon width={14} height={14} color="#4da3ff" />
                </span>
                {/* Was href="tel:…" (tapping the email started a phone call) */}
                <a href="mailto:contact@rents.ma" className={styles.contactLink}>
                  contact@rents.ma
                </a>
              </div>
            </div>
          </div>
        </div>

        <hr className={styles.divider} />

        <p className={styles.copyright}>
          © {currentYear} RENTS SARL AU. {t('allRightsReserved') || 'All rights reserved.'}
        </p>
      </div>
    </footer>
  );
}
