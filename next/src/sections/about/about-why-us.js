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

export default function AboutWhyUs({ profilePicture }) {
  const theme = useTheme();

  const advantages = [
    {
      title: 'Trusted & Verified Listings',
      description:
        'All partners and hosts pass stringent verification to maintain a high level of reliability and customer satisfaction.',
      icon: 'solar:shield-check-bold-duotone',
    },
    {
      title: 'Seamless & Secure Booking',
      description:
        'Browse, compare rates, and reserve effortlessly through a modern, secure checkout flow.',
      icon: 'solar:card-send-bold-duotone',
    },
    {
      title: 'Deep Local Expertise',
      description:
        'Built in Morocco, for Morocco. We understand the unique needs of local renters and international travelers alike.',
      icon: 'solar:map-arrow-square-bold-duotone',
    },
  ];

  const imageSrc = profilePicture
    ? `${process.env.NEXT_PUBLIC_IMAGE_BASE_URL}/${profilePicture}`
    : '/assets/images/about/why_us.jpg';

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
            Why Choose Rents.ma?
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
                    bgcolor: alpha(theme.palette.primary.main, 0.08),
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
              alt="Why choose Rents.ma"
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
};
