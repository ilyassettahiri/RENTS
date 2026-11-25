'use client';

import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Unstable_Grid2';
import Accordion from '@mui/material/Accordion';
import Typography from '@mui/material/Typography';
import { alpha, useTheme } from '@mui/material/styles';
import AccordionSummary from '@mui/material/AccordionSummary';
import AccordionDetails from '@mui/material/AccordionDetails';

import Iconify from 'src/components/iconify';

import { REGISTER_URL, partnersStrings } from './partners-strings';

// "Become a partner" page for rental companies (/partners, /fr/partners).

function Section({ children, sx }) {
  const theme = useTheme();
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
        ...sx,
      }}
    >
      {children}
    </Card>
  );
}

Section.propTypes = {
  children: PropTypes.node,
  sx: PropTypes.object,
};

export default function PartnersView({ lang = 'en', terms }) {
  const theme = useTheme();
  const s = partnersStrings(lang, terms);
  const benefitIcons = [
    { icon: 'solar:users-group-rounded-bold-duotone', color: theme.palette.primary.main },
    { icon: 'solar:shop-bold-duotone', color: theme.palette.info.main },
    { icon: 'solar:calendar-mark-bold-duotone', color: theme.palette.warning.main },
    { icon: 'solar:wallet-money-bold-duotone', color: theme.palette.success.main },
  ];

  return (
    <Box sx={{ pt: { xs: 12, md: 16 }, pb: { xs: 8, md: 12 } }}>
      <Container maxWidth="lg">
        {/* Hero */}
        <Stack spacing={2.5} alignItems="center" sx={{ textAlign: 'center', mb: { xs: 5, md: 8 } }}>
          <Typography component="h1" variant="h2" sx={{ fontWeight: 800, maxWidth: 820 }}>
            {s.heroTitle}
          </Typography>
          <Typography variant="h6" sx={{ color: 'text.secondary', fontWeight: 400, maxWidth: 760 }}>
            {s.heroText}
          </Typography>
          <Button href={REGISTER_URL} variant="contained" size="large" sx={{ px: 4 }}>
            {s.heroCta}
          </Button>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {s.heroNote}
          </Typography>
        </Stack>

        {/* Benefits */}
        <Section>
          <Typography component="h2" variant="h3" sx={{ fontWeight: 800, textAlign: 'center', mb: 4 }}>
            {s.benefitsTitle}
          </Typography>
          <Grid container spacing={3}>
            {s.benefits.map((benefit, index) => (
              <Grid key={benefit.title} xs={12} sm={6}>
                <Stack
                  direction="row"
                  spacing={2.5}
                  sx={{
                    p: 3,
                    height: 1,
                    borderRadius: 2.5,
                    bgcolor: alpha(theme.palette.grey[500], 0.04),
                    border: `1px solid ${alpha(theme.palette.grey[500], 0.08)}`,
                  }}
                >
                  <Stack
                    alignItems="center"
                    justifyContent="center"
                    sx={{
                      width: 52,
                      height: 52,
                      flexShrink: 0,
                      borderRadius: 2,
                      color: benefitIcons[index].color,
                      bgcolor: alpha(benefitIcons[index].color, 0.1),
                    }}
                  >
                    <Iconify icon={benefitIcons[index].icon} width={28} />
                  </Stack>
                  <Stack spacing={0.5}>
                    <Typography component="h3" variant="subtitle1" sx={{ fontWeight: 700 }}>
                      {benefit.title}
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.6 }}>
                      {benefit.text}
                    </Typography>
                  </Stack>
                </Stack>
              </Grid>
            ))}
          </Grid>
        </Section>

        {/* Steps + pricing */}
        <Grid container spacing={4} sx={{ mb: 4 }}>
          <Grid xs={12} md={7}>
            <Section sx={{ mb: 0, height: 1 }}>
              <Typography component="h2" variant="h4" sx={{ fontWeight: 800, mb: 3 }}>
                {s.stepsTitle}
              </Typography>
              <Stack spacing={3}>
                {s.steps.map((step, index) => (
                  <Stack key={step.title} direction="row" spacing={2}>
                    <Stack
                      alignItems="center"
                      justifyContent="center"
                      sx={{
                        width: 36,
                        height: 36,
                        flexShrink: 0,
                        borderRadius: '50%',
                        fontWeight: 800,
                        color: 'primary.main',
                        bgcolor: alpha(theme.palette.primary.main, 0.1),
                      }}
                    >
                      {index + 1}
                    </Stack>
                    <Stack spacing={0.5}>
                      <Typography component="h3" variant="subtitle1" sx={{ fontWeight: 700 }}>
                        {step.title}
                      </Typography>
                      <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.6 }}>
                        {step.text}
                      </Typography>
                    </Stack>
                  </Stack>
                ))}
              </Stack>
            </Section>
          </Grid>

          <Grid xs={12} md={5}>
            <Section
              sx={{
                mb: 0,
                height: 1,
                textAlign: 'center',
                border: `2px solid ${alpha(theme.palette.primary.main, 0.4)}`,
              }}
            >
              <Typography component="h2" variant="h4" sx={{ fontWeight: 800, mb: 2 }}>
                {s.pricingTitle}
              </Typography>
              <Typography variant="h1" component="p" sx={{ fontWeight: 800, color: 'primary.main', lineHeight: 1 }}>
                {s.pricingPrice}
              </Typography>
              <Typography variant="subtitle1" sx={{ color: 'text.secondary', mb: 3 }}>
                {s.pricingPer}
              </Typography>
              <Stack spacing={1.5} sx={{ textAlign: 'left', mb: 4 }}>
                {s.pricingPoints.map((point) => (
                  <Stack key={point} direction="row" spacing={1.5} alignItems="flex-start">
                    <Iconify icon="solar:check-circle-bold" width={22} sx={{ color: 'success.main', flexShrink: 0, mt: '1px' }} />
                    <Typography variant="body2">{point}</Typography>
                  </Stack>
                ))}
              </Stack>
              <Button href={REGISTER_URL} variant="contained" size="large" fullWidth>
                {s.pricingCta}
              </Button>
            </Section>
          </Grid>
        </Grid>

        {/* Who can join */}
        <Section>
          <Typography component="h2" variant="h4" sx={{ fontWeight: 800, mb: 1.5 }}>
            {s.whoTitle}
          </Typography>
          <Typography variant="body1" sx={{ color: 'text.secondary', lineHeight: 1.7 }}>
            {s.whoText}
          </Typography>
        </Section>

        {/* FAQ */}
        <Section>
          <Typography component="h2" variant="h4" sx={{ fontWeight: 800, mb: 2 }}>
            {s.faqTitle}
          </Typography>
          {s.faqs.map((faq) => (
            <Accordion key={faq.q} disableGutters elevation={0} sx={{ '&:before': { display: 'none' }, borderBottom: `1px solid ${alpha(theme.palette.grey[500], 0.12)}` }}>
              <AccordionSummary expandIcon={<Iconify icon="eva:arrow-ios-downward-fill" />}>
                <Typography component="h3" variant="subtitle1" sx={{ fontWeight: 700 }}>
                  {faq.q}
                </Typography>
              </AccordionSummary>
              <AccordionDetails>
                <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.7 }}>
                  {faq.a}
                </Typography>
              </AccordionDetails>
            </Accordion>
          ))}
        </Section>

        {/* Final call to action */}
        <Box
          sx={{
            p: { xs: 3, md: 5 },
            borderRadius: 3,
            textAlign: 'center',
            bgcolor: 'rgba(30, 144, 255, 0.06)',
            border: '1px solid rgba(30, 144, 255, 0.2)',
          }}
        >
          <Typography component="h2" variant="h4" sx={{ fontWeight: 800, mb: 1 }}>
            {s.finalTitle}
          </Typography>
          <Typography variant="body1" sx={{ color: 'text.secondary', mb: 3 }}>
            {s.finalText}
          </Typography>
          <Button href={REGISTER_URL} variant="contained" size="large" sx={{ px: 4 }}>
            {s.heroCta}
          </Button>
        </Box>
      </Container>
    </Box>
  );
}

PartnersView.propTypes = {
  lang: PropTypes.string,
  terms: PropTypes.object,
};
