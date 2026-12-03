'use client';

import dynamic from 'next/dynamic';
import PropTypes from 'prop-types';
import { useState, useCallback } from 'react';

import { RouterLink } from 'src/routes/components';
import { paths as getPaths } from 'src/routes/paths';

import useAuthDialog from 'src/hooks/use-authdialog';
import { useFavorite } from 'src/context/favorites';

import { capitalizeFirstLetter } from 'src/utils/format-time';
import { unitKey, formatMad, priceUnit, longStayTeaser } from 'src/utils/price-display';

import { useGuidePrice } from 'src/context/currency';
import { useTranslate } from 'src/locales/use-locales';

import { STORE_CATEGORIES } from 'src/sections/business-list/storeFilters';

import styles from './store-view-grid-item.module.css';

// Store grid card, rebuilt as plain HTML + CSS (same look as the previous MUI card).
// A store page shows 24 of these: with MUI each card ran styled components, a star-rating
// component, a photo slider and its own (always mounted) login dialog while the page started.


// The login form is downloaded and mounted only when someone opens the dialog.
const LoginDialog = dynamic(() => import('src/sections/auth/login-dialog'), { ssr: false });

// Real photo slider, loaded for a card only when the visitor shows interest in it.
const ListingPhotoSlider = dynamic(
  () => import('src/sections/components/listings/list/listing-photo-slider'),
  { ssr: false }
);


const SLIDER_COUNTER_SX = { position: 'absolute', bottom: 10, right: 10, scale: '0.85' };

const HEART_PATH =
  'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z';
const STAR_PATH =
  'M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z';
const ARROW_PREV =
  'M15.488 4.43a.75.75 0 0 1 .081 1.058L9.988 12l5.581 6.512a.75.75 0 1 1-1.138.976l-6-7a.75.75 0 0 1 0-.976l6-7a.75.75 0 0 1 1.057-.081';
const ARROW_NEXT =
  'M8.512 4.43a.75.75 0 0 1 1.057.082l6 7a.75.75 0 0 1 0 .976l-6 7a.75.75 0 0 1-1.138-.976L14.012 12L8.431 5.488a.75.75 0 0 1 .08-1.057';
const getHref = (category, city, url, paths) => {
  if (category === 'services') return `${paths.services.list}/${city}/${url}`;
  if (category === 'activities') return `${paths.activities.list}/${city}/${url}`;
  if (category === 'tours') return `${paths.tours.list}/${city}/${url}`;
  // Excursions have no detail page (and no API): link to the city's tours page instead of a 404.
  if (category === 'excursions') return `${paths.tours.list}/${city}`;
  return `${paths.travel.tour}/${city}/${category}/${url}`;
};

function Svg({ size = 16, viewBox = '0 0 24 24', className, children }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox={viewBox}
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
}

Svg.propTypes = {
  size: PropTypes.number,
  viewBox: PropTypes.string,
  className: PropTypes.string,
  children: PropTypes.node,
};

// 5 read-only stars, rounded to the nearest half (like the MUI Rating it replaces).
function Stars({ value }) {
  const rounded = Math.round((Number(value) || 0) * 2) / 2;
  return (
    <span className={styles.stars} role="img" aria-label={`${rounded} / 5`}>
      {[1, 2, 3, 4, 5].map((n) => {
        let fill = 0;
        if (rounded >= n) fill = 1;
        else if (rounded >= n - 0.5) fill = 0.5;
        return (
          <Svg key={n} size={12}>
            <path d={STAR_PATH} fill="currentColor" className={styles.starOff} />
            {fill > 0 && (
              <path
                d={STAR_PATH}
                fill="currentColor"
                className={styles.starOn}
                style={fill < 1 ? { clipPath: 'inset(0 50% 0 0)' } : undefined}
              />
            )}
          </Svg>
        );
      })}
    </span>
  );
}

Stars.propTypes = { value: PropTypes.number };

