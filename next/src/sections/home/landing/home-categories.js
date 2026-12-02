'use client';

import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

import { RouterLink } from 'src/routes/components';

import { useTranslate } from 'src/locales/use-locales';

import SectionHeading from './section-heading';

// Tile photos that replace a category cover. services.jpg showed a foreign beach-rescue team for
// "Luggage & surf storage": a real storage room from a Tamraght listing (700px, fine for a tile).
const TILE_PHOTO = {
  services: 'https://cdn.rents.ma/storage/listinglarge/services/services-for-rent-in-tamraght_6ae1f33796d97.webp',
};

const STATIC = process.env.NEXT_PUBLIC_STATIC_IMAGE_BASE_URL || 'https://cdn.rents.ma/front';

// "Explore by category": photo tiles, only categories that have listings.
const TILES = [
  { value: 'motorcycles', label: 'homeCatMotorcycles', path: (l) => `/${l}/morocco/motorcycle-rentals` },
  { value: 'cars', label: 'homeCatCars', path: (l) => `/${l}/morocco/car-rentals` },
  { value: 'surf', label: 'homeCatSurf', path: (l) => `/${l}/morocco/surf-rentals` },
  { value: 'activities', label: 'homeCatActivities', path: (l) => `/${l}/activities` },
  { value: 'tours', label: 'homeCatTours', path: (l) => `/${l}/tours` },
  { value: 'services', label: 'homeCatServices', path: (l) => `/${l}/services` },
  { value: 'bicycles', label: 'homeCatBicycles', path: (l) => `/${l}/morocco/bicycle-rentals` },
  { value: 'airport-taxis', label: 'homeCatAirport', path: (l) => `/${l}/morocco/airport-taxi-rentals` },
  { value: 'boats', label: 'homeCatBoats', path: (l) => `/${l}/morocco/boat-rentals` },
  { value: 'villas', label: 'homeCatVillas', path: (l) => `/${l}/morocco/villa-rentals` },
];

export default function HomeCategories({ listed }) {
  const { t, currentLang } = useTranslate();
  const lang = currentLang?.value === 'fr' ? 'fr' : 'en';
  const tiles = TILES.filter((tile) => !Array.isArray(listed) || !listed.length || listed.includes(tile.value)).slice(0, 8);
  if (!tiles.length) return null;
  // Full rows on desktop: 3 per row for 3, 5, 6 or 9 tiles, else 4
  let cols = [5, 6, 9].includes(tiles.length) ? 3 : 4;
  if (tiles.length <= 4) cols = tiles.length;

  return (
    <Box component="section">
      <SectionHeading eyebrow={t('homeCatEyebrow')} title={t('homeCatTitle')} text={t('homeCatText')} />
      <Box sx={{ display: 'grid', gap: { xs: 1.5, md: 2.5 }, gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: `repeat(${cols}, 1fr)` } }}>
        {tiles.map((tile) => (
          <Box
            key={tile.value}
            component={RouterLink}
            href={tile.path(lang)}
            sx={{
              position: 'relative',
              display: 'block',
              overflow: 'hidden',
              borderRadius: 3,
              aspectRatio: { xs: '4 / 3', md: '4 / 3' },
              color: 'common.white',
              textDecoration: 'none',
              bgcolor: 'grey.800',
              '& img': { transition: 'transform .4s ease' },
              '&:hover img': { transform: 'scale(1.06)' },
              '&:focus-visible': { outline: '3px solid', outlineColor: 'primary.main', outlineOffset: 2 },
            }}
          >
            <Box
              component="img"
              src={TILE_PHOTO[tile.value] || `${STATIC}/categoriescover/${tile.value}.jpg`}
              alt=""
              loading="lazy"
              decoding="async"
              sx={{ position: 'absolute', inset: 0, width: 1, height: 1, objectFit: 'cover' }}
            />
            <Box sx={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(0,0,0,0) 35%, rgba(0,0,0,0.72) 100%)' }} />
            <Typography sx={{ position: 'absolute', left: 16, right: 16, bottom: 14, fontWeight: 700, lineHeight: 1.3, fontSize: { xs: 15, md: 18 } }}>
              {t(tile.label)}
            </Typography>
          </Box>
        ))}
      </Box>
    </Box>
  );
}

HomeCategories.propTypes = { listed: PropTypes.arrayOf(PropTypes.string) };
