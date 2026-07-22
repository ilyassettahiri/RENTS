'use client';

import PropTypes from 'prop-types';
import { useContext } from 'react';
import { useTranslate } from 'src/locales/use-locales';

import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

import { AuthContext } from 'src/context/AuthContextProvider';
import Image from 'src/components/image';
import SocialMediaIcons from 'src/layouts/main/SocialMediaIcons';

export default function Footer() {
  const { t } = useTranslate();

  const links = [
    { href: '/contact-us', label: t('contactUs') },
    { href: '/faqs',      label: t('helpCenter') },
    { href: '/blog',      label: t('blog') },
    { href: '/privacy-policy',    label: t('privacyPolicy') },
    { href: '/terms-of-service',  label: t('termsOfService') },
    { href: '/about',     label: t('about') },
  ];

  const mainFooter = (
    <>
      <Container
        maxWidth={false}
        sx={{
          overflow: 'hidden',
          py: 5,
          px: { xs: '12px', lg: '50px' },
          bgcolor: '#f1f1f2',
          color: 'black',
          borderTopLeftRadius: '20px',
          borderTopRightRadius: '20px',
        }}
      >
        {/* DESKTOP FOOTER */}
        <Box sx={{ display: { xs: 'none', md: 'block' } }}>
          <Stack direction="row" spacing={8} alignItems="flex-start">
            <Box sx={{ width: '30%' }}>
              <Typography gutterBottom sx={{ mb: 2, typography: 'h6' }}>
                Social
              </Typography>
              <SocialMediaIcons />

              <Typography gutterBottom sx={{ my: 2, typography: 'h6' }}>
                Payment
              </Typography>
              <Image
                alt="Payment Method"
                src={`${process.env.NEXT_PUBLIC_STATIC_IMAGE_BASE_URL}/payment.png`}
                sx={{
                  width: '60%',
                  height: 'auto',
                }}
              />
            </Box>

            <Box sx={{ width: '30%' }}>
              <Typography gutterBottom sx={{ typography: 'h6' }}>
                Important Links
              </Typography>
              <Stack spacing={1}>
                {links.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    variant="body2"
                    sx={{
                      color: 'text.secondary',
                      cursor: 'pointer',
                      '&:hover': {
                        color: '#000',
                      },
                    }}
                  >
                    {link.label}
                  </Link>
                ))}
              </Stack>
            </Box>

            <Box sx={{ width: '30%' }}>
              <Typography gutterBottom sx={{ typography: 'h6' }}>
                Contact Information
              </Typography>
              <Stack spacing={0.5}>
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  Company: RENTS S.A.R.L
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  Address: Mamounia Galleries, Hassan Bounaamani Avenue, Agadir 80000, Morocco
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  Phone: +212 673-044836
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  Email: contact@rents.ma
                </Typography>
              </Stack>
            </Box>
          </Stack>
        </Box>

        {/* MOBILE FOOTER */}
        <Box sx={{ display: { xs: 'block', md: 'none' } }}>
          <Stack spacing={4}>
            <Box>
              <Typography sx={{ color: 'black', my: 2, typography: 'h6' }}>
                Social
              </Typography>
              <SocialMediaIcons />
              <Typography sx={{ color: 'black', my: 2, typography: 'h6' }}>
                Payment Method
              </Typography>
              <Image
                alt="Payment Method"
                src={`${process.env.NEXT_PUBLIC_STATIC_IMAGE_BASE_URL}/payment.png`}
                sx={{
                  width: '60%',
                  height: 'auto',
                }}
              />
            </Box>

            <Box>
              <Typography sx={{ color: 'black', mb: 1, typography: 'h6' }}>
                Important Links
              </Typography>
              <Stack spacing={1}>
                {links.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    variant="body2"
                    sx={{ color: 'black' }}
                  >
                    {link.label}
                  </Link>
                ))}
              </Stack>
            </Box>

            <Box>
              <Typography sx={{ mb: 1, typography: 'h6' }}>
                Contact Information
              </Typography>
              <Stack spacing={0.5}>
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  Company: RENTS S.A.R.L
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  Address: Office Suite No. 53, 4th Floor, Mamounia Galleries, Hassan Bounaamani Avenue, Agadir 80000, Morocco
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  Phone: +212 673-044836
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  Email: contact@rents.ma
                </Typography>
              </Stack>
            </Box>
          </Stack>
        </Box>
      </Container>

      <Stack
        alignItems="center"
        sx={{ py: 2, textAlign: 'center', bgcolor: '#f1f1f2' }}
      >
        <Typography variant="caption">
          © 2025 RENTS. {t('allRightsReserved')}
        </Typography>
      </Stack>
    </>
  );

  return <footer>{mainFooter}</footer>;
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
            '&:hover': {
              color: '#000',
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
