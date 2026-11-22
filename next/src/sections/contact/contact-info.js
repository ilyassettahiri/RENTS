'use client';

import PropTypes from 'prop-types';

import Link from '@mui/material/Link';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Grid from '@mui/material/Unstable_Grid2';
import Typography from '@mui/material/Typography';
import { alpha, useTheme } from '@mui/material/styles';

import Iconify from 'src/components/iconify';
import ContactMap from 'src/components/map';
import SocialMediaIcons from 'src/layouts/main/SocialMediaIcons';

import { contactStrings } from './contact-strings';

const offices = {
  name: 'Rents.ma',
  attributes: {
    address: 'Tamraght',
    city: 'Tamraght',
    zip: '80023',
    country: 'Morocco',
  },
};

export default function ContactInfo({ lang = 'en' }) {
  const theme = useTheme();
  const s = contactStrings(lang);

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
            <Typography variant="h4" component="h2" sx={{ fontWeight: 800 }}>
              {s.infoTitle}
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
                  bgcolor: alpha(theme.palette.primary.main, 0.03),
                  color: 'primary.main',
                  flexShrink: 0,
                }}
              >
                <Iconify icon="solar:letter-bold-duotone" width={24} />
              </Stack>
              <Stack spacing={0.5}>
                <Typography variant="subtitle2" color="text.secondary">
                  {s.emailLabel}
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
                  {s.phoneLabel}
                </Typography>
                {/* Was plain text: phones could not tap it to call */}
                <Link
                  underline="hover"
                  color="inherit"
                  variant="subtitle1"
                  href="tel:+212673044836"
                  sx={{ fontWeight: 600 }}
                >
                  +212 673-044836
                </Link>
                {/* WhatsApp is how most travellers here reach a business */}
                <Button
                  component="a"
                  href={`https://wa.me/212673044836?text=${encodeURIComponent(s.whatsappText)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="contained"
                  startIcon={<Iconify icon="ic:baseline-whatsapp" width={20} />}
                  sx={{
                    mt: 1,
                    alignSelf: 'flex-start',
                    textTransform: 'none',
                    bgcolor: '#25D366',
                    color: 'common.white',
                    '&:hover': { bgcolor: '#1EBE5A' },
                  }}
                >
                  {s.whatsapp}
                </Button>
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
                  {s.addressLabel}
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.primary', lineHeight: 1.6 }}>
                  {s.address}
                </Typography>
              </Stack>
            </Stack>
          </Stack>

          {/* Social Links */}
          <Stack spacing={1.5} sx={{ mt: 4, pt: 3, borderTop: `dashed 1px ${theme.palette.divider}` }}>
            <Typography variant="subtitle2" sx={{ color: 'text.secondary' }}>
              {s.connect}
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

ContactInfo.propTypes = {
  lang: PropTypes.string,
};
