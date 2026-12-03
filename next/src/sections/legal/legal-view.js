'use client';

import PropTypes from 'prop-types';
import { useState, useEffect } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import GlobalStyles from '@mui/material/GlobalStyles';
import { alpha, useTheme } from '@mui/material/styles';

import { RouterLink } from 'src/routes/components';

import Iconify from 'src/components/iconify';

import ContactInfo from 'src/sections/contact/contact-info';
import { PARTNER_TERMS_READY } from 'src/sections/legal/partner-terms-content';

// ----------------------------------------------------------------------

// Legal page layout (privacy policy, terms of service, partner terms) in English or French.
// Texts live in legal-content.js / partner-terms-content.js; this only renders them (the wording
// is approved: change the layout here, never the texts).

const LABELS = {
  en: {
    legal: 'Legal',
    home: 'Home',
    sections: (n) => `${n} sections`,
    company: 'RENTS SARL AU · Morocco',
    print: 'Print or save as PDF',
    questions: 'Questions about this page?',
    questionsText: 'Write to us and a member of the team will answer you.',
    other: 'Other legal pages',
    privacy: 'Privacy policy',
    terms: 'Terms of service',
    partnerTerms: 'Partner terms (rental companies)',
    top: 'Back to top',
    contents: 'Contents',
  },
  fr: {
    legal: 'Mentions légales',
    home: 'Accueil',
    sections: (n) => `${n} sections`,
    company: 'RENTS SARL AU · Maroc',
    print: 'Imprimer ou enregistrer en PDF',
    questions: 'Une question sur cette page ?',
    questionsText: "Écrivez-nous : un membre de l'équipe vous répondra.",
    other: 'Autres pages légales',
    privacy: 'Politique de confidentialité',
    terms: "Conditions d'utilisation",
    partnerTerms: 'Conditions partenaires (sociétés de location)',
    top: 'Haut de page',
    contents: 'Sommaire',
  },
};

const CONTACT_EMAIL = 'contact@rents.ma';

function SectionBlocks({ blocks = [], lang }) {
  // French puts a space before the colon and continues in lowercase ("Caution : certains loueurs…"),
  // except for the brand name
  const colon = lang === 'fr' ? ' : ' : ': ';
  const after = (text) =>
    lang === 'fr' && !/^Rents\.ma/.test(text) ? text.charAt(0).toLowerCase() + text.slice(1) : text;
  return blocks.map((block, index) =>
    block.ul ? (
      <Stack
        // eslint-disable-next-line react/no-array-index-key
        key={index}
        spacing={1.75}
        component="ul"
        sx={{
          pl: 0,
          m: 0,
          mb: 2.5,
          listStyle: 'none',
          color: 'text.secondary',
          typography: 'body1',
          lineHeight: 1.75,
        }}
      >
        {block.ul.map(([label, text]) => (
          <Box component="li" key={label} sx={{ display: 'flex', gap: 1.5 }}>
            <Iconify
              icon="solar:check-circle-bold"
              width={18}
              sx={{ color: 'primary.main', mt: '5px', flexShrink: 0 }}
            />
            <span>
              <Box component="strong" sx={{ color: 'text.primary', fontWeight: 600 }}>
                {label}
              </Box>
              {colon}
              {after(text)}
            </span>
          </Box>
        ))}
      </Stack>
    ) : (
      <Typography
        // eslint-disable-next-line react/no-array-index-key
        key={index}
        variant="body1"
        paragraph
        sx={{ color: 'text.secondary', lineHeight: 1.8, '&:last-child': { mb: 0 } }}
      >
        {block.p}
      </Typography>
    )
  );
}

SectionBlocks.propTypes = {
  blocks: PropTypes.array,
  lang: PropTypes.string,
};

