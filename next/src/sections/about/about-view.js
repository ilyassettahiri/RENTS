'use client';

import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import { alpha, useTheme } from '@mui/material/styles';

import { RouterLink } from 'src/routes/components';

import Image from 'src/components/image';
import Iconify from 'src/components/iconify';

import HomeStats from 'src/sections/home/landing/home-stats';
import HomePartnerCta from 'src/sections/home/landing/home-partner-cta';

import { aboutStrings } from './about-strings';

// ----------------------------------------------------------------------

// About page (/about, /fr/about). Redesigned 2026-12-01 around trust: what RENTS.ma is, why it
// exists, how companies are checked, what can be booked and why book here. Key numbers come from
// the API (getMarketplaceStats); nothing is shown when a number is unknown.

const VERIFY_ICONS = [
  'solar:buildings-2-bold-duotone',
  'solar:document-text-bold-duotone',
  'solar:verified-check-bold-duotone',
  'solar:star-bold-duotone',
];
const OFFER_ICONS = [
  'solar:scooter-bold-duotone',
  'solar:wheel-bold-duotone',
  'solar:swimming-bold-duotone',
  'solar:compass-big-bold-duotone',
];
const WHY_ICONS = ['solar:shield-check-bold-duotone', 'solar:hand-money-bold-duotone', 'solar:map-point-wave-bold-duotone'];

function SectionTitle({ overline, title, subtitle, center }) {
  return (
    <Box sx={{ mb: { xs: 4, md: 5 }, textAlign: center ? 'center' : 'left', maxWidth: center ? 680 : 'none', mx: center ? 'auto' : 0 }}>
      {overline && (
        <Typography variant="overline" sx={{ color: 'primary.main', letterSpacing: 1.2 }}>
          {overline}
        </Typography>
      )}
      <Typography component="h2" sx={{ fontWeight: 800, fontSize: { xs: 26, md: 36 }, lineHeight: 1.2, mt: overline ? 1 : 0 }}>
        {title}
      </Typography>
      {subtitle && (
        <Typography variant="body1" sx={{ color: 'text.secondary', mt: 1.5, lineHeight: 1.7 }}>
          {subtitle}
        </Typography>
      )}
    </Box>
  );
}

SectionTitle.propTypes = {
  overline: PropTypes.string,
  title: PropTypes.string,
  subtitle: PropTypes.string,
  center: PropTypes.bool,
};

