'use client';

import dynamic from 'next/dynamic';
import PropTypes from 'prop-types';
import { useRef, useState, useEffect, useCallback } from 'react';

import { paths as getPaths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import useAuthDialog from 'src/hooks/use-authdialog';
import { useTranslate } from 'src/locales/use-locales';
import { fCurrency } from 'src/utils/format-number';
import { capitalizeFirstLetter } from 'src/utils/format-time';
import { CATEGORIES, PLURAL_TO_SINGULAR, inCityFr } from 'src/utils/listing-seo';

import BundleIcon from 'src/components/iconify/bundle-icon';
import CrudService from 'src/services/cruds-service';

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

// Same prices as ProductPrice: listings are priced in MAD, shown in USD (en) or EUR (fr).
const CONVERSION_RATES = { MAD: 1, USD: 0.1, EUR: 0.1 };
const LANGUAGE_CURRENCY = { en: 'USD', fr: 'EUR' };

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
    price,
    averageRating,
    totalReviews,
    category,
    url,
    id,
    images = [],
  } = attributes;

  const { t, currentLang } = useTranslate();
  const paths = getPaths(currentLang.value);
  const isFr = currentLang.value === 'fr';

  // Older API responses have no totalReviews: then trust averageRating > 0.
  const hasRating =
    Number(averageRating) > 0 && (totalReviews === undefined || Number(totalReviews) > 0);

  const listingHref = getListingHref(category, city, url, paths);

  // Photo alt text in the page language (was always English, also on French pages).
  const categoryFr = CATEGORIES[PLURAL_TO_SINGULAR[category]]?.fr || category;
  const photoAlt = isFr
    ? `${title} - location de ${categoryFr} ${inCityFr(city)} - RENTS.ma`
    : `${title} - ${category} for rent in ${city} - RENTS.ma`;

  const toCurrency = LANGUAGE_CURRENCY[currentLang.value] || 'MAD';
  const convertedPrice = Number(price) * (CONVERSION_RATES[toCurrency] / CONVERSION_RATES.MAD);
  const priceLabel = `${fCurrency(convertedPrice, {
    localeCode: currentLang.numberFormat?.code,
    currency: toCurrency,
  })} / ${t(per || 'Day')}`;

  // ---- Photo slider: loaded on interest ----
  const [slider, setSlider] = useState({ active: false, startAt: 0 });
  const activateSlider = useCallback(
    () => setSlider((prev) => (prev.active ? prev : { active: true, startAt: 0 })),
    []
  );
  const photoCount = Math.max(images.length, 1);

  // ---- Favourite ----
  const [favorite, setFavorite] = useState(!!is_favorited);
  const { requireAuth, loginDialogOpen, handleLoginDialogClose } = useAuthDialog();

  useEffect(() => {
    setFavorite(!!is_favorited);
  }, [is_favorited]);

  const handleChangeFavorite = useCallback(() => {
    requireAuth(async () => {
      try {
        setFavorite((prev) => !prev);
        const response = await CrudService.createFavorite(category, id);
        setFavorite(!!response.favorite);
      } catch (error) {
        setFavorite((prev) => !prev);
        console.error('Failed to update favorite:', error);
      }
    });
  }, [requireAuth, category, id]);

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

  const handleWhatsApp = useCallback(() => {
    // wa.me needs the full international number, digits only.
    const international = phone.startsWith('+') ? phone : `+212${phone.replace(/^0/, '')}`;
    const message = encodeURIComponent(
      `Hello, I'm contacting you about this listing on RENTS.ma: "${title}" - https://rents.ma${listingHref}`
    );
    window.open(`https://wa.me/${international.replace(/\D/g, '')}?text=${message}`, '_blank');
  }, [phone, title, listingHref]);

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
            <span className={styles.price}>{priceLabel}</span>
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

        <hr className={styles.divider} />

        {/* Location & contact */}
        <div className={styles.footerRow}>
          <div className={styles.city}>
            <BundleIcon sprite icon="solar:map-point-wave-bold-duotone" size={20} className={styles.cityIcon} />
            <span className={styles.cityName}>{capitalizeFirstLetter(city)}</span>
          </div>

          <div className={styles.actions} ref={actionsRef}>
            <button
              type="button"
              className={`${styles.iconButton} ${callOpen ? styles.iconButtonActive : ''}`}
              aria-label={t('Call seller')}
              aria-expanded={callOpen}
              onClick={() => setCallOpen((open) => !open)}
            >
              <BundleIcon sprite icon="solar:phone-calling-bold-duotone" size={20} />
            </button>

            <button
              type="button"
              className={styles.iconButton}
              aria-label={t('WhatsApp seller')}
              onClick={handleWhatsApp}
            >
              <BundleIcon sprite icon="logos:whatsapp-icon" size={18} />
            </button>

            {callOpen && (
              <div className={styles.callBox} role="dialog" aria-label={t('Call seller')}>
                <BundleIcon sprite icon="solar:phone-calling-bold-duotone" size={22} className={styles.callIcon} />
                <a href={`tel:${phone}`} className={styles.callNumber}>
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
      phone: PropTypes.string.isRequired,
      averageRating: PropTypes.number,
      totalReviews: PropTypes.number,
      per: PropTypes.string,
      is_favorited: PropTypes.oneOfType([PropTypes.number, PropTypes.bool]),
      created_at: PropTypes.string,
      category: PropTypes.string.isRequired,
      url: PropTypes.string.isRequired,
      id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
      images: PropTypes.array,
      seller: PropTypes.oneOfType([PropTypes.array, PropTypes.object]),
    }).isRequired,
  }).isRequired,
};
