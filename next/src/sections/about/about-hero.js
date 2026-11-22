'use client';

import PropTypes from 'prop-types';

import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { alpha, useTheme } from '@mui/material/styles';

import { aboutStrings } from './about-strings';

export default function AboutHero({ title, lang = 'en' }) {
  const theme = useTheme();
  const s = aboutStrings(lang);

  return (
    <Card
      elevation={0}
      sx={{
        p: { xs: 4, md: 7 },
        mb: 4,
        borderRadius: 3,
        textAlign: 'center',
        border: `solid 1px ${alpha(theme.palette.grey[500], 0.12)}`,
        boxShadow: `0 12px 32px -4px ${alpha(theme.palette.common.black, 0.04)}`,
        bgcolor: 'background.paper',
      }}
    >
      <Stack spacing={2} alignItems="center" sx={{ maxWidth: 780, mx: 'auto' }}>
        <Typography
          variant="overline"
          sx={{ color: 'primary.main', fontWeight: 800, letterSpacing: 1.5 }}
        >
          {s.overline}
        </Typography>

        <Typography component="h1" variant="h2" sx={{ fontWeight: 800 }}>
          {title || s.title}
        </Typography>

        <Typography variant="body1" sx={{ color: 'text.secondary', fontSize: '1.1rem', lineHeight: 1.7 }}>
          {s.intro}
        </Typography>
      </Stack>
    </Card>
  );
}

AboutHero.propTypes = {
  title: PropTypes.string,
  lang: PropTypes.string,
};