export default function StoreViewGridItem({ product }) {
  const { t, currentLang } = useTranslate();
  const formatGuide = useGuidePrice(); // visitor's currency (€ £ $)
  const paths = getPaths(currentLang.value);

  const {
    id,
    category,
    url,
    city,
    is_favorited,
    title,
    price,
    per,
    averageRating,
    totalReviews,
    images = [],
  } = product.attributes;

  const href = getHref(category, city, url, paths);
  // What it is ("Voitures", "Motos"…): stores mix categories. The card showed when the listing
  // was posted ("il y a 2 mois"), which tells a traveller nothing and made listings look stale.
  const categoryLabel = t(STORE_CATEGORIES.find((c) => c.value === category)?.label || capitalizeFirstLetter(category || ''));

  // MAD first (paid at pickup), visitor's currency as a guide: "100 MAD / day ≈ $10".
  const priceLabel = `${formatMad(price, currentLang.value)} / ${priceUnit(t(unitKey(per, category)))}`;
  const priceGuide = formatGuide(price, currentLang.value);
  const longStay = longStayTeaser(product.attributes);

  // ---- Photo slider: loaded on interest ----
  const [slider, setSlider] = useState({ active: false, startAt: 0 });
  const activateSlider = useCallback(
    () => setSlider((prev) => (prev.active ? prev : { active: true, startAt: 0 })),
    []
  );
  const photoCount = Math.max(images.length, 1);
  const firstPhoto = images[0]?.picturesmall;

  // ---- Favourite ----
  const { favorite, toggle: toggleFavorite } = useFavorite('listing', id, category, is_favorited);
  const { requireAuth, loginDialogOpen, handleLoginDialogClose } = useAuthDialog();

  const handleChangeFavorite = useCallback(() => requireAuth(toggleFavorite), [requireAuth, toggleFavorite]);

  return (
    <>
      <article className={styles.card}>
        <span className={styles.price}>
              {priceLabel}
              {priceGuide && <span className={styles.priceGuide}> {priceGuide}</span>}
            </span>

        <button
          type="button"
          className={styles.heart}
          onClick={handleChangeFavorite}
          aria-pressed={favorite}
          aria-label={favorite ? t('Remove Favorite') : t('Add Favorite')}
          title={favorite ? t('Remove Favorite') : t('Add Favorite')}
        >
          <Svg size={24}>
            <path
              d={HEART_PATH}
              fill={favorite ? '#EF4444' : 'none'}
              stroke={favorite ? 'none' : '#FFFFFF'}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </Svg>
        </button>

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
              href={href}
              title={title}
              photoAlt={title}
              startAt={slider.startAt}
              ratio="4/3"
              counterSx={SLIDER_COUNTER_SX}
            />
          ) : (
            <>
              <RouterLink href={href} className={styles.photoLink} aria-label={title}>
                {firstPhoto ? (
                  <img
                    className={styles.photo}
                    src={`${process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL}${firstPhoto}`}
                    alt={title}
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
                  <Svg>
                    <path fill="currentColor" fillRule="evenodd" clipRule="evenodd" d={ARROW_PREV} />
                  </Svg>
                </button>
                <span className={styles.counterLabel}>1/{photoCount}</span>
                <button
                  type="button"
                  className={styles.arrow}
                  aria-label={t('Next')}
                  disabled={photoCount < 2}
                  onClick={() => setSlider({ active: true, startAt: 1 })}
                >
                  <Svg>
                    <path fill="currentColor" fillRule="evenodd" clipRule="evenodd" d={ARROW_NEXT} />
                  </Svg>
                </button>
              </div>
              )}
            </>
          )}
        </div>

        <div className={styles.body}>
          <div className={styles.time}>
            <span>{categoryLabel}</span>
          </div>

          <RouterLink href={href} className={styles.titleLink}>
            <p className={styles.title}>{capitalizeFirstLetter(title)}</p>
          </RouterLink>

          {/* Lower price per day for long rentals, when the company set one */}
          {longStay && (
            <span className={styles.longStay}>
              {t('longStayFrom', { price: formatMad(longStay.price, currentLang.value, product.attributes.currency || 'MAD'), days: longStay.days })}
            </span>
          )}

          {/* stars only once there are reviews (every card said "0 reviews" with empty stars) */}
          {Number(totalReviews) > 0 && (
            <div className={styles.rating}>
              <Stars value={averageRating} />
              <span className={styles.ratingLabel}>{`${totalReviews} ${t('reviews')}`}</span>
            </div>
          )}
        </div>
      </article>

      {loginDialogOpen && <LoginDialog open onClose={handleLoginDialogClose} />}
    </>
  );
}

StoreViewGridItem.propTypes = {
  product: PropTypes.shape({
    attributes: PropTypes.shape({
      title: PropTypes.string,
      averageRating: PropTypes.number,
      totalReviews: PropTypes.number,
      picture: PropTypes.string,
      category: PropTypes.string,
      created_at: PropTypes.string,
      images: PropTypes.array,
      id: PropTypes.number,
      city: PropTypes.string,
      per: PropTypes.string,
      is_favorited: PropTypes.oneOfType([PropTypes.number, PropTypes.bool]),
      price: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
      weekly_price: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
      monthly_price: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
      currency: PropTypes.string,
      status: PropTypes.string,
      url: PropTypes.string,
    }),
  }).isRequired,
};
