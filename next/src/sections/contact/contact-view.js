'use client';

import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import { alpha, useTheme } from '@mui/material/styles';

import { RouterLink } from 'src/routes/components';

import Iconify from 'src/components/iconify';
import ContactMap from 'src/components/map';

import ContactForm from 'src/sections/contact/contact-form';

import { trackEvent } from 'src/utils/analytics';

import { contactStrings } from './contact-strings';

// ----------------------------------------------------------------------

// Contact page (/contact-us, /fr/contact-us). Redesigned 2026-12-01: the three ways to reach the
// team first (WhatsApp, email, phone), then the form beside shortcuts that often answer faster
// (bookings, FAQ, partners, reporting a listing), then the office map.

const PHONE = '+212673044836';
const PHONE_LABEL = '+212 673-044836';
const EMAIL = 'contact@rents.ma';

const office = {
  name: 'Rents.ma',
  attributes: { address: 'Tamraght', city: 'Tamraght', zip: '80023', country: 'Morocco' },
};

export default function ContactView({ lang = 'en' }) {
  const theme = useTheme();
  const s = contactStrings(lang);
  const fr = lang === 'fr';
  const border = `solid 1px ${alpha(theme.palette.grey[500], 0.16)}`;

  const quick = [
    {
      key: 'whatsapp',
      icon: 'ic:baseline-whatsapp',
      color: '#25D366',
      title: s.quickWhatsapp,
      text: s.quickWhatsappText,
      value: PHONE_LABEL,
      href: `https://wa.me/${PHONE.slice(1)}?text=${encodeURIComponent(s.whatsappText)}`,
      external: true,
    },
    {
      key: 'email',
      icon: 'solar:letter-bold-duotone',
      color: theme.palette.primary.main,
      title: s.quickEmail,
      text: s.quickEmailText,
      value: EMAIL,
      href: `mailto:${EMAIL}`,
    },
    {
      key: 'phone',
      icon: 'solar:phone-calling-bold-duotone',
      color: theme.palette.info.main,
      title: s.quickPhone,
      text: s.quickPhoneText,
      value: PHONE_LABEL,
      href: `tel:${PHONE}`,
    },
  ];

  return (
    <Box sx={{ pb: { xs: 8, md: 12 } }}>
      {/* Hero */}
      <Box
        sx={{
          pt: { xs: 6, md: 9 },
          pb: { xs: 12, md: 15 },
          px: 2.5,
          textAlign: 'center',
          color: 'common.white',
          bgcolor: '#0b0d10',
          backgroundImage: `radial-gradient(ellipse at top, ${alpha(theme.palette.primary.main, 0.25)} 0%, transparent 60%)`,
        }}
      >
        <Container maxWidth="md">
          <Stack direction="row" spacing={1} justifyContent="center" sx={{ mb: 2.5, typography: 'caption', color: 'grey.500' }}>
            <Link component={RouterLink} href={fr ? '/fr' : '/en'} color="inherit" underline="hover">
              {s.crumbHome}
            </Link>
            <Box component="span">/</Box>
            <Box component="span">{s.crumb}</Box>
          </Stack>
          <Typography component="h1" sx={{ fontWeight: 800, lineHeight: 1.15, fontSize: { xs: 34, md: 52 }, mb: 2 }}>
            {s.heroTitle}
          </Typography>
          <Typography sx={{ color: 'grey.400', maxWidth: 640, mx: 'auto', lineHeight: 1.75, fontSize: { xs: 16, md: 18 } }}>
            {s.heroText}
          </Typography>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ mt: { xs: -8, md: -9 }, position: 'relative' }}>
        {/* Ways to reach us */}
        <Box sx={{ display: 'grid', gap: { xs: 2, md: 3 }, gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' }, mb: { xs: 6, md: 8 } }}>
          {quick.map((item) => (
            <Card
              key={item.key}
              component="a"
              href={item.href}
              // whatsapp / email / phone
              onClick={() => trackEvent(item.key === 'email' ? 'contact_email' : `contact_${item.key === 'phone' ? 'call' : item.key}`, { place: 'contact_page' })}
              {...(item.external && { target: '_blank', rel: 'noopener noreferrer' })}
              elevation={0}
              sx={{
                p: 3,
                borderRadius: 3,
                border,
                display: 'flex',
                alignItems: 'center',
                gap: 2,
                color: 'inherit',
                textDecoration: 'none',
                boxShadow: `0 16px 32px -16px ${alpha(theme.palette.common.black, 0.2)}`,
                transition: theme.transitions.create(['transform', 'border-color']),
                '&:hover': { transform: 'translateY(-2px)', borderColor: item.color },
              }}
            >
              <Box
                sx={{
                  width: 52,
                  height: 52,
                  borderRadius: 2,
                  flexShrink: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: item.color,
                  bgcolor: alpha(item.color, 0.1),
                }}
              >
                <Iconify icon={item.icon} width={28} />
              </Box>
              <Box sx={{ minWidth: 0, flexGrow: 1 }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                  {item.title}
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.primary', fontWeight: 600 }} noWrap>
                  {item.value}
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', lineHeight: 1.4 }}>
                  {item.text}
                </Typography>
              </Box>
              <Iconify icon="eva:arrow-ios-forward-fill" width={20} sx={{ color: 'text.disabled', flexShrink: 0 }} />
            </Card>
          ))}
        </Box>

        {/* Form + shortcuts */}
        <Box
          sx={{
            display: 'grid',
            gap: { xs: 3, md: 4 },
            alignItems: 'start',
            gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 7fr) minmax(0, 4fr)' },
          }}
        >
          <ContactForm lang={lang} title={s.formTitle} subtitle={s.formText} titleComponent="h2" />

          <Stack spacing={2}>
            <Typography variant="overline" sx={{ color: 'text.disabled', px: 0.5 }}>
              {s.shortcutsTitle}
            </Typography>
            {s.shortcuts.map((item) => (
              <Card
                key={item.title}
                component={RouterLink}
                href={item.href}
                elevation={0}
                sx={{
                  p: 2.5,
                  borderRadius: 3,
                  border,
                  display: 'flex',
                  gap: 2,
                  alignItems: 'center',
                  color: 'inherit',
                  textDecoration: 'none',
                  transition: theme.transitions.create(['border-color', 'background-color']),
                  '&:hover': { borderColor: 'primary.main', bgcolor: alpha(theme.palette.primary.main, 0.03) },
                }}
              >
                <Iconify icon={item.icon} width={28} sx={{ color: 'primary.main', flexShrink: 0 }} />
                <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                  <Typography variant="subtitle2" sx={{ lineHeight: 1.4 }}>{item.title}</Typography>
                  <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.5 }}>
                    {item.text}
                  </Typography>
                </Box>
                <Iconify icon="eva:arrow-ios-forward-fill" width={18} sx={{ color: 'text.disabled', flexShrink: 0 }} />
              </Card>
            ))}
            <Stack
              direction="row"
              spacing={1.5}
              sx={{ p: 2.5, borderRadius: 3, bgcolor: alpha(theme.palette.warning.main, 0.08), border: `solid 1px ${alpha(theme.palette.warning.main, 0.2)}` }}
            >
              <Iconify icon="solar:flag-bold-duotone" width={22} sx={{ color: 'warning.dark', flexShrink: 0, mt: 0.25 }} />
              <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.6 }}>
                {s.reportNote}
              </Typography>
            </Stack>
          </Stack>
        </Box>

        {/* Office */}
        <Box sx={{ mt: { xs: 6, md: 10 } }}>
          {/* Phones: the address goes under the title. Side by side, "Notre bureau" wrapped onto two
              lines and the address started with a lone "·". */}
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={{ xs: 0.5, sm: 1.5 }}
            alignItems={{ xs: 'flex-start', sm: 'center' }}
            sx={{ mb: 2 }}
          >
            <Stack direction="row" spacing={1.5} alignItems="center">
              <Iconify icon="solar:map-point-bold-duotone" width={24} sx={{ color: 'primary.main', flexShrink: 0 }} />
              <Typography variant="h5" component="h2" sx={{ fontWeight: 800 }}>
                {s.mapTitle}
              </Typography>
            </Stack>
            <Typography variant="body2" sx={{ color: 'text.secondary', pl: { xs: 4.5, sm: 0 } }}>
              <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>· </Box>
              {s.address}
            </Typography>
          </Stack>
          <Card elevation={0} sx={{ height: { xs: 300, md: 400 }, borderRadius: 3, overflow: 'hidden', border }}>
            <ContactMap offices={office} sx={{ height: 1, width: 1 }} />
          </Card>
        </Box>
      </Container>
    </Box>
  );
}

ContactView.propTypes = {
  lang: PropTypes.string,
};
