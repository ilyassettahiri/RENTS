'use client';

import PropTypes from 'prop-types';

import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Grid from '@mui/material/Unstable_Grid2';
import Typography from '@mui/material/Typography';
import { alpha, useTheme } from '@mui/material/styles';

import Iconify from 'src/components/iconify';

import { aboutStrings } from './about-strings';

export default function AboutOfferings({ lang = 'en' }) {
  const theme = useTheme();

  const s = aboutStrings(lang);
  const looks = [
    { icon: 'solar:scooter-bold-duotone', color: theme.palette.primary.main },
    { icon: 'solar:wheel-bold-duotone', color: theme.palette.info.main },
    { icon: 'solar:swimming-bold-duotone', color: theme.palette.warning.main },
    { icon: 'solar:compass-big-bold-duotone', color: theme.palette.success.main },
  ];
  const categories = s.offers.map((offer, index) => ({ ...offer, ...looks[index] }));

  return (
    <Card
      elevation={0}
      sx={{
        p: { xs: 3, md: 5 },
        mb: 4,
        borderRadius: 3,
        border: `solid 1px ${alpha(theme.palette.grey[500], 0.12)}`,
        boxShadow: `0 12px 32px -4px ${alpha(theme.palette.common.black, 0.04)}`,
        bgcolor: 'background.paper',
      }}
    >
      <Stack spacing={1.5} sx={{ mb: 4, textAlign: 'center' }}>
        <Typography variant="h3" sx={{ fontWeight: 800 }}>
          {s.offerTitle}
        </Typography>
        <Typography variant="body1" sx={{ color: 'text.secondary' }}>
          {s.offerSubtitle}
        </Typography>
      </Stack>

      <Grid container spacing={3}>
        {categories.map((cat) => (
          <Grid key={cat.title} xs={12} sm={6}>
            <Stack
              direction="row"
              spacing={2.5}
              sx={{
                p: 3,
                borderRadius: 2.5,
                bgcolor: alpha(theme.palette.grey[500], 0.04),
                border: `1px solid ${alpha(theme.palette.grey[500], 0.08)}`,
                height: 1,
              }}
            >
              <Stack
                alignItems="center"
                justifyContent="center"
                sx={{
                  width: 52,
                  height: 52,
                  borderRadius: 2,
                  bgcolor: alpha(cat.color, 0.1),
                  color: cat.color,
                  flexShrink: 0,
                }}
              >
                <Iconify icon={cat.icon} width={28} />
              </Stack>
              <Stack spacing={0.5}>
                <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                  {cat.title}
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.6 }}>
                  {cat.description}
                </Typography>
              </Stack>
            </Stack>
          </Grid>
        ))}
      </Grid>
    </Card>
  );
}

AboutOfferings.propTypes = {
  lang: PropTypes.string,
};
