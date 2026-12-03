'use client';

import dayjs from 'dayjs';
import dynamic from 'next/dynamic';
import PropTypes from 'prop-types';
import { useRef, useState, useEffect, useCallback } from 'react';

import { paths as getPaths } from 'src/routes/paths';

import useAuthDialog from 'src/hooks/use-authdialog';

import { waLink, hasPhone } from 'src/utils/whatsapp';
import { fShortenNumber } from 'src/utils/format-number';
import { capitalizeFirstLetter } from 'src/utils/format-time';

import { useFavorite } from 'src/context/favorites';
import { useTranslate } from 'src/locales/use-locales';
import FavoriteIcon from 'src/assets/icons/FavoriteIcon';
import StarFilledIcon from 'src/assets/icons/StarFilledIcon';
import FavoriteFilledIcon from 'src/assets/icons/FavoriteFilledIcon';

import BundleIcon from 'src/components/iconify/bundle-icon';

import Verified from 'src/sections/components/listings/list/verified';

import styles from './store-hero.module.css';

// Store banner, rebuilt as plain HTML + CSS (same look as the previous MUI banner).
// - The cover is a real <img> (was a CSS background found late by the browser; it is the
//   page's largest element).
// - The login dialog loads only when needed (it was always mounted).
// - The share menu now really shares (its items only closed the menu before).

const LoginDialog = dynamic(() => import('src/sections/auth/login-dialog'), { ssr: false });

const IMAGE_BASE = process.env.NEXT_PUBLIC_IMAGE_BASE_URL;

