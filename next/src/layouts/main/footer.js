'use client';

import PropTypes from 'prop-types';
import { useContext } from 'react';
import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Divider from '@mui/material/Divider';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import { alpha } from '@mui/material/styles';

import { useTranslate } from 'src/locales/use-locales';
import { AuthContext } from 'src/context/AuthContextProvider';
import Image from 'src/components/image';
import SocialMediaIcons from 'src/layouts/main/SocialMediaIcons';

import PhoneIcon from 'src/assets/icons/PhoneIcon';
import LocationIcon from 'src/assets/icons/LocationIcon';

// ----------------------------------------------------------------------

export default function Footer() {
  const { t } = useTranslate();
  const currentYear = new Date().getFullYear();

  const links = [
    { href: '/about', label: t('about') || 'About Us' },
    { href: '/contact-us', label: t('contactUs') || 'Contact Us' },
    { href: '/faqs', label: t('helpCenter') || 'Help Center' },
    { href: '/blog', label: t('blog') || 'Blog' },
    { href: '/privacy-policy', label: t('privacyPolicy') || 'Privacy Policy' },
    { href: '/terms-of-service', label: t('termsOfService') || 'Terms of Service' },
  ];

  return (
    <Box
      component="footer"
      sx={{
        bgcolor: (theme) => alpha(theme.palette.grey[500], 0.05),
        borderTop: (theme) => `1px solid ${alpha(theme.palette.grey[500], 0.12)}`,
        borderTopLeftRadius: { xs: 24, md: 32 },
        borderTopRightRadius: { xs: 24, md: 32 },
        pt: { xs: 6, md: 8 },
        pb: 4,
        mt: 8,
      }}
    >
      <Container maxWidth="lg">
        <Grid container spacing={{ xs: 4, md: 6 }} justifyContent="space-between">
          {/* Column 1: Social & Payment Methods */}
          <Grid xs={12} sm={6} md={4}>
            <Stack spacing={2.5}>
              <Typography variant="h6" sx={{ fontWeight: 800 }}>
                {t('ConnectWithUs') || 'Connect With Us'}
              </Typography>

              <SocialMediaIcons />

              <Box sx={{ pt: 1 }}>
                <Typography
                  variant="caption"
                  sx={{
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    color: 'text.secondary',
                    letterSpacing: 0.8,
                    display: 'block',
                    mb: 1.5,
                  }}
                >
                  {t('Accepted Payment Methods') || 'Accepted Payment Methods'}
                </Typography>
                <Image
                  alt="Payment Methods"
                  src={`${process.env.NEXT_PUBLIC_STATIC_IMAGE_BASE_URL}/payment.png`}
                  sx={{
                    maxWidth: 220,
                    height: 'auto',
                    filter: 'grayscale(10%)',
                    opacity: 0.9,
                  }}
                />
              </Box>
            </Stack>
          </Grid>

          {/* Column 2: Quick Links */}
          <Grid xs={12} sm={6} md={3}>
            <Stack spacing={2}>
              <Typography variant="h6" sx={{ fontWeight: 800 }}>
                {t('ImportantLinks') || 'Important Links'}
              </Typography>

              <Stack spacing={1.25}>
                {links.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    underline="none"
                    sx={{
                      typography: 'body2',
                      fontWeight: 500,
                      color: 'text.secondary',
                      transition: 'all 0.2s ease-in-out',
                      '&:hover': {
                        color: 'primary.main',
                        transform: 'translateX(4px)',
                      },
                    }}
                  >
                    {link.label}
                  </Link>
                ))}
              </Stack>
            </Stack>
          </Grid>

          {/* Column 3: Contact Info */}
          <Grid xs={12} sm={12} md={4}>
            <Stack spacing={2}>
              <Typography variant="h6" sx={{ fontWeight: 800 }}>
                {t('Contact Information') || 'Contact Information'}
              </Typography>

              <Stack spacing={1.75}>
                <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.primary' }}>
                  RENTS S.A.R.L
                </Typography>

                <Stack direction="row" spacing={1.25} alignItems="flex-start">
                  <Box
                    sx={{
                      width: 28,
                      height: 28,
                      borderRadius: '50%',
                      bgcolor: (theme) => alpha(theme.palette.primary.main, 0.08),
                      color: 'primary.main',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      mt: 0.2,
                    }}
                  >
                    <LocationIcon width={16} height={16} />
                  </Box>
                  <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.5 }}>
                    Mamounia Galleries, Hassan Bounaamani Avenue, Agadir 80000, Morocco
                  </Typography>
                </Stack>

                <Stack direction="row" spacing={1.25} alignItems="center">
                  <Box
                    sx={{
                      width: 28,
                      height: 28,
                      borderRadius: '50%',
                      bgcolor: (theme) => alpha(theme.palette.primary.main, 0.08),
                      color: 'primary.main',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <PhoneIcon width={14} height={14} />
                  </Box>
                  <Typography
                    component="a"
                    href="tel:+212673044836"
                    variant="body2"
                    sx={{
                      color: 'text.secondary',
                      textDecoration: 'none',
                      fontWeight: 600,
                      '&:hover': { color: 'primary.main' },
                    }}
                  >
                    +212 673-044836
                  </Typography>
                </Stack>

                <Typography variant="body2" sx={{ color: 'text.secondary', pl: 5 }}>
                  Email:{' '}
                  <Box
                    component="a"
                    href="mailto:contact@rents.ma"
                    sx={{ color: 'primary.main', textDecoration: 'none', fontWeight: 600 }}
                  >
                    contact@rents.ma
                  </Box>
                </Typography>
              </Stack>
            </Stack>
          </Grid>
        </Grid>

        <Divider sx={{ borderStyle: 'dashed', my: 5 }} />

        {/* Bottom Sub-Footer */}
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          alignItems="center"
          justifyContent="space-between"
          spacing={2}
        >
          <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 500 }}>
            © {currentYear} RENTS S.A.R.L. {t('allRightsReserved') || 'All rights reserved.'}
          </Typography>

          <Typography variant="caption" sx={{ color: 'text.disabled' }}>
            Morocco’s Premier Rental Marketplace
          </Typography>
        </Stack>
      </Container>
    </Box>
  );
}

// ----------------------------------------------------------------------

export function ListDesktop({ list }) {
  const { handleCategoryClick } = useContext(AuthContext);
  const { t } = useTranslate();

  const handleClick = (category) => {
    if (handleCategoryClick) {
      handleCategoryClick(category);
    }
  };

  return (
    <Stack spacing={1} alignItems="flex-start">
      {list.items?.map((link) => (
        <Typography
          key={link.title}
          variant="body2"
          onClick={() => handleClick(link.value)}
          sx={{
            color: 'text.secondary',
            cursor: 'pointer',
            transition: 'color 0.2s',
            '&:hover': {
              color: 'primary.main',
            },
          }}
        >
          {t(link.title)}
        </Typography>
      ))}
    </Stack>
  );
}

ListDesktop.propTypes = {
  list: PropTypes.shape({
    items: PropTypes.array,
    subheader: PropTypes.string,
  }),
};
