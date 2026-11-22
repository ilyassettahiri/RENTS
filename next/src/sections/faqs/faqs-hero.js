'use client';

import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import InputAdornment from '@mui/material/InputAdornment';
import { alpha, useTheme } from '@mui/material/styles';

import Iconify from 'src/components/iconify';

import { faqStrings } from './faqs-strings';

export default function SupportHero({ searchQuery, onSearchChange, lang = 'en' }) {
  const s = faqStrings(lang);
  const theme = useTheme();

  return (
    <Box
      sx={{
        py: { xs: 8, md: 12 },
        px: 2.5,
        textAlign: 'center',
        bgcolor: 'grey.900',
        color: 'common.white',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <Stack spacing={2} alignItems="center" sx={{ position: 'relative', zIndex: 2, maxWidth: 680, mx: 'auto' }}>
        <Typography variant="overline" sx={{ color: 'primary.main', fontWeight: 800, letterSpacing: 1.5 }}>
          {s.overline}
        </Typography>

        <Typography component="h1" variant="h2" sx={{ fontWeight: 800 }}>
          {s.title}
        </Typography>

        <Typography variant="body1" sx={{ color: 'grey.400', mb: 2 }}>
          {s.subtitle}
        </Typography>

        <TextField
          fullWidth
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={s.searchPlaceholder}
          inputProps={{ 'aria-label': s.searchLabel }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Iconify icon="solar:magnifer-linear" width={22} sx={{ color: 'text.disabled' }} />
              </InputAdornment>
            ),
            sx: {
              height: 56,
              borderRadius: 2.5,
              bgcolor: 'background.paper',
              color: 'text.primary',
              boxShadow: `0 8px 24px -4px ${alpha(theme.palette.common.black, 0.16)}`,
              '& fieldset': { border: 'none' },
            },
          }}
        />
      </Stack>
    </Box>
  );
}

SupportHero.propTypes = {
  searchQuery: PropTypes.string,
  onSearchChange: PropTypes.func.isRequired,
  lang: PropTypes.string,
};
