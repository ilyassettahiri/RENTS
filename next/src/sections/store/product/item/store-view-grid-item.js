'use client';

import dayjs from 'dayjs';
import 'dayjs/locale/en';
import 'dayjs/locale/fr';
import dynamic from 'next/dynamic';
import PropTypes from 'prop-types';
import relativeTime from 'dayjs/plugin/relativeTime';
import { useState, useEffect, useCallback } from 'react';

import { paths as getPaths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import useAuthDialog from 'src/hooks/use-authdialog';
import { useTranslate } from 'src/locales/use-locales';
import { fCurrency } from 'src/utils/format-number';
import { capitalizeFirstLetter } from 'src/utils/format-time';

import CrudService from 'src/services/cruds-service';

import styles from './store-view-grid-item.module.css';

// Store grid card, rebuilt as plain HTML + CSS (same look as the previous MUI card).
// A store page shows 24 of these: with MUI each card ran styled components, a star-rating
// component, a photo slider and its own (always mounted) login dialog while the page started.

dayjs.extend(relativeTime);

// The login form is downloaded and mounted only when someone opens the dialog.
const LoginDialog = dynamic(() => import('src/sections/auth/login-dialog'), { ssr: false });

// Real photo slider, loaded for a card only when the visitor shows interest in it.
const ListingPhotoSlider = dynamic(
  () => import('src/sections/components/listings/list/listing-photo-slider'),
  { ssr: false }
);

// Same prices as ProductPrice: listings are priced in MAD, shown in USD (en) or EUR (fr).
const CONVERSION_RATES = { MAD: 1, USD: 0.1, EUR: 0.1 };
const LANGUAGE_CURRENCY = { en: 'USD', fr: 'EUR' };

const SLIDER_COUNTER_SX = { position: 'absolute', bottom: 10, right: 10, scale: '0.85' };

const HEART_PATH =
  'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z';
const STAR_PATH =
  'M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z';
const ARROW_PREV =
  'M15.488 4.43a.75.75 0 0 1 .081 1.058L9.988 12l5.581 6.512a.75.75 0 1 1-1.138.976l-6-7a.75.75 0 0 1 0-.976l6-7a.75.75 0 0 1 1.057-.081';
const ARROW_NEXT =
  'M8.512 4.43a.75.75 0 0 1 1.057.082l6 7a.75.75 0 0 1 0 .976l-6 7a.75.75 0 0 1-1.138-.976L14.012 12L8.431 5.488a.75.75 0 0 1 .08-1.057';
const CLOCK_PATHS = [
  'M244.5,0C109.3,0,0,109.3,0,244.5S109.3,489,244.5,489S489,379.8,489,244.5S379.8,0,244.5,0z M265.3,447.4V437 c0-11.4-9.4-20.8-20.8-20.8s-20.8,9.4-20.8,20.8v10.4c-95.8-9.8-172.3-86.3-182-182H51c11.4,0,20.8-9.4,20.8-20.8 s-9.4-20.8-20.8-20.8h-9.3c9.8-95.8,86.3-172.3,182-182V51c0,11.4,9.4,20.8,20.8,20.8s20.8-9.4,20.8-20.8v-9.3 c95.8,9.8,172.3,86.3,182,182H437c-11.4,0-20.8,9.4-20.8,20.8s9.4,20.8,20.8,20.8h10.4C437.6,361.1,361.1,437.6,265.3,447.4z',
  'M244.5,124.9c-11.4,0-20.8,9.4-20.8,20.8v91.5L129,353.8c-7.3,9.4-5.2,21.8,3.1,29.1c11.6,8.5,23.9,2.1,28.1-3.1 l101-122.8c2.1-3.1,4.2-7.3,4.2-12.5v-98.8C265.3,134.2,256,124.9,244.5,124.9z',
];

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
    created_at,
    images = [],
  } = product.attributes;

  const href = getHref(category, city, url, paths);
  const formattedDuration = dayjs(created_at).locale(currentLang.value).fromNow();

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
  const firstPhoto = images[0]?.picturesmall;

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

  return (
    <>
      <article className={styles.card}>
        <span className={styles.price}>{priceLabel}</span>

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
            <svg width="13" height="24" viewBox="0 0 489 489" fill="#454F5B" aria-hidden="true" focusable="false">
              {CLOCK_PATHS.map((d) => (
                <path key={d.slice(0, 12)} d={d} />
              ))}
            </svg>
            <span>{formattedDuration}</span>
          </div>

          <RouterLink href={href} className={styles.titleLink}>
            <p className={styles.title}>{capitalizeFirstLetter(title)}</p>
          </RouterLink>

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
      status: PropTypes.string,
      url: PropTypes.string,
    }),
  }).isRequired,
};