export default function LegalView({ doc, lang = 'en', heroWidth = 'lg', current }) {
  const theme = useTheme();
  const fr = lang === 'fr';
  const L = LABELS[fr ? 'fr' : 'en'];
  const prefix = fr ? '/fr' : '';
  const [activeSection, setActiveSection] = useState(doc.sections[0]?.id);

  // Highlight the section being read in the contents (it only changed on click before)
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActiveSection(visible[0].target.id);
      },
      { rootMargin: '-90px 0px -60% 0px' }
    );
    doc.sections.forEach((sec) => {
      const el = document.getElementById(sec.id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [doc.sections]);

  const scrollToSection = (id) => {
    setActiveSection(id);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const border = `solid 1px ${alpha(theme.palette.grey[500], 0.16)}`;

  // Links to the other published legal pages (partner terms published on 2026-12-03)
  const otherPages = [
    { key: 'terms', label: L.terms, href: `${prefix}/terms-of-service` },
    { key: 'privacy', label: L.privacy, href: `${prefix}/privacy-policy` },
    ...(PARTNER_TERMS_READY ? [{ key: 'partners', label: L.partnerTerms, href: `${prefix}/partners/terms` }] : []),
  ].filter((p) => p.key !== current);

  const renderToc = (
    <Stack spacing={0.5} component="nav" aria-label={L.contents}>
      {doc.sections.map((sec) => {
        const isActive = activeSection === sec.id;
        return (
          <Box
            key={sec.id}
            component="a"
            href={`#${sec.id}`}
            onClick={(e) => {
              e.preventDefault();
              scrollToSection(sec.id);
            }}
            sx={{
              py: 1,
              px: 1.5,
              borderRadius: 1.5,
              display: 'flex',
              alignItems: 'center',
              gap: 1.25,
              textDecoration: 'none',
              borderLeft: '3px solid',
              borderColor: isActive ? 'primary.main' : 'transparent',
              transition: theme.transitions.create(['background-color', 'color', 'border-color']),
              bgcolor: isActive ? alpha(theme.palette.primary.main, 0.08) : 'transparent',
              color: isActive ? 'primary.main' : 'text.secondary',
              '&:hover': { bgcolor: alpha(theme.palette.primary.main, 0.04), color: 'text.primary' },
            }}
          >
            <Iconify icon={sec.icon} width={18} sx={{ flexShrink: 0 }} />
            <Typography variant="body2" sx={{ fontWeight: isActive ? 700 : 500, lineHeight: 1.4 }}>
              {sec.title}
            </Typography>
          </Box>
        );
      })}
    </Stack>
  );

  const renderHelp = (
    <Card elevation={0} sx={{ p: 2.5, borderRadius: 2.5, border, bgcolor: alpha(theme.palette.primary.main, 0.04) }}>
      <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 1 }}>
        <Iconify icon="solar:chat-round-dots-bold-duotone" width={22} sx={{ color: 'primary.main' }} />
        <Typography variant="subtitle2">{L.questions}</Typography>
      </Stack>
      <Typography variant="body2" sx={{ color: 'text.secondary', mb: 1.5 }}>
        {L.questionsText}
      </Typography>
      <Link href={`mailto:${CONTACT_EMAIL}`} variant="subtitle2" underline="hover">
        {CONTACT_EMAIL}
      </Link>
    </Card>
  );

  return (
    <Box sx={{ pb: { xs: 8, md: 12 }, bgcolor: alpha(theme.palette.grey[500], 0.04) }}>
      {/* "Print or save as PDF": only the text on paper */}
      <GlobalStyles
        styles={{
          '@media print': {
            'header, footer, .no-print': { display: 'none !important' },
            '.MuiCard-root': { boxShadow: 'none !important' },
          },
        }}
      />
      {/* Hero */}
      <Box
        sx={{
          pt: { xs: 6, md: 9 },
          pb: { xs: 7, md: 10 },
          px: 2.5,
          textAlign: 'center',
          color: 'common.white',
          bgcolor: '#0b0d10',
          backgroundImage: `radial-gradient(ellipse at top, ${alpha(theme.palette.primary.main, 0.22)} 0%, transparent 60%)`,
        }}
      >
        <Container maxWidth={heroWidth}>
          {/* Breadcrumb */}
          <Stack
            direction="row"
            spacing={1}
            justifyContent="center"
            alignItems="center"
            sx={{ mb: 2.5, typography: 'caption', color: 'grey.500' }}
          >
            <Link component={RouterLink} href={fr ? '/fr' : '/en'} color="inherit" underline="hover">
              {L.home}
            </Link>
            <Box component="span">/</Box>
            <Box component="span">{L.legal}</Box>
          </Stack>

          <Typography component="h1" variant="h2" sx={{ fontWeight: 800, mb: 2, lineHeight: 1.2, fontSize: { xs: 32, md: 48 } }}>
            {doc.title}
          </Typography>
          <Typography
            variant="body1"
            sx={{ color: 'grey.400', maxWidth: 680, mx: 'auto', lineHeight: 1.75, mb: 3.5 }}
          >
            {doc.intro}
          </Typography>

          <Stack direction="row" flexWrap="wrap" justifyContent="center" useFlexGap spacing={1}>
            {[
              { icon: 'solar:calendar-bold-duotone', label: doc.updated },
              { icon: 'solar:list-check-bold-duotone', label: L.sections(doc.sections.length) },
              { icon: 'solar:shield-check-bold-duotone', label: L.company },
            ].map((item) => (
              <Chip
                key={item.label}
                icon={<Iconify icon={item.icon} width={16} />}
                label={item.label}
                size="small"
                sx={{
                  height: 30,
                  px: 0.5,
                  color: 'grey.300',
                  bgcolor: alpha(theme.palette.common.white, 0.06),
                  border: `solid 1px ${alpha(theme.palette.common.white, 0.1)}`,
                  '& .MuiChip-icon': { color: 'primary.light' },
                }}
              />
            ))}
          </Stack>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ mt: { xs: -4, md: -5 }, position: 'relative' }}>
        <Box
          sx={{
            display: 'grid',
            gap: { xs: 3, md: 4 },
            alignItems: 'start',
            gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: '300px minmax(0, 1fr)' },
          }}
        >
          {/* Contents: sticky column on desktop, a folded box on phones */}
          <Box sx={{ position: { md: 'sticky' }, top: { md: 96 } }} className="no-print">
            <Card
              elevation={0}
              sx={{ p: 2, borderRadius: 3, border, display: { xs: 'none', md: 'block' }, mb: 2 }}
            >
              <Typography
                variant="overline"
                sx={{ display: 'block', color: 'text.disabled', mb: 1, px: 1.5 }}
              >
                {doc.tocLabel}
              </Typography>
              {renderToc}
            </Card>

            <Card elevation={0} sx={{ borderRadius: 3, border, display: { xs: 'block', md: 'none' } }}>
              <Box
                component="details"
                sx={{
                  '& summary': { listStyle: 'none', cursor: 'pointer' },
                  '& summary::-webkit-details-marker': { display: 'none' },
                  '&[open] .toc-chevron': { transform: 'rotate(180deg)' },
                }}
              >
                <Stack component="summary" direction="row" alignItems="center" spacing={1.5} sx={{ p: 2 }}>
                  <Iconify icon="solar:list-bold" width={20} sx={{ color: 'primary.main' }} />
                  <Typography variant="subtitle2" sx={{ flexGrow: 1 }}>
                    {L.contents} · {doc.sections.length}
                  </Typography>
                  <Iconify
                    className="toc-chevron"
                    icon="eva:arrow-ios-downward-fill"
                    width={18}
                    sx={{ transition: 'transform .2s' }}
                  />
                </Stack>
                <Box sx={{ px: 1, pb: 1.5 }}>{renderToc}</Box>
              </Box>
            </Card>

            <Box sx={{ display: { xs: 'none', md: 'block' } }}>
              {renderHelp}
              <Button
                fullWidth
                color="inherit"
                onClick={() => window.print()}
                startIcon={<Iconify icon="solar:printer-minimalistic-bold-duotone" />}
                sx={{ mt: 1.5, color: 'text.secondary', textTransform: 'none' }}
              >
                {L.print}
              </Button>
            </Box>
          </Box>

          {/* Sections */}
          <Stack spacing={2.5}>
            {doc.sections.map((section) => (
              <Card
                key={section.id}
                id={section.id}
                elevation={0}
                sx={{
                  p: { xs: 3, md: 5 },
                  borderRadius: 3,
                  border,
                  scrollMarginTop: 96,
                  bgcolor: 'background.paper',
                  breakInside: 'avoid-page',
                }}
              >
                <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 3 }}>
                  <Box
                    sx={{
                      width: 48,
                      height: 48,
                      borderRadius: 2,
                      bgcolor: alpha(theme.palette.primary.main, 0.08),
                      color: 'primary.main',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <Iconify icon={section.icon} width={26} />
                  </Box>
                  <Typography variant="h5" component="h2" sx={{ fontWeight: 800, lineHeight: 1.35, fontSize: { xs: 19, md: 22 } }}>
                    {section.title}
                  </Typography>
                </Stack>
                <SectionBlocks blocks={section.blocks} lang={lang} />
              </Card>
            ))}

            {/* Phones: help box after the text */}
            <Box sx={{ display: { md: 'none' } }}>{renderHelp}</Box>

            {/* Other legal pages + back to top */}
            {otherPages.length > 0 && (
              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={1.5}
                alignItems={{ sm: 'center' }}
                className="no-print"
                sx={{ pt: 1 }}
              >
                <Typography variant="body2" sx={{ color: 'text.secondary', flexShrink: 0 }}>
                  {L.other}
                </Typography>
                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ flexGrow: 1 }}>
                  {otherPages.map((page) => (
                    <Button
                      key={page.key}
                      component={RouterLink}
                      href={page.href}
                      size="small"
                      variant="outlined"
                      color="inherit"
                      endIcon={<Iconify icon="eva:arrow-ios-forward-fill" width={16} />}
                      sx={{ textTransform: 'none', borderRadius: 5 }}
                    >
                      {page.label}
                    </Button>
                  ))}
                </Stack>
                <Button
                  size="small"
                  color="inherit"
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                  startIcon={<Iconify icon="eva:arrow-upward-fill" width={16} />}
                  sx={{ textTransform: 'none', color: 'text.secondary', alignSelf: { xs: 'flex-start', sm: 'center' } }}
                >
                  {L.top}
                </Button>
              </Stack>
            )}
          </Stack>
        </Box>

        {/* Contact */}
        <Box sx={{ mt: { xs: 8, md: 12 } }} className="no-print">
          <ContactInfo lang={lang} />
        </Box>
      </Container>
    </Box>
  );
}

LegalView.propTypes = {
  doc: PropTypes.shape({
    updated: PropTypes.string,
    title: PropTypes.string,
    intro: PropTypes.string,
    tocLabel: PropTypes.string,
    sections: PropTypes.array,
  }).isRequired,
  lang: PropTypes.string,
  heroWidth: PropTypes.string,
  current: PropTypes.string,
};
