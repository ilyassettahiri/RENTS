'use client';

import PropTypes from 'prop-types';

import Link from '@mui/material/Link';
import Breadcrumbs from '@mui/material/Breadcrumbs';

import { RouterLink } from 'src/routes/components';
import { useTranslate } from 'src/locales/use-locales';
import {
  CATEGORIES,
  categoryPath,
  formatLabel,
  formatLabelFr,
  PLURAL_TO_SINGULAR,
} from 'src/utils/listing-seo';

// Visible trail matching the BreadcrumbList Google gets (Home > City > Category rentals).
// Before, phones had no way back to the category except the browser's back button.
// Section pages (activities, tours, services) use Home > Section > City instead.
const SECTION_LABELS = {
  activities: { en: 'Activities', fr: 'Activités' },
  tours: { en: 'Tours', fr: 'Excursions' },
  services: { en: 'Services', fr: 'Services' },
};

export default function ListingBreadcrumbs({ city, category, section }) {
  const { t, currentLang } = useTranslate();
  const lang = currentLang?.value === 'fr' ? 'fr' : 'en';

  const singular = PLURAL_TO_SINGULAR[category];
  const config = singular ? CATEGORIES[singular] : null;
  const cityName = lang === 'fr' ? formatLabelFr(city) : formatLabel(city);

  const sectionLabel = section && SECTION_LABELS[section];

  const crumbs = sectionLabel
    ? [
        { href: `/${lang}`, label: t('Home') },
        { href: `/${lang}/${section}`, label: sectionLabel[lang] },
        { href: `/${lang}/${section}/${city}`, label: cityName },
      ]
    : [
    { href: `/${lang}`, label: t('Home') },
    { href: `/${lang}/${city}`, label: cityName },
    ...(config
      ? [
          {
            href: categoryPath(city, singular, lang),
            label: lang === 'fr' ? `Location de ${config.fr}` : `${config.label} Rentals`,
          },
        ]
      : []),
  ];

  return (
    <Breadcrumbs
      aria-label={t('Breadcrumb')}
      separator="›"
      sx={{
        mb: 1.5,
        typography: 'body2',
        fontSize: { xs: 13, sm: 14 },
        color: 'text.secondary',
        '& .MuiBreadcrumbs-separator': { mx: 0.75 },
        '& .MuiBreadcrumbs-ol': { flexWrap: 'wrap' },
      }}
    >
      {crumbs.map((crumb) => (
        <Link
          key={crumb.href}
          component={RouterLink}
          href={crumb.href}
          color="inherit"
          underline="hover"
        >
          {crumb.label}
        </Link>
      ))}
    </Breadcrumbs>
  );
}

ListingBreadcrumbs.propTypes = {
  city: PropTypes.string.isRequired,
  category: PropTypes.string,
  section: PropTypes.oneOf(['activities', 'tours', 'services']),
};
