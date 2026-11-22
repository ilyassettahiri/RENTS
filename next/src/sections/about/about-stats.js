'use client';

import PropTypes from 'prop-types';

import Card from '@mui/material/Card';
import Grid from '@mui/material/Unstable_Grid2';
import Typography from '@mui/material/Typography';
import { alpha, useTheme } from '@mui/material/styles';

import Iconify from 'src/components/iconify';

import { aboutStrings } from './about-strings';

export default function AboutStats({ activeRentals, partners, citiesCount, satisfiedUsers, lang = 'en' }) {
  const theme = useTheme();
  const s = aboutStrings(lang).stats;
  const format = (n) => `${n.toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-US')}+`;

  const stats = [
    {
      label: s.listings,
      number: activeRentals,
      icon: 'solar:key-minimalistic-square-bold-duotone',
      color: theme.palette.primary.main,
    },
    {
      label: s.partners,
      number: partners,
      icon: 'solar:verified-check-bold-duotone',
      color: theme.palette.info.main,
    },
    {
      label: s.cities,
      number: citiesCount,
      icon: 'solar:map-point-wave-bold-duotone',
      color: theme.palette.warning.main,
    },
    {
      label: s.clients,
      number: satisfiedUsers,
      icon: 'solar:users-group-two-rounded-bold-duotone',
      color: theme.palette.success.main,
    },
  ].filter((stat) => stat.number);

  if (!stats.length) return null;

  return (
    <Grid container spacing={3} sx={{ mb: 4 }}>
      {stats.map((stat) => (
        <Grid key={stat.label} xs={6} md={12 / Math.min(stats.length, 4)}>
          <Card
            elevation={0}
            sx={{
              p: 3,
              borderRadius: 3,
              textAlign: 'center',
              border: `solid 1px ${alpha(theme.palette.grey[500], 0.12)}`,
              boxShadow: `0 8px 24px -4px ${alpha(theme.palette.common.black, 0.04)}`,
              bgcolor: 'background.paper',
            }}
          >
            <Iconify icon={stat.icon} width={40} sx={{ color: stat.color, mb: 1.5 }} />
            <Typography variant="h3" sx={{ fontWeight: 800, mb: 0.5 }}>
              {format(stat.number)}
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 600 }}>
              {stat.label}
            </Typography>
          </Card>
        </Grid>
      ))}
    </Grid>
  );
}

AboutStats.propTypes = {
  activeRentals: PropTypes.number,
  partners: PropTypes.number,
  citiesCount: PropTypes.number,
  satisfiedUsers: PropTypes.number,
  lang: PropTypes.string,
};
