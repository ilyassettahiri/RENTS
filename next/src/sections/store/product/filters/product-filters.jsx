'use client';

import PropTypes from 'prop-types';
import { useState, useEffect, Fragment } from 'react';
import { createPortal } from 'react-dom';

import { useTranslate } from 'src/locales/use-locales';

import BundleIcon from 'src/components/iconify/bundle-icon';
import StarFilledIcon from 'src/assets/icons/StarFilledIcon';

import styles from './product-filters.module.css';

// Store filters, rebuilt as plain HTML + CSS (same look as the previous MUI sidebar).
// - Desktop: the sidebar is in the server HTML (it used to appear only after the page's
//   JavaScript had checked the screen size, which moved the page around).
// - Phones: the same panel slides in from the right when "Filtres" is tapped.
// - Only categories that exist in this store are offered (the list had 15, and "All" twice).
// - Prices are typed in the currency shown on the page (€ on French pages, $ on English).

const RATING_CUTOFF = { up4Star: 4, up3Star: 3, up2Star: 2, up1Star: 1 };

export default function ProductFilters({
  open,
  onClose,
  canReset,
  filters,
  options,
  availableCategories,
  resultLabel,
}) {
  const { t } = useTranslate();
  // Prices are filtered in MAD, the currency shown first on the cards (was € / $).
  const currencySymbol = 'MAD';

  const categories = (options.categories || []).filter(
    ({ value }) =>
      value !== 'all' && (!availableCategories || availableCategories.includes(value))
  );

  // Close the phone drawer with Escape, and keep the page behind it still: scrolling the
  // filters scrolled the results underneath.
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => event.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  // The price block below is built even when a page doesn't show it (the stores list uses only
  // category + ratings and has no priceRange in its state): reading priceRange.start then crashed
  // the whole stores page ("Application error: a client-side exception has occurred").
  const priceRange = filters.state.priceRange || { start: 0, end: 0 };

  const setPrice = (key) => (event) => {
    const value = Number(event.target.value) || 0;
    filters.setState({ priceRange: { ...priceRange, [key]: value } });
  };

  const renderers = {
    category: (
      <Block title={t('Category')} icon="solar:folder-open-bold-duotone">
        <select
          className={styles.select}
          value={filters.state.category}
          onChange={(event) => filters.setState({ category: event.target.value })}
          aria-label={t('Category')}
        >
          <option value="all">{t('All Categories')}</option>
          {categories.map(({ value, label }) => (
            <option key={value} value={value}>
              {t(label)}
            </option>
          ))}
        </select>
      </Block>
    ),

    price: (
      <Block title={t('Price Range')} icon="solar:tag-price-bold-duotone">
        <div className={styles.priceRow}>
          <input
            className={styles.priceInput}
            type="number"
            min="0"
            inputMode="decimal"
            placeholder={`${currencySymbol} Min`}
            aria-label={`${t('Price Range')} min (${currencySymbol})`}
            value={priceRange.start === 0 ? '' : priceRange.start}
            onChange={setPrice('start')}
          />
          <span>-</span>
          <input
            className={styles.priceInput}
            type="number"
            min="0"
            inputMode="decimal"
            placeholder={`${currencySymbol} Max`}
            aria-label={`${t('Price Range')} max (${currencySymbol})`}
            value={priceRange.end === 0 ? '' : priceRange.end}
            onChange={setPrice('end')}
          />
        </div>
      </Block>
    ),

    // City (category pages for all of Morocco): options.cities = [{ value: slug, label }]
    city: (
      <Block title={t('City')} icon="solar:map-point-wave-bold-duotone">
        <select
          className={styles.select}
          value={filters.state.city || ''}
          onChange={(event) => filters.setState({ city: event.target.value })}
          aria-label={t('City')}
        >
          <option value="">{t('All cities')}</option>
          {(options.cities || []).map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </Block>
    ),

    // Only the listings the signed-in traveller saved (category pages)
    saved: (
      <Block title={t('My saved')} icon="solar:heart-bold">
        <div className={styles.ratings}>
          <button
            type="button"
            className={`${styles.ratingRow} ${filters.state.saved ? styles.ratingRowOn : ''}`}
            aria-pressed={!!filters.state.saved}
            onClick={() => filters.setState({ saved: !filters.state.saved })}
          >
            <span className={styles.ratingCaption}>{t('Only my saved listings')}</span>
            {filters.state.saved && <BundleIcon icon="solar:check-circle-bold" size={16} className={styles.check} />}
          </button>
        </div>
      </Block>
    ),

    ratings: (
      <Block title={t('Customer Ratings')} icon="solar:star-bold-duotone">
        <div className={styles.ratings}>
          {options.ratings.map((rating) => {
            const cutoff = RATING_CUTOFF[rating] || 1;
            const selected = filters.state.rating === rating;
            return (
              <button
                key={rating}
                type="button"
                className={`${styles.ratingRow} ${selected ? styles.ratingRowOn : ''}`}
                aria-pressed={selected}
                onClick={() => filters.setState({ rating: selected ? '' : rating })}
              >
                <span className={styles.ratingLeft}>
                  <span className={styles.stars} aria-hidden="true">
                    {[0, 1, 2, 3, 4].map((idx) => (
                      <StarFilledIcon key={idx} width={15} color={idx < cutoff ? '#FFAB00' : '#E2E8F0'} />
                    ))}
                  </span>
                  <span className={styles.ratingCaption}>
                    {cutoff} {t('& Up')}
                  </span>
                </span>
                {selected && <BundleIcon icon="solar:check-circle-bold" size={16} className={styles.check} />}
              </button>
            );
          })}
        </div>
      </Block>
    ),
  };

  const panels = (
    <div className={styles.panels}>
      {options.filters.map((key) => (
        <Fragment key={key}>{renderers[key]}</Fragment>
      ))}

      {canReset && (
        <button type="button" className={styles.reset} onClick={filters.onResetState}>
          <BundleIcon icon="solar:restart-bold" size={20} />
          {t('Reset All Filters')}
        </button>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop sidebar (in the server HTML; hidden on phones by CSS) */}
      <aside className={styles.container} aria-label={t('Filters')}>
        {panels}
      </aside>

      {/* Phone drawer: rendered into <body> only while open */}
      {open &&
        typeof document !== 'undefined' &&
        createPortal(
          <>
            <div className={`${styles.backdrop} ${styles.backdropOpen}`} onClick={onClose} aria-hidden="true" />
            <aside className={`${styles.drawer} ${styles.drawerOpen}`} aria-label={t('Filters')} role="dialog" aria-modal="true">
              <div className={styles.drawerHead}>
          <h6 className={styles.drawerTitle}>{t('Filters')}</h6>
          <div className={styles.drawerActions}>
            <button
              type="button"
              className={`${styles.iconButton} ${styles.iconButtonSoft}`}
              onClick={filters.onResetState}
              aria-label={t('Reset filters')}
              title={t('Reset filters')}
            >
              <BundleIcon icon="solar:restart-bold" size={18} />
              {canReset && <span className={styles.resetDot} />}
            </button>
            <button type="button" className={styles.iconButton} onClick={onClose} aria-label={t('Close')}>
              <BundleIcon icon="solar:close-circle-bold" size={22} />
            </button>
          </div>
        </div>

              <div className={styles.scroll}>{panels}</div>

              {/* Phones: the drawer covers the results, so nothing showed what a filter did until
                  it was closed with the small X. The button gives the count and closes it. */}
              {resultLabel && (
                <div className={styles.drawerFoot}>
                  <button type="button" className={styles.showButton} onClick={onClose}>
                    {resultLabel}
                  </button>
                </div>
              )}
            </aside>
          </>,
          document.body
        )}
    </>
  );
}

ProductFilters.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  canReset: PropTypes.bool.isRequired,
  filters: PropTypes.shape({
    state: PropTypes.shape({
      category: PropTypes.string,
      priceRange: PropTypes.shape({ start: PropTypes.number, end: PropTypes.number }),
      rating: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
      city: PropTypes.string,
      saved: PropTypes.bool,
    }).isRequired,
    setState: PropTypes.func.isRequired,
    onResetState: PropTypes.func.isRequired,
  }).isRequired,
  options: PropTypes.shape({
    filters: PropTypes.arrayOf(PropTypes.string).isRequired,
    categories: PropTypes.arrayOf(
      PropTypes.shape({ value: PropTypes.string.isRequired, label: PropTypes.string.isRequired })
    ),
    cities: PropTypes.arrayOf(PropTypes.shape({ value: PropTypes.string, label: PropTypes.string })),
    ratings: PropTypes.arrayOf(PropTypes.string).isRequired,
  }).isRequired,
  // Categories present in this store; when given, only those are offered.
  availableCategories: PropTypes.arrayOf(PropTypes.string),
  // Phone drawer: text of the bottom button that closes it ("Show 12 offers"); none if not given.
  resultLabel: PropTypes.string,
};

function Block({ title, icon, children }) {
  const [open, setOpen] = useState(true);

  return (
    <div className={styles.block}>
      <button
        type="button"
        className={styles.blockHead}
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
      >
        <span className={styles.blockTitle}>
          {icon && <BundleIcon icon={icon} size={18} className={styles.blockIcon} />}
          {title}
        </span>
        <BundleIcon
          icon={open ? 'solar:alt-arrow-up-bold' : 'solar:alt-arrow-down-bold'}
          size={16}
          className={styles.chevron}
        />
      </button>
      {open && <div className={styles.blockBody}>{children}</div>}
    </div>
  );
}

Block.propTypes = {
  title: PropTypes.string.isRequired,
  icon: PropTypes.string,
  children: PropTypes.node,
};
