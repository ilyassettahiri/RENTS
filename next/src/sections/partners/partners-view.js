'use client';

import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Accordion from '@mui/material/Accordion';
import Typography from '@mui/material/Typography';
import { alpha, useTheme } from '@mui/material/styles';
import AccordionSummary from '@mui/material/AccordionSummary';
import AccordionDetails from '@mui/material/AccordionDetails';

import { RouterLink } from 'src/routes/components';

import Iconify from 'src/components/iconify';

import { trackEvent } from 'src/utils/analytics';
import { PARTNER_TERMS_READY } from 'src/sections/legal/partner-terms-content';

import { REGISTER_URL, partnersStrings } from './partners-strings';

// ----------------------------------------------------------------------

// "Become a partner" page for rental companies (/partners, /fr/partners). Redesigned 2026-12-01:
// dark hero with the price at a glance, benefits, the 4 steps as a timeline, pricing beside who
// can join, questions, and a final call to action. Texts in partners-strings.js.

const BENEFIT_ICONS = [
  'solar:users-group-rounded-bold-duotone',
  'solar:shop-bold-duotone',
  'solar:calendar-mark-bold-duotone',
  'solar:wallet-money-bold-duotone',
];
const STEP_ICONS = [
  'solar:user-plus-bold-duotone',
  'solar:document-add-bold-duotone',
  'solar:shield-check-bold-duotone',
  'solar:rocket-2-bold-duotone',
];

const WHITE_BUTTON = {
  bgcolor: 'common.white',
  color: '#0b0d10',
  fontWeight: 700,
  textTransform: 'none',
  '&:hover': { bgcolor: 'grey.200' },
};

function Heading({ overline, title, center }) {
  return (
    <Box sx={{ mb: { xs: 4, md: 5 }, textAlign: center ? 'center' : 'left' }}>
      {overline && (
        <Typography variant="overline" sx={{ color: 'primary.main', letterSpacing: 1.2 }}>
          {overline}
        </Typography>
      )}
      <Typography component="h2" sx={{ fontWeight: 800, fontSize: { xs: 26, md: 36 }, lineHeight: 1.2, mt: overline ? 1 : 0 }}>
        {title}
      </Typography>
    </Box>
  );
}

Heading.propTypes = { overline: PropTypes.string, title: PropTypes.string, center: PropTypes.bool };