export default function StoreHero({ StoreData }) {
  const { t, currentLang } = useTranslate();
  const paths = getPaths(currentLang.value);

  const {
    name,
    id,
    is_favorited,
    city,
    phone = '',
    zip,
    average_rating,
    address,
    picture,
    created_at,
    url,
    total_reviews,
    profile,
    verified,
    listings,
  } = StoreData.attributes;

  // Trust badges under the store card (verified company, city, how payment and cancellation work)
  const listingCount = Array.isArray(listings) ? listings.length : 0;
  const trust = [
    verified && { icon: 'solar:verified-check-bold-duotone', label: t('verifiedCompany'), title: t('verifiedCompanyTooltip'), strong: true },
    city && { icon: 'solar:map-point-bold-duotone', label: capitalizeFirstLetter(city) },
    listingCount > 0 && { icon: 'solar:list-bold-duotone', label: t('storeListingsCount', { count: listingCount }) },
    { icon: 'solar:hand-money-bold-duotone', label: t('heroChipPay') },
    { icon: 'solar:calendar-mark-bold-duotone', label: t('heroChipCancel') },
  ].filter(Boolean);

  const year = dayjs(created_at).format('YYYY');
  const storeUrl = `https://rents.ma${paths.eCommerce.stores}/${url}`;
  const ratingLabel = Number.isInteger(average_rating) ? `${average_rating}.0` : average_rating;

  // ---- Favourite ----
  const { favorite: isFavorited, toggle: toggleFavorite } = useFavorite('store', id, null, is_favorited);
  const { requireAuth, loginDialogOpen, handleLoginDialogClose } = useAuthDialog();

  const handleChangeFavorite = useCallback(() => requireAuth(toggleFavorite), [requireAuth, toggleFavorite]);

  // ---- Panels (phone number, location, share): one open at a time ----
  const [panel, setPanel] = useState(null);
  const [copied, setCopied] = useState(false);
  const toolbarRef = useRef(null);
  const toggle = (name_) => setPanel((open) => (open === name_ ? null : name_));

  useEffect(() => {
    if (!panel) return undefined;
    const close = (event) => {
      if (event.type === 'keydown' && event.key !== 'Escape') return;
      if (event.type === 'pointerdown' && toolbarRef.current?.contains(event.target)) return;
      setPanel(null);
    };
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('pointerdown', close);
      document.removeEventListener('keydown', close);
    };
  }, [panel]);

  // wa.me needs the full international number, digits only (the old code built it but
  // then used the raw number). A real link: window.open could be blocked as a popup on phones.
  const whatsappHref = waLink({ phone, lang: currentLang.value, kind: 'store', name, url: storeUrl });

  const shareText = encodeURIComponent(`${name} - RENTS.ma`);
  const shareUrl = encodeURIComponent(storeUrl);
  const shareLinks = [
    { label: 'WhatsApp', icon: 'ic:baseline-whatsapp', color: '#25D366', href: `https://wa.me/?text=${shareText}%20${shareUrl}` },
    { label: 'Facebook', icon: 'eva:facebook-fill', color: '#1877F2', href: `https://www.facebook.com/sharer/sharer.php?u=${shareUrl}` },
    { label: 'X (Twitter)', icon: 'eva:twitter-fill', color: '#000000', href: `https://twitter.com/intent/tweet?url=${shareUrl}&text=${shareText}` },
    { label: 'LinkedIn', icon: 'eva:linkedin-fill', color: '#0A66C2', href: `https://www.linkedin.com/sharing/share-offsite/?url=${shareUrl}` },
  ];

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(storeUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Copy failed:', error);
    }
  };

  return (
    <>
      <div className={styles.hero}>
        <div className={styles.cover}>
          {picture && (
            <img
              className={styles.coverImg}
              src={`${IMAGE_BASE}${picture}`}
              alt={name}
              loading="eager"
              // The banner photo is the largest thing on screen: fetch it first (React 18: lowercase)
              // eslint-disable-next-line react/no-unknown-property
              fetchpriority="high"
              decoding="async"
            />
          )}
          <div className={styles.coverShade} />
        </div>

        <div className={styles.cardWrap}>
          <div className={styles.card}>
            <div className={styles.row}>
              {/* Profile */}
              <div className={styles.profile}>
                <img
                  className={styles.avatar}
                  src={`${IMAGE_BASE}${profile}`}
                  alt={name}
                  width={88}
                  height={88}
                  decoding="async"
                />
                <div className={styles.details}>
                  <div className={styles.nameRow}>
                    {/* The visible store name is the page H1 (the server section below uses an H2) */}
                    <h1 className={styles.name}>{capitalizeFirstLetter(name)}</h1>
                    {verified && <Verified />}
                  </div>
                  <div className={styles.meta}>
                    <span className={styles.since}>
                      {t('Membersince')} {year}
                    </span>
                    <span className={styles.dot}>•</span>
                    <span className={styles.rating}>
                      <StarFilledIcon color="#FFAB00" width={16} />
                      {/* no reviews yet: "New" (a "0.0 (0 Reviews)" score put guests off) */}
                      {Number(total_reviews) > 0 ? (
                        <>
                          <span className={styles.ratingValue}>{ratingLabel}</span>
                          <span>
                            ({fShortenNumber(total_reviews)} {t('Reviews')})
                          </span>
                        </>
                      ) : (
                        <span className={styles.ratingValue}>{t('New')}</span>
                      )}
                    </span>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className={styles.toolbar} ref={toolbarRef}>
                {hasPhone(phone) && (
                  <button
                    type="button"
                    className={`${styles.action} ${panel === 'call' ? styles.actionActive : ''}`}
                    onClick={() => toggle('call')}
                    aria-label={t('Call Seller')}
                    title={t('Call Seller')}
                    aria-expanded={panel === 'call'}
                  >
                    <BundleIcon icon="solar:phone-calling-bold-duotone" size={22} />
                  </button>
                )}

                {whatsappHref && (
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${styles.action} ${styles.whatsapp}`}
                    aria-label={t('WhatsApp store')}
                    title="WhatsApp"
                  >
                    <BundleIcon icon="ic:baseline-whatsapp" size={22} />
                  </a>
                )}

                <button
                  type="button"
                  className={`${styles.action} ${panel === 'map' ? styles.actionActive : ''}`}
                  onClick={() => toggle('map')}
                  aria-label={t('Location Info')}
                  title={t('Location Info')}
                  aria-expanded={panel === 'map'}
                >
                  <BundleIcon icon="solar:map-point-bold-duotone" size={22} />
                </button>

                <button
                  type="button"
                  className={`${styles.action} ${panel === 'share' ? styles.actionActive : ''}`}
                  onClick={() => toggle('share')}
                  aria-label={t('Share Store')}
                  title={t('Share Store')}
                  aria-expanded={panel === 'share'}
                >
                  <BundleIcon icon="solar:share-bold-duotone" size={22} />
                </button>

                <span className={styles.separator} />

                <button
                  type="button"
                  className={styles.action}
                  onClick={handleChangeFavorite}
                  aria-pressed={isFavorited}
                  aria-label={isFavorited ? t('Remove Favorite') : t('Add Favorite')}
                  title={isFavorited ? t('Remove Favorite') : t('Add Favorite')}
                >
                  {isFavorited ? <FavoriteFilledIcon color="#EF4444" /> : <FavoriteIcon color="black" />}
                </button>

                {panel === 'call' && (
                  <div className={styles.panel} role="dialog" aria-label={t('Call Seller')}>
                    <div className={styles.panelRow}>
                      <span className={styles.panelIcon}>
                        <BundleIcon icon="solar:phone-bold-duotone" size={20} />
                      </span>
                      <span>
                        <span className={styles.panelCaption}>{t('Phone Number')}</span>
                        <a href={`tel:${phone}`} className={styles.panelPhone}>
                          {phone}
                        </a>
                      </span>
                    </div>
                  </div>
                )}

                {panel === 'map' && (
                  <div className={styles.panel} role="dialog" aria-label={t('Store Location')}>
                    <p className={styles.panelTitle}>{t('Store Location')}</p>
                    <span className={styles.panelText}>
                      <BundleIcon icon="solar:map-point-line-duotone" size={18} />
                      {address || t('Address not specified')}
                    </span>
                    {(city || zip) && (
                      <span className={styles.panelSub}>{[city, zip].filter(Boolean).join(', ')}</span>
                    )}
                  </div>
                )}

                {panel === 'share' && (
                  <div className={styles.panel} role="dialog" aria-label={t('Share Store')}>
                    <div className={styles.shareList}>
                      {shareLinks.map((item) => (
                        <a
                          key={item.label}
                          href={item.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={styles.shareItem}
                          onClick={() => setPanel(null)}
                        >
                          <BundleIcon icon={item.icon} size={20} style={{ color: item.color }} />
                          {item.label}
                        </a>
                      ))}
                      <button type="button" className={styles.shareItem} onClick={handleCopyLink}>
                        <BundleIcon icon="solar:link-bold" size={20} />
                        {copied ? t('Link copied') : t('Copy link')}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <ul className={styles.trust}>
              {trust.map((item) => (
                <li key={item.label} className={`${styles.trustItem} ${item.strong ? styles.trustStrong : ''}`} title={item.title}>
                  <BundleIcon icon={item.icon} size={16} />
                  {item.label}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {loginDialogOpen && <LoginDialog open onClose={handleLoginDialogClose} />}
    </>
  );
}

StoreHero.propTypes = {
  StoreData: PropTypes.shape({
    attributes: PropTypes.shape({
      name: PropTypes.string,
      verified: PropTypes.bool,
      city: PropTypes.string,
      phone: PropTypes.string,
      average_rating: PropTypes.number,
      picture: PropTypes.string,
      created_at: PropTypes.string,
      profile: PropTypes.string,
      address: PropTypes.string,
      zip: PropTypes.string,
      id: PropTypes.number,
      is_favorited: PropTypes.oneOfType([PropTypes.number, PropTypes.bool]),
      listings: PropTypes.array,
      url: PropTypes.string,
      total_reviews: PropTypes.number,
    }).isRequired,
  }).isRequired,
};
