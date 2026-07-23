'use client';

import Link from '@mui/material/Link';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Grid from '@mui/material/Unstable_Grid2';
import Typography from '@mui/material/Typography';
import { alpha, useTheme } from '@mui/material/styles';

import Iconify from 'src/components/iconify';
import ContactMap from 'src/components/map';
import SocialMediaIcons from 'src/layouts/main/SocialMediaIcons';

const offices = {
  name: 'Rents.ma',
  attributes: {
    address: 'Office Suite No. 53, 4th Floor, Mamounia Galleries',
    city: 'Agadir',
    zip: '80000',
    country: 'Morocco',
  },
};

export default function ContactInfo() {
  const theme = useTheme();

  return (
    <Grid container spacing={4} alignItems="stretch">
      {/* Information Side Panel */}
      <Grid xs={12} md={5}>
        <Card
          elevation={0}
          sx={{
            p: 4,
            height: 1,
            borderRadius: 3,
            border: `solid 1px ${alpha(theme.palette.grey[500], 0.12)}`,
            boxShadow: `0 12px 32px -4px ${alpha(theme.palette.common.black, 0.04)}`,
            bgcolor: 'background.paper',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <Stack spacing={3.5}>
            <Typography variant="h4" sx={{ fontWeight: 800 }}>
              Contact Information
            </Typography>

            {/* Email */}
            <Stack direction="row" spacing={2} alignItems="flex-start">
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
                <Iconify icon="solar:letter-bold-duotone" width={24} />
              </Stack>
              <Stack spacing={0.5}>
                <Typography variant="subtitle2" color="text.secondary">
                  Email
                </Typography>
                <Link
                  underline="hover"
                  color="inherit"
                  variant="subtitle1"
                  href="mailto:contact@rents.ma"
                  sx={{ fontWeight: 600 }}
                >
                  contact@rents.ma
                </Link>
              </Stack>
            </Stack>

            {/* Phone */}
            <Stack direction="row" spacing={2} alignItems="flex-start">
              <Stack
                alignItems="center"
                justifyContent="center"
                sx={{
                  width: 44,
                  height: 44,
                  borderRadius: 2,
                  bgcolor: alpha(theme.palette.info.main, 0.08),
                  color: 'info.main',
                  flexShrink: 0,
                }}
              >
                <Iconify icon="solar:phone-calling-bold-duotone" width={24} />
              </Stack>
              <Stack spacing={0.5}>
                <Typography variant="subtitle2" color="text.secondary">
                  Phone
                </Typography>
                <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                  +212 673-044836
                </Typography>
              </Stack>
            </Stack>

            {/* Address */}
            <Stack direction="row" spacing={2} alignItems="flex-start">
              <Stack
                alignItems="center"
                justifyContent="center"
                sx={{
                  width: 44,
                  height: 44,
                  borderRadius: 2,
                  bgcolor: alpha(theme.palette.warning.main, 0.08),
                  color: 'warning.main',
                  flexShrink: 0,
                }}
              >
                <Iconify icon="solar:map-point-bold-duotone" width={24} />
              </Stack>
              <Stack spacing={0.5}>
                <Typography variant="subtitle2" color="text.secondary">
                  Office Address
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.primary', lineHeight: 1.6 }}>
                  Office Suite No. 53, 4th Floor, Mamounia Galleries, Hassan Bounaamani Avenue, Dakhla District, Agadir 80000, Morocco
                </Typography>
              </Stack>
            </Stack>
          </Stack>

          {/* Social Links */}
          <Stack spacing={1.5} sx={{ mt: 4, pt: 3, borderTop: `dashed 1px ${theme.palette.divider}` }}>
            <Typography variant="subtitle2" sx={{ color: 'text.secondary' }}>
              Connect with us
            </Typography>
            <SocialMediaIcons />
          </Stack>
        </Card>
      </Grid>

      {/* Map Side Panel */}
      <Grid xs={12} md={7}>
        <Card
          elevation={0}
          sx={{
            height: { xs: 380, md: 1 },
            minHeight: 420,
            borderRadius: 3,
            overflow: 'hidden',
            border: `solid 1px ${alpha(theme.palette.grey[500], 0.12)}`,
            boxShadow: `0 12px 32px -4px ${alpha(theme.palette.common.black, 0.04)}`,
          }}
        >
          <ContactMap offices={offices} sx={{ height: 1, width: 1 }} />
        </Card>
      </Grid>
    </Grid>
  );
}