export default function PartnersView({ lang = 'en', terms }) {
  const theme = useTheme();
  const s = partnersStrings(lang, terms);
  const fr = lang === 'fr';
  const registerUrl = `${REGISTER_URL}?lang=${fr ? 'fr' : 'en'}`;
  const border = `solid 1px ${alpha(theme.palette.grey[500], 0.16)}`;

  return (
    <Box sx={{ pb: { xs: 8, md: 12 } }}>
      {/* Hero */}
      <Box
        sx={{
          pt: { xs: 6, md: 10 },
          pb: { xs: 8, md: 12 },
          color: 'common.white',
          bgcolor: '#0b0d10',
          backgroundImage: `radial-gradient(circle at 80% 20%, ${alpha(theme.palette.primary.main, 0.3)} 0%, transparent 45%)`,
        }}
      >
        <Container maxWidth="lg">
          <Box
            sx={{
              display: 'grid',
              gap: { xs: 5, md: 8 },
              alignItems: 'center',
              gridTemplateColumns: { xs: '1fr', md: '7fr 5fr' },
            }}
          >
            <Box>
              <Stack direction="row" spacing={1} sx={{ mb: 2.5, typography: 'caption', color: 'grey.500' }}>
                <Link component={RouterLink} href={fr ? '/fr' : '/en'} color="inherit" underline="hover">
                  {s.crumbHome}
                </Link>
                <Box component="span">/</Box>
                <Box component="span">{s.breadcrumb}</Box>
              </Stack>
              <Typography variant="overline" sx={{ color: 'primary.light', letterSpacing: 1.5 }}>
                {s.heroOverline}
              </Typography>
              <Typography component="h1" sx={{ fontWeight: 800, lineHeight: 1.12, fontSize: { xs: 34, md: 54 }, mt: 1, mb: 2.5 }}>
                {s.heroTitle}
              </Typography>
              <Typography sx={{ color: 'grey.400', lineHeight: 1.75, fontSize: { xs: 16, md: 18 }, mb: 3, maxWidth: 600 }}>
                {s.heroText}
              </Typography>
              <Stack spacing={1.25} sx={{ mb: 4 }}>
                {s.heroPoints.map((point) => (
                  <Stack key={point} direction="row" spacing={1.25} alignItems="center">
                    <Iconify icon="solar:check-circle-bold" width={20} sx={{ color: '#4da3ff', flexShrink: 0 }} />
                    <Typography sx={{ fontWeight: 600, color: 'grey.200' }}>{point}</Typography>
                  </Stack>
                ))}
              </Stack>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                <Button href={registerUrl} onClick={() => trackEvent('partner_signup_click', { place: 'hero' })} variant="contained" size="large" endIcon={<Iconify icon="eva:arrow-forward-fill" />} sx={{ px: 4, ...WHITE_BUTTON }}>
                  {s.heroCta}
                </Button>
                <Button
                  href="#pricing"
                  variant="outlined"
                  size="large"
                  sx={{ textTransform: 'none', color: 'common.white', borderColor: alpha(theme.palette.common.white, 0.32) }}
                >
                  {s.heroSecondary}
                </Button>
              </Stack>
            </Box>

            {/* Store preview card */}
            <Box
              sx={{
                p: { xs: 3, md: 4 },
                borderRadius: 4,
                bgcolor: alpha(theme.palette.common.white, 0.06),
                border: `solid 1px ${alpha(theme.palette.common.white, 0.12)}`,
                backdropFilter: 'blur(8px)',
              }}
            >
              <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 3 }}>
                <Box
                  sx={{
                    width: 56,
                    height: 56,
                    borderRadius: 2,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    bgcolor: 'primary.main',
                    color: 'common.white',
                  }}
                >
                  <Iconify icon="solar:shop-bold-duotone" width={30} />
                </Box>
                <Box>
                  <Typography sx={{ fontWeight: 700 }}>{s.heroCardTitle}</Typography>
                  <Stack direction="row" spacing={0.5} alignItems="center" sx={{ color: '#4da3ff' }}>
                    <Iconify icon="solar:verified-check-bold" width={16} />
                    <Typography variant="caption" sx={{ fontWeight: 700 }}>
                      {s.heroCardBadge}
                    </Typography>
                  </Stack>
                </Box>
              </Stack>
              <Stack direction="row" alignItems="baseline" spacing={1} sx={{ mb: 0.5 }}>
                <Typography sx={{ fontWeight: 800, fontSize: { xs: 40, md: 48 }, lineHeight: 1 }}>{s.pricingPrice}</Typography>
                <Typography sx={{ color: 'grey.400' }}>{s.pricingPer}</Typography>
              </Stack>
              <Typography variant="body2" sx={{ color: 'grey.400', mb: 3 }}>
                {s.heroNote}
              </Typography>
              <Stack spacing={1.25}>
                {s.pricingPoints.slice(0, 2).map((point) => (
                  <Stack key={point} direction="row" spacing={1.25} alignItems="flex-start">
                    <Iconify icon="solar:check-circle-bold" width={18} sx={{ color: 'success.light', flexShrink: 0, mt: '2px' }} />
                    <Typography variant="body2" sx={{ color: 'grey.300' }}>
                      {point}
                    </Typography>
                  </Stack>
                ))}
              </Stack>
            </Box>
          </Box>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ mt: { xs: 8, md: 12 } }}>
        <Stack spacing={{ xs: 8, md: 12 }}>
          {/* Benefits */}
          <Box>
            <Heading title={s.benefitsTitle} center />
            <Box sx={{ display: 'grid', gap: { xs: 2, md: 3 }, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: 'repeat(4, 1fr)' } }}>
              {s.benefits.map((benefit, index) => (
                <Card key={benefit.title} elevation={0} sx={{ p: 3, borderRadius: 3, border }}>
                  <Box
                    sx={{
                      width: 52,
                      height: 52,
                      mb: 2.5,
                      borderRadius: 2,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'primary.main',
                      bgcolor: alpha(theme.palette.primary.main, 0.1),
                    }}
                  >
                    <Iconify icon={BENEFIT_ICONS[index]} width={28} />
                  </Box>
                  <Typography component="h3" variant="subtitle1" sx={{ fontWeight: 700, mb: 1, lineHeight: 1.4 }}>
                    {benefit.title}
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.7 }}>
                    {benefit.text}
                  </Typography>
                </Card>
              ))}
            </Box>
          </Box>

          {/* Steps */}
          <Box
            sx={{
              p: { xs: 3, md: 6 },
              borderRadius: 4,
              bgcolor: alpha(theme.palette.primary.main, 0.04),
              border: `solid 1px ${alpha(theme.palette.primary.main, 0.12)}`,
            }}
          >
            <Heading title={s.stepsTitle} center />
            <Box sx={{ display: 'grid', gap: { xs: 3, md: 3 }, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: 'repeat(4, 1fr)' }, position: 'relative' }}>
              {s.steps.map((step, index) => (
                <Stack key={step.title} spacing={1.5} sx={{ position: 'relative' }}>
                  <Stack direction="row" alignItems="center" spacing={1.5}>
                    <Box
                      sx={{
                        width: 48,
                        height: 48,
                        flexShrink: 0,
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'common.white',
                        bgcolor: 'primary.main',
                        boxShadow: `0 10px 20px -8px ${alpha(theme.palette.primary.main, 0.7)}`,
                      }}
                    >
                      <Iconify icon={STEP_ICONS[index]} width={24} />
                    </Box>
                    <Typography variant="overline" sx={{ color: 'text.disabled' }}>
                      {fr ? 'Étape' : 'Step'} {index + 1}
                    </Typography>
                  </Stack>
                  <Typography component="h3" variant="subtitle1" sx={{ fontWeight: 700, lineHeight: 1.4 }}>
                    {step.title}
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.7 }}>
                    {step.text}
                  </Typography>
                </Stack>
              ))}
            </Box>
          </Box>

          {/* Pricing + who can join */}
          <Box
            id="pricing"
            sx={{
              scrollMarginTop: 96,
              display: 'grid',
              gap: { xs: 3, md: 4 },
              alignItems: 'stretch',
              gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: '5fr 7fr' },
            }}
          >
            <Box
              sx={{
                p: { xs: 3.5, md: 5 },
                borderRadius: 4,
                color: 'common.white',
                bgcolor: '#0b0d10',
                backgroundImage: `radial-gradient(circle at 100% 0%, ${alpha(theme.palette.primary.main, 0.35)} 0%, transparent 50%)`,
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <Typography component="h2" sx={{ fontWeight: 800, fontSize: { xs: 22, md: 26 }, mb: 2 }}>
                {s.pricingTitle}
              </Typography>
              <Stack direction="row" alignItems="baseline" spacing={1}>
                <Typography component="p" sx={{ fontWeight: 800, fontSize: { xs: 48, md: 60 }, lineHeight: 1 }}>
                  {s.pricingPrice}
                </Typography>
                <Typography sx={{ color: 'grey.400' }}>{s.pricingPer}</Typography>
              </Stack>
              <Stack spacing={1.5} sx={{ my: 4, flexGrow: 1 }}>
                {s.pricingPoints.map((point) => (
                  <Stack key={point} direction="row" spacing={1.5} alignItems="flex-start">
                    <Iconify icon="solar:check-circle-bold" width={20} sx={{ color: '#4da3ff', flexShrink: 0, mt: '2px' }} />
                    <Typography variant="body2" sx={{ color: 'grey.300', lineHeight: 1.6 }}>
                      {point}
                    </Typography>
                  </Stack>
                ))}
              </Stack>
              <Button href={registerUrl} onClick={() => trackEvent('partner_signup_click', { place: 'pricing' })} variant="contained" size="large" fullWidth sx={WHITE_BUTTON}>
                {s.pricingCta}
              </Button>
              {/* The terms companies accept at verification, readable before signing up */}
              {PARTNER_TERMS_READY && (
                <Typography
                  component="a"
                  href={lang === 'fr' ? '/fr/partners/terms' : '/partners/terms'}
                  variant="body2"
                  sx={{ display: 'block', textAlign: 'center', mt: 1.5, color: 'grey.400', textDecoration: 'underline', '&:hover': { color: 'common.white' } }}
                >
                  {s.termsLink}
                </Typography>
              )}
            </Box>

            <Card elevation={0} sx={{ p: { xs: 3.5, md: 5 }, borderRadius: 4, border }}>
              <Typography component="h2" sx={{ fontWeight: 800, fontSize: { xs: 22, md: 26 }, mb: 2 }}>
                {s.whoTitle}
              </Typography>
              <Stack
                direction="row"
                spacing={1.5}
                sx={{
                  p: 2,
                  mb: 3,
                  borderRadius: 2,
                  bgcolor: alpha(theme.palette.warning.main, 0.08),
                  border: `solid 1px ${alpha(theme.palette.warning.main, 0.2)}`,
                }}
              >
                <Iconify icon="solar:buildings-2-bold-duotone" width={24} sx={{ color: 'warning.dark', flexShrink: 0 }} />
                <Typography variant="body2" sx={{ lineHeight: 1.6 }}>
                  {s.whoEligible}
                </Typography>
              </Stack>
              <Typography variant="subtitle2" sx={{ mb: 1.5 }}>
                {s.whoWhat}
              </Typography>
              <Stack direction="row" flexWrap="wrap" useFlexGap spacing={1}>
                {s.whoCategories.map((cat) => (
                  <Chip key={cat} label={cat} variant="outlined" sx={{ borderColor: alpha(theme.palette.grey[500], 0.24), fontWeight: 500 }} />
                ))}
              </Stack>
            </Card>
          </Box>

          {/* Questions */}
          <Box sx={{ display: 'grid', gap: { xs: 2, md: 8 }, gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: '4fr 8fr' } }}>
            <Box>
              <Heading title={s.faqTitle} />
            </Box>
            <Box>
              {s.faqs.map((faq) => (
                <Accordion
                  key={faq.q}
                  disableGutters
                  elevation={0}
                  sx={{ '&:before': { display: 'none' }, bgcolor: 'transparent', borderBottom: `1px solid ${alpha(theme.palette.grey[500], 0.16)}` }}
                >
                  <AccordionSummary expandIcon={<Iconify icon="eva:plus-fill" />} sx={{ px: 0, py: 1 }}>
                    <Typography component="h3" variant="subtitle1" sx={{ fontWeight: 700, lineHeight: 1.4 }}>
                      {faq.q}
                    </Typography>
                  </AccordionSummary>
                  <AccordionDetails sx={{ px: 0, pt: 0, pb: 2.5 }}>
                    <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.8 }}>
                      {faq.a}
                    </Typography>
                  </AccordionDetails>
                </Accordion>
              ))}
            </Box>
          </Box>

          {/* Final call to action */}
          <Box
            sx={{
              p: { xs: 4, md: 7 },
              borderRadius: 4,
              textAlign: 'center',
              color: 'common.white',
              bgcolor: '#0b0d10',
              backgroundImage: `radial-gradient(ellipse at top, ${alpha(theme.palette.primary.main, 0.3)} 0%, transparent 60%)`,
            }}
          >
            <Typography component="h2" sx={{ fontWeight: 800, fontSize: { xs: 26, md: 36 }, lineHeight: 1.2, mb: 1.5 }}>
              {s.finalTitle}
            </Typography>
            <Typography sx={{ color: 'grey.400', mb: 4 }}>{s.finalText}</Typography>
            <Button href={registerUrl} onClick={() => trackEvent('partner_signup_click', { place: 'final' })} variant="contained" size="large" endIcon={<Iconify icon="eva:arrow-forward-fill" />} sx={{ px: 4, ...WHITE_BUTTON }}>
              {s.heroCta}
            </Button>
          </Box>
        </Stack>
      </Container>
    </Box>
  );
}

PartnersView.propTypes = {
  lang: PropTypes.string,
  terms: PropTypes.object,
};
