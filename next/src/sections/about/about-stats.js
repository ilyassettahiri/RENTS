'use client';

import PropTypes from 'prop-types';

import Card from '@mui/material/Card';
import Grid from '@mui/material/Unstable_Grid2';
import Typography from '@mui/material/Typography';
import { alpha, useTheme } from '@mui/material/styles';

import Iconify from 'src/components/iconify';

export default function AboutStats({ activeRentals, partners, citiesCount, satisfiedUsers }) {
  const theme = useTheme();

  const stats = [
    {
      label: 'Active Listings',
      value: `${activeRentals.toLocaleString()}+`,
      icon: 'solar:key-minimalistic-square-bold-duotone',
      color: theme.palette.primary.main,
    },
    {
      label: 'Verified Partners',
      value: `${partners.toLocaleString()}+`,
      icon: 'solar:verified-check-bold-duotone',
      color: theme.palette.info.main,
    },
    {
      label: 'Cities Covered',
      value: `${citiesCount}+`,
      icon: 'solar:map-point-wave-bold-duotone',
      color: theme.palette.warning.main,
    },
    {
      label: 'Satisfied Clients',
      value: `${satisfiedUsers.toLocaleString()}+`,
      icon: 'solar:users-group-two-rounded-bold-duotone',
      color: theme.palette.success.main,
    },
  ];

  return (
    <Grid container spacing={3} sx={{ mb: 4 }}>
      {stats.map((stat) => (
        <Grid key={stat.label} xs={6} md={3}>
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
              {stat.value}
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
};
