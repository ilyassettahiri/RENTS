'use client';

import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';

import { usePathname } from 'src/routes/hooks';
import { RouterLink } from 'src/routes/components';

import { useTranslate } from 'src/locales/use-locales';

import Iconify from 'src/components/iconify';

// Shown on section pages (tours, activities, services) that have nothing listed yet. Before, the
// page showed "0 results found" and nothing else: a dead end reached from the main menu.
// With a search keyword it says that nothing matched (it said "No activities listed yet" for a
// search that found nothing, although the page has activities) and first offers the whole
// section again (allLabel, e.g. "See all activities": the same page without the search).
export default function SectionEmptyState({ title, description, keyword, allLabel }) {
  const { t, currentLang } = useTranslate();
  const pathname = usePathname();
  const lang = currentLang?.value === 'fr' ? 'fr' : 'en';

  if (keyword) {
    return (
      <EmptyBox
        title={t('No results for "{{keyword}}"', { keyword, interpolation: { escapeValue: false } })}
        description={t('Try another word, or see everything on offer:')}
        links={[{ href: pathname, label: allLabel || t('Clear search'), primary: true }]}
      />
    );
  }

  const links = [
    { href: `/${lang}/tamraght/motorcycle-rentals`, label: t('Scooter rentals in Tamraght') },
    { href: `/${lang}/taghazout/motorcycle-rentals`, label: t('Scooter rentals in Taghazout') },
    { href: `/${lang}/agadir/car-rentals`, label: t('Car rentals in Agadir') },
    { href: `/${lang}/tamraght/surf-rentals`, label: t('Surfboard rentals in Tamraght') },
  ];

  return (
    <EmptyBox
      title={title || t('Nothing listed here yet')}
      description={
        description || t('Local partners are adding new offers. Meanwhile, these rentals are available now:')
      }
      links={links}
    />
  );
}

function EmptyBox({ title, description, links }) {
  return (
    <Box sx={{ textAlign: 'center', py: { xs: 6, md: 10 }, px: 2, maxWidth: 640, mx: 'auto' }}>
      <Iconify icon="solar:map-point-wave-bold-duotone" width={56} sx={{ color: 'primary.main', mb: 2 }} />
      <Typography variant="h5" component="p" sx={{ mb: 1 }}>
        {title}
      </Typography>
      <Typography variant="body2" sx={{ color: 'text.secondary', mb: 4 }}>
        {description}
      </Typography>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={1.5}
        justifyContent="center"
        flexWrap="wrap"
        useFlexGap
      >
        {links.map((link) => (
          <Button
            key={link.href}
            component={RouterLink}
            href={link.href}
            variant={link.primary ? 'contained' : 'outlined'}
            sx={{ textTransform: 'none' }}
          >
            {link.label}
          </Button>
        ))}
      </Stack>
    </Box>
  );
}

EmptyBox.propTypes = {
  title: PropTypes.string,
  description: PropTypes.string,
  links: PropTypes.arrayOf(
    PropTypes.shape({ href: PropTypes.string, label: PropTypes.string, primary: PropTypes.bool })
  ),
};

SectionEmptyState.propTypes = {
  title: PropTypes.string,
  description: PropTypes.string,
  keyword: PropTypes.string,
  allLabel: PropTypes.string,
};
