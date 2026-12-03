'use client';

import dynamic from 'next/dynamic';
import PropTypes from 'prop-types';
import { useRef, useState, useEffect, useCallback } from 'react';

import { RouterLink } from 'src/routes/components';
import { paths as getPaths } from 'src/routes/paths';

import useAuthDialog from 'src/hooks/use-authdialog';

import { trackEvent } from 'src/utils/analytics';
import { waLink, hasPhone } from 'src/utils/whatsapp';
import { localizeAltText } from 'src/utils/listing-seo';
import { capitalizeFirstLetter } from 'src/utils/format-time';
import { unitKey, formatMad, priceUnit, longStayTeaser } from 'src/utils/price-display';

import { useFavorite } from 'src/context/favorites';
import { useGuidePrice } from 'src/context/currency';
import { useTranslate } from 'src/locales/use-locales';

import BundleIcon from 'src/components/iconify/bundle-icon';

import styles from './listing-item.module.css';

// Listing card, rebuilt as plain HTML + CSS (same look as the previous MUI card).
// The card appears 16-24 times per page: with MUI every card ran ~20 styled components, five
// icon components and a photo slider while the page started on the visitor's phone.
// Now only the heart, call and WhatsApp buttons are interactive at start, and the photo slider
// loads for a card only when the visitor shows interest in it.

// The login form is downloaded only when someone opens the dialog.
const LoginDialog = dynamic(() => import('src/sections/auth/login-dialog'), { ssr: false });

// Real photo slider (Embla + MUI), loaded on demand. Until then the card shows a plain <img>.
const ListingPhotoSlider = dynamic(() => import('./listing-photo-slider'), { ssr: false });


const getListingHref = (category, city, url, paths) => {
  if (category === 'services') return `${paths.services.list}/${city}/${url}`;
  if (category === 'tours') return `${paths.tours.list}/${city}/${url}`;
  // Excursions have no detail page (and no API): link to the city's tours page instead of a 404.
  if (category === 'excursions') return `${paths.tours.list}/${city}`;
  if (category === 'activities') return `${paths.activities.list}/${city}/${url}`;
  return `${paths.travel.tour}/${city}/${category}/${url}`;
};

const ARROW_PREV =
  'M15.488 4.43a.75.75 0 0 1 .081 1.058L9.988 12l5.581 6.512a.75.75 0 1 1-1.138.976l-6-7a.75.75 0 0 1 0-.976l6-7a.75.75 0 0 1 1.057-.081';
const ARROW_NEXT =
  'M8.512 4.43a.75.75 0 0 1 1.057.082l6 7a.75.75 0 0 1 0 .976l-6 7a.75.75 0 0 1-1.138-.976L14.012 12L8.431 5.488a.75.75 0 0 1 .08-1.057';

function ArrowSvg({ d }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path fill="currentColor" fillRule="evenodd" clipRule="evenodd" d={d} />
    </svg>
  );
}

ArrowSvg.propTypes = { d: PropTypes.string.isRequired };

