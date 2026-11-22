'use client';

import PropTypes from 'prop-types';

import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';

import Grid from '@mui/material/Unstable_Grid2';
import Typography from '@mui/material/Typography';
import { alpha, useTheme } from '@mui/material/styles';

import Image from 'src/components/image';
import Iconify from 'src/components/iconify';

import { aboutStrings } from './about-strings';

export default function AboutWhyUs({ profilePicture, lang = 'en' }) {
  const theme = useTheme();

  const s = aboutStrings(lang);
  const icons = ['solar:shield-check-bold-duotone', 'solar:hand-money-bold-duotone', 'solar:map-arrow-square-bold-duotone'];
  const advantages = s.why.map((item, index) => ({ ...item, icon: icons[index] }));

  const imageSrc = profilePicture
    ? `${process.env.NEXT_PUBLIC_IMAGE_BASE_URL}/${profilePicture}`
    : // /assets/images/about/why_us.jpg did not exist (broken image on the live page)
      'https://cdn.rents.ma/front/categoriescover/surf.jpg';

  return (
    <Card
      elevation={0}
      sx={{
        p: { xs: 3, md: 5 },
        borderRadius: 3,
        border: `solid 1px ${alpha(theme.palette.grey[500], 0.12)}`,
        boxShadow: `0 12px 32px -4px ${alpha(theme.palette.common.black, 0.04)}`,
        bgcolor: 'background.paper',
      }}
    >
      <Grid container spacing={4} alignItems="center">
        <Grid xs={12} md={6}>
          <Typography variant="h3" sx={{ fontWeight: 800, mb: 3 }}>
            {s.whyTitle}
          </Typography>

          <Stack spacing={3}>
            {advantages.map((item) => (
              <Stack key={item.title} direction="row" spacing={2} alignItems="flex-start">
                <Stack
                  alignItems="center"
                  justifyContent="center"
                  sx={{
                    width: 44,
                    height: 44,
                    borderRadius: 2,
                    bgcolor: alpha(theme.palette.primary.main, 0.03),
                    color: 'primary.main',
                    flexShrink: 0,
                  }}
                >
                  <Iconify icon={item.icon} width={24} />
                </Stack>
                <Stack spacing={0.5}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                    {item.title}
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.6 }}>
                    {item.description}
                  </Typography>
                </Stack>
              </Stack>
            ))}
          </Stack>
        </Grid>

        <Grid xs={12} md={6}>
          <Box sx={{ position: 'relative', borderRadius: 3, overflow: 'hidden' }}>
            <Image
              alt={s.imageAlt}
              src={imageSrc}
              ratio="4/3"
              sx={{ borderRadius: 3 }}
            />
          </Box>
        </Grid>
      </Grid>
    </Card>
  );
}

AboutWhyUs.propTypes = {
  profilePicture: PropTypes.string,
  lang: PropTypes.string,
};