export default function AboutView({ aboutData, stats, lang = 'en' }) {
  const theme = useTheme();
  const s = aboutStrings(lang);
  const fr = lang === 'fr';
  const base = fr ? '/fr' : '/en';
  const about = aboutData?.data?.about?.attributes || {};
  const border = `solid 1px ${alpha(theme.palette.grey[500], 0.16)}`;

  const imageSrc = about.profile_picture
    ? `${process.env.NEXT_PUBLIC_IMAGE_BASE_URL}/${about.profile_picture}`
    : 'https://cdn.rents.ma/front/categoriescover/surf.jpg';

  return (
    <Box sx={{ pb: { xs: 8, md: 12 } }}>
      {/* Hero */}
      <Box
        sx={{
          pt: { xs: 6, md: 10 },
          pb: { xs: 12, md: 16 },
          px: 2.5,
          textAlign: 'center',
          color: 'common.white',
          bgcolor: '#0b0d10',
          backgroundImage: `radial-gradient(ellipse at top, ${alpha(theme.palette.primary.main, 0.25)} 0%, transparent 60%)`,
        }}
      >
        <Container maxWidth="md">
          <Stack direction="row" spacing={1} justifyContent="center" sx={{ mb: 2.5, typography: 'caption', color: 'grey.500' }}>
            <Link component={RouterLink} href={base} color="inherit" underline="hover">
              {s.crumbHome}
            </Link>
            <Box component="span">/</Box>
            <Box component="span">{s.crumb}</Box>
          </Stack>
          <Typography variant="overline" sx={{ color: 'primary.light', letterSpacing: 1.5 }}>
            {s.overline}
          </Typography>
          <Typography component="h1" sx={{ fontWeight: 800, lineHeight: 1.15, fontSize: { xs: 34, md: 56 }, mt: 1, mb: 2.5 }}>
            {s.title}
          </Typography>
          <Typography sx={{ color: 'grey.400', maxWidth: 680, mx: 'auto', lineHeight: 1.75, fontSize: { xs: 16, md: 18 }, mb: 4 }}>
            {s.intro}
          </Typography>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} justifyContent="center">
            <Button component={RouterLink} href={`${base}/morocco/motorcycle-rentals`} variant="contained" size="large" sx={{ textTransform: 'none', bgcolor: 'common.white', color: '#0b0d10', fontWeight: 700, '&:hover': { bgcolor: 'grey.200' } }}>
              {s.ctaBrowse}
            </Button>
            <Button
              component={RouterLink}
              href={fr ? '/fr/partners' : '/partners'}
              variant="outlined"
              size="large"
              sx={{ textTransform: 'none', color: 'common.white', borderColor: alpha(theme.palette.common.white, 0.32) }}
            >
              {s.ctaPartner}
            </Button>
          </Stack>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ mt: { xs: -7, md: -9 }, position: 'relative' }}>
        <Stack spacing={{ xs: 8, md: 12 }}>
          {/* Real numbers only */}
          <HomeStats stats={stats} />

          {/* Mission */}
          <Box
            sx={{
              display: 'grid',
              gap: { xs: 4, md: 8 },
              alignItems: 'center',
              gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
            }}
          >
            <Box>
              <SectionTitle overline={s.missionOverline} title={s.missionTitle} />
              {s.mission.map((p) => (
                <Typography key={p} sx={{ color: 'text.secondary', lineHeight: 1.8, mb: 2, fontSize: { md: 17 } }}>
                  {p}
                </Typography>
              ))}
              <Box sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, mt: 3 }}>
                {s.missionPoints.map((point) => (
                  <Stack key={point} direction="row" spacing={1.25} alignItems="center">
                    <Iconify icon="solar:check-circle-bold" width={20} sx={{ color: 'success.main', flexShrink: 0 }} />
                    <Typography variant="subtitle2" sx={{ lineHeight: 1.4 }}>{point}</Typography>
                  </Stack>
                ))}
              </Box>
            </Box>
            <Box sx={{ borderRadius: 4, overflow: 'hidden', boxShadow: `0 24px 48px -16px ${alpha(theme.palette.common.black, 0.24)}` }}>
              <Image alt={s.imageAlt} src={imageSrc} ratio={{ xs: '4/3', md: '4/3' }} sx={{ display: 'block' }} />
            </Box>
          </Box>

          {/* How companies are checked */}
          <Box
            sx={{
              p: { xs: 3, md: 6 },
              borderRadius: 4,
              bgcolor: alpha(theme.palette.primary.main, 0.04),
              border: `solid 1px ${alpha(theme.palette.primary.main, 0.12)}`,
            }}
          >
            <SectionTitle overline={s.verifyOverline} title={s.verifyTitle} subtitle={s.verifySubtitle} center />
            <Box sx={{ display: 'grid', gap: { xs: 2, md: 3 }, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: 'repeat(4, 1fr)' } }}>
              {s.verify.map((step, index) => (
                <Card key={step.title} elevation={0} sx={{ p: 3, borderRadius: 3, border, position: 'relative' }}>
                  <Typography
                    sx={{ position: 'absolute', top: 16, right: 20, fontWeight: 800, fontSize: 32, color: alpha(theme.palette.primary.main, 0.12), lineHeight: 1 }}
                  >
                    {index + 1}
                  </Typography>
                  <Box
                    sx={{
                      width: 48,
                      height: 48,
                      mb: 2,
                      borderRadius: 2,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'primary.main',
                      bgcolor: alpha(theme.palette.primary.main, 0.1),
                    }}
                  >
                    <Iconify icon={VERIFY_ICONS[index]} width={26} />
                  </Box>
                  <Typography variant="subtitle1" component="h3" sx={{ fontWeight: 700, mb: 1, lineHeight: 1.4 }}>
                    {step.title}
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.7 }}>
                    {step.description}
                  </Typography>
                </Card>
              ))}
            </Box>
          </Box>

          {/* What can be booked */}
          <Box>
            <SectionTitle title={s.offerTitle} subtitle={s.offerSubtitle} />
            <Box sx={{ display: 'grid', gap: { xs: 2, md: 3 }, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: 'repeat(4, 1fr)' } }}>
              {s.offers.map((offer, index) => (
                <Card
                  key={offer.title}
                  component={RouterLink}
                  href={`${base}${offer.href}`}
                  elevation={0}
                  sx={{
                    p: 3,
                    borderRadius: 3,
                    border,
                    textDecoration: 'none',
                    color: 'inherit',
                    display: 'flex',
                    flexDirection: 'column',
                    transition: theme.transitions.create(['box-shadow', 'transform', 'border-color']),
                    '&:hover': {
                      transform: 'translateY(-2px)',
                      borderColor: 'primary.main',
                      boxShadow: `0 16px 32px -12px ${alpha(theme.palette.common.black, 0.16)}`,
                    },
                  }}
                >
                  <Iconify icon={OFFER_ICONS[index]} width={36} sx={{ color: 'primary.main', mb: 2 }} />
                  <Typography variant="subtitle1" component="h3" sx={{ fontWeight: 700, mb: 1, lineHeight: 1.4 }}>
                    {offer.title}
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.7, flexGrow: 1 }}>
                    {offer.description}
                  </Typography>
                  <Iconify icon="eva:arrow-forward-fill" width={20} sx={{ color: 'primary.main', mt: 2 }} />
                </Card>
              ))}
            </Box>
          </Box>

          {/* Why book here */}
          <Box>
            <SectionTitle title={s.whyTitle} center />
            <Box sx={{ display: 'grid', gap: { xs: 3, md: 4 }, gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' } }}>
              {s.why.map((item, index) => (
                <Stack key={item.title} spacing={1.5} alignItems={{ xs: 'flex-start', md: 'center' }} sx={{ textAlign: { md: 'center' } }}>
                  <Box
                    sx={{
                      width: 56,
                      height: 56,
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'common.white',
                      bgcolor: 'primary.main',
                      boxShadow: `0 12px 24px -8px ${alpha(theme.palette.primary.main, 0.6)}`,
                    }}
                  >
                    <Iconify icon={WHY_ICONS[index]} width={28} />
                  </Box>
                  <Typography variant="h6" component="h3">
                    {item.title}
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.7, maxWidth: 340 }}>
                    {item.description}
                  </Typography>
                </Stack>
              ))}
            </Box>
          </Box>

          <HomePartnerCta />

          {/* Help */}
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            spacing={3}
            alignItems={{ md: 'center' }}
            justifyContent="space-between"
            sx={{ p: { xs: 3, md: 4 }, borderRadius: 3, border }}
          >
            <Stack direction="row" spacing={2} alignItems="center">
              <Iconify icon="solar:chat-round-dots-bold-duotone" width={40} sx={{ color: 'primary.main', flexShrink: 0 }} />
              <Box>
                <Typography variant="h6" component="p">
                  {s.helpTitle}
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  {s.helpText}
                </Typography>
              </Box>
            </Stack>
            <Stack direction="row" spacing={1.5} sx={{ flexShrink: 0 }}>
              <Button component={RouterLink} href={fr ? '/fr/faqs' : '/faqs'} variant="outlined" color="inherit" sx={{ textTransform: 'none' }}>
                {s.helpFaq}
              </Button>
              <Button component={RouterLink} href={fr ? '/fr/contact-us' : '/contact-us'} variant="contained" sx={{ textTransform: 'none' }}>
                {s.helpContact}
              </Button>
            </Stack>
          </Stack>
        </Stack>
      </Container>
    </Box>
  );
}

AboutView.propTypes = {
  aboutData: PropTypes.object,
  stats: PropTypes.object,
  lang: PropTypes.string,
};