export default function ListingsItem({ tour }) {
  const { attributes } = tour;
  const {
    title,
    city,
    phone,
    per,
    is_favorited,
    saves,
    price,
    averageRating,
    totalReviews,
    category,
    url,
    id,
    images = [],
    seller,
  } = attributes;
  // The company renting it out (seller is an object; some old endpoints sent an empty array)
  const companyName = seller && !Array.isArray(seller) ? seller.name : null;
  const companyVerified = !!(seller && !Array.isArray(seller) && seller.verified);

  const { t, currentLang } = useTranslate();

  const formatGuide = useGuidePrice(); // visitor's currency (€ £ $)
  const paths = getPaths(currentLang.value);
  const isFr = currentLang.value === 'fr';

  // Older API responses have no totalReviews: then trust averageRating > 0.
  const hasRating =
    Number(averageRating) > 0 && (totalReviews === undefined || Number(totalReviews) > 0);

  const listingHref = getListingHref(category, city, url, paths);

  // Photo alt text in the page language (was always English, also on French pages).
  // (same wording as the listing pages' photos, activities and tours included)
  const photoAlt = localizeAltText(`${title} - ${category} for rent in ${city} - RENTS.ma`, isFr ? 'fr' : 'en');

  // MAD first (paid at pickup), visitor's currency as a guide: "100 MAD / day ≈ $10".
  const priceLabel = `${formatMad(price, currentLang.value)} / ${priceUnit(t(unitKey(per, category)))}`;
  const priceGuide = formatGuide(price, currentLang.value);
  const longStay = longStayTeaser(attributes);
  const currency = attributes.currency || 'MAD';

  // ---- Photo slider: loaded on interest ----
  const [slider, setSlider] = useState({ active: false, startAt: 0 });
  const activateSlider = useCallback(
    () => setSlider((prev) => (prev.active ? prev : { active: true, startAt: 0 })),
    []
  );
  const photoCount = Math.max(images.length, 1);

  // ---- Favourite ----
  // Shared favourites of the signed-in traveller (src/context/favorites.js)
  const { favorite, toggle: toggleFavorite } = useFavorite('listing', id, category, is_favorited);
  const { requireAuth, loginDialogOpen, handleLoginDialogClose } = useAuthDialog();

  const handleChangeFavorite = useCallback(() => requireAuth(toggleFavorite), [requireAuth, toggleFavorite]);

  // ---- Call box ----
  const [callOpen, setCallOpen] = useState(false);
  const actionsRef = useRef(null);

  useEffect(() => {
    if (!callOpen) return undefined;
    const close = (event) => {
      if (event.type === 'keydown' && event.key !== 'Escape') return;
      if (event.type === 'pointerdown' && actionsRef.current?.contains(event.target)) return;
      setCallOpen(false);
    };
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('pointerdown', close);
      document.removeEventListener('keydown', close);
    };
  }, [callOpen]);

  // A real link (was window.open in a click handler, which phones can block as a popup).
  const whatsappHref = waLink({
    phone,
    lang: currentLang.value,
    kind: 'listing',
    name: title,
    url: `https://rents.ma${listingHref}`,
  });

  const firstPhoto = images[0]?.picturesmall;

  return (
    <>
      <article className={styles.card}>
        {/* Photo: plain image until the visitor shows interest, then the real slider */}
        <div
          className={styles.media}
          onPointerEnter={activateSlider}
          onTouchStart={activateSlider}
          onFocus={activateSlider}
        >
          {slider.active ? (
            <ListingPhotoSlider
              images={images.length ? images : [{ picturesmall: firstPhoto }]}
              href={listingHref}
              title={title}
              photoAlt={photoAlt}
              startAt={slider.startAt}
            />
          ) : (
            <>
              <RouterLink href={listingHref} className={styles.photoLink} aria-label={title}>
                {firstPhoto ? (
                  <img
                    className={styles.photo}
                    src={`${process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL}${firstPhoto}`}
                    alt={photoAlt}
                    loading="lazy"
                    decoding="async"
                  />
                ) : (
                  <div className={styles.photo} />
                )}
              </RouterLink>

              {photoCount > 1 && (
              <div className={styles.counter}>
                <button type="button" className={styles.arrow} aria-label={t('Previous')} disabled>
                  <ArrowSvg d={ARROW_PREV} />
                </button>
                <span className={styles.counterLabel}>1/{photoCount}</span>
                <button
                  type="button"
                  className={styles.arrow}
                  aria-label={t('Next')}
                  disabled={photoCount < 2}
                  onClick={() => setSlider({ active: true, startAt: 1 })}
                >
                  <ArrowSvg d={ARROW_NEXT} />
                </button>
              </div>
              )}
            </>
          )}

          {/* Price & favourite overlay */}
          <div className={styles.overlay}>
            <span className={styles.price}>
              {priceLabel}
              {priceGuide && <span className={styles.priceGuide}> {priceGuide}</span>}
            </span>
            <button
              type="button"
              className={`${styles.heart} ${favorite ? styles.heartOn : ''}`}
              onClick={handleChangeFavorite}
              aria-pressed={favorite}
              aria-label={t('Mark as favorite')}
            >
              <BundleIcon sprite icon={favorite ? 'solar:heart-bold' : 'solar:heart-linear'} size={20} />
            </button>
          </div>
        </div>

        {/* Title & rating */}
        <div className={styles.titleRow}>
          <RouterLink href={listingHref} className={styles.titleLink}>
            <p className={styles.title}>{capitalizeFirstLetter(title)}</p>
          </RouterLink>

          {/* Real rating only when there are reviews; otherwise "New" (it used to show a fake 5.0) */}
          {hasRating ? (
            <span className={styles.rating}>
              <BundleIcon sprite icon="solar:star-bold" size={16} className={styles.star} />
              {parseFloat(averageRating).toFixed(1)}
            </span>
          ) : (
            <span className={styles.newLabel}>{isFr ? 'Nouveau' : 'New'}</span>
          )}
        </div>

        {/* Who rents it out: the company (and its verified badge when the API sends it) */}
        {companyName && (
          <span className={styles.company}>
            <BundleIcon
              sprite
              icon={companyVerified ? 'solar:verified-check-bold-duotone' : 'solar:user-bold-duotone'}
              size={16}
              className={companyVerified ? styles.companyVerified : styles.companyIcon}
            />
            <span className={styles.companyName}>{companyName}</span>
          </span>
        )}

        {/* Lower price per day for long rentals, when the company set one (weekly / monthly prices) */}
        {longStay && (
          <span className={styles.longStay}>
            {t('longStayFrom', { price: formatMad(longStay.price, currentLang.value, currency), days: longStay.days })}
          </span>
        )}

        {/* Social proof: travellers who saved it (only sent where ranking uses it, e.g. home page) */}
        {Number(saves) >= 2 && (
          <span className={styles.savesLabel}>
            <BundleIcon sprite icon="solar:heart-bold" size={14} className={styles.savesIcon} />
            {t('savedByCount', { count: Number(saves) })}
          </span>
        )}

        <hr className={styles.divider} />

        {/* Location & contact */}
        <div className={styles.footerRow}>
          <div className={styles.city}>
            <BundleIcon sprite icon="solar:map-point-wave-bold-duotone" size={20} className={styles.cityIcon} />
            <span className={styles.cityName}>{capitalizeFirstLetter(city)}</span>
          </div>

          <div className={styles.actions} ref={actionsRef}>
            {hasPhone(phone) && (
              <button
                type="button"
                className={`${styles.iconButton} ${callOpen ? styles.iconButtonActive : ''}`}
                aria-label={t('Call seller')}
                aria-expanded={callOpen}
                onClick={() => setCallOpen((open) => !open)}
              >
                <BundleIcon sprite icon="solar:phone-calling-bold-duotone" size={20} />
              </button>
            )}

            {whatsappHref && (
              <a
                href={whatsappHref}
                onClick={() => trackEvent('contact_whatsapp', { place: 'card', page_path: window.location.pathname })}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.iconButton}
                aria-label={t('WhatsApp seller')}
              >
                <BundleIcon sprite icon="logos:whatsapp-icon" size={18} />
              </a>
            )}

            {callOpen && (
              <div className={styles.callBox} role="dialog" aria-label={t('Call seller')}>
                <BundleIcon sprite icon="solar:phone-calling-bold-duotone" size={22} className={styles.callIcon} />
                <a
                  href={`tel:${phone}`}
                  className={styles.callNumber}
                  onClick={() => trackEvent('contact_call', { place: 'card', page_path: window.location.pathname })}
                >
                  {phone}
                </a>
              </div>
            )}
          </div>
        </div>
      </article>

      {loginDialogOpen && <LoginDialog open onClose={handleLoginDialogClose} />}
    </>
  );
}

ListingsItem.propTypes = {
  tour: PropTypes.shape({
    attributes: PropTypes.shape({
      title: PropTypes.string.isRequired,
      city: PropTypes.string.isRequired,
      price: PropTypes.oneOfType([PropTypes.number, PropTypes.string]).isRequired,
      weekly_price: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
      monthly_price: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
      currency: PropTypes.string,
      phone: PropTypes.string.isRequired,
      averageRating: PropTypes.number,
      totalReviews: PropTypes.number,
      per: PropTypes.string,
      is_favorited: PropTypes.oneOfType([PropTypes.number, PropTypes.bool]),
      saves: PropTypes.number,
      created_at: PropTypes.string,
      category: PropTypes.string.isRequired,
      url: PropTypes.string.isRequired,
      id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
      images: PropTypes.array,
      seller: PropTypes.oneOfType([PropTypes.array, PropTypes.object]),
    }).isRequired,
  }).isRequired,
};
