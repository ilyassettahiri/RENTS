'use client';

import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';

import Iconify from 'src/components/iconify';
import { RouterLink } from 'src/routes/components';
import { useTranslate } from 'src/locales/use-locales';

// Shown on section pages (tours, activities, services) that have nothing listed yet. Before, the
// page showed "0 results found" and nothing else: a dead end reached from the main menu.
export default function SectionEmptyState({ title, description }) {
  const { t, currentLang } = useTranslate();
  const lang = currentLang?.value === 'fr' ? 'fr' : 'en';

  const links = [
    { href: `/${lang}/tamraght/motorcycle-rentals`, label: t('Scooter rentals in Tamraght') },
    { href: `/${lang}/taghazout/motorcycle-rentals`, label: t('Scooter rentals in Taghazout') },
    { href: `/${lang}/agadir/car-rentals`, label: t('Car rentals in Agadir') },
    { href: `/${lang}/tamraght/surf-rentals`, label: t('Surfboard rentals in Tamraght') },
  ];

  return (
    <Box sx={{ textAlign: 'center', py: { xs: 6, md: 10 }, px: 2, maxWidth: 640, mx: 'auto' }}>
      <Iconify icon="solar:map-point-wave-bold-duotone" width={56} sx={{ color: 'primary.main', mb: 2 }} />
      <Typography variant="h5" component="p" sx={{ mb: 1 }}>
        {title || t('Nothing listed here yet')}
      </Typography>
      <Typography variant="body2" sx={{ color: 'text.secondary', mb: 4 }}>
        {description || t('Local partners are adding new offers. Meanwhile, these rentals are available now:')}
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
            variant="outlined"
            sx={{ textTransform: 'none' }}
          >
            {link.label}
          </Button>
        ))}
      </Stack>
    </Box>
  );
}

SectionEmptyState.propTypes = {
  title: PropTypes.string,
  description: PropTypes.string,
};
