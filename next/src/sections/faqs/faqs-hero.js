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
        pt: { xs: 6, md: 9 },
        pb: { xs: 8, md: 11 },
        px: 2.5,
        textAlign: 'center',
        bgcolor: '#0b0d10',
        backgroundImage: `radial-gradient(ellipse at top, ${alpha(theme.palette.primary.main, 0.25)} 0%, transparent 60%)`,
        color: 'common.white',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <Stack spacing={2} alignItems="center" sx={{ position: 'relative', zIndex: 2, maxWidth: 680, mx: 'auto' }}>
        <Typography variant="overline" sx={{ color: 'primary.light', fontWeight: 800, letterSpacing: 1.5 }}>
          {s.overline}
        </Typography>

        <Typography component="h1" sx={{ fontWeight: 800, lineHeight: 1.15, fontSize: { xs: 34, md: 52 } }}>
          {s.title}
        </Typography>

        <Typography sx={{ color: 'grey.400', mb: 2, lineHeight: 1.75, fontSize: { xs: 16, md: 18 } }}>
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
              height: 60,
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
