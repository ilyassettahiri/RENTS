'use client';

import PropTypes from 'prop-types';

import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { alpha, useTheme } from '@mui/material/styles';

export default function AboutHero({ title }) {
  const theme = useTheme();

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
          Morocco&apos;s Premier Rental Marketplace
        </Typography>

        <Typography component="h1" variant="h2" sx={{ fontWeight: 800 }}>
          {title || 'Connecting You to Quality Rentals Across Morocco'}
        </Typography>

        <Typography variant="body1" sx={{ color: 'text.secondary', fontSize: '1.1rem', lineHeight: 1.7 }}>
          At <strong>Rents.ma</strong>, we are building Morocco&apos;s leading all-in-one rental ecosystem.
          Whether you&apos;re looking for a vehicle, a coastal vacation apartment, specialized equipment,
          or memorable local experiences, we make renting effortless, secure, and transparent.
        </Typography>
      </Stack>
    </Card>
  );
}

AboutHero.propTypes = {
  title: PropTypes.string,
};
