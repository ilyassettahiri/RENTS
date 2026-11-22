'use client';

import PropTypes from 'prop-types';
import { useState } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Unstable_Grid2';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import { alpha, useTheme } from '@mui/material/styles';

import Iconify from 'src/components/iconify';

import ContactInfo from 'src/sections/contact/contact-info';

// ----------------------------------------------------------------------

// Legal page layout (privacy policy, terms of service) in English or French. Texts live in
// legal-content.js; this only renders them.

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
        spacing={1.5}
        component="ul"
        sx={{ pl: 3, mb: 2, color: 'text.secondary', typography: 'body2' }}
      >
        {block.ul.map(([label, text]) => (
          <li key={label}>
            <strong>{label}</strong>
            {colon}
            {after(text)}
          </li>
        ))}
      </Stack>
    ) : (
      // eslint-disable-next-line react/no-array-index-key
      <Typography key={index} variant="body1" paragraph color="text.secondary">
        {block.p}
      </Typography>
    )
  );
}

SectionBlocks.propTypes = {
  blocks: PropTypes.array,
  lang: PropTypes.string,
};

export default function LegalView({ doc, lang = 'en', heroWidth = 'lg' }) {
  const theme = useTheme();
  const [activeSection, setActiveSection] = useState(doc.sections[0]?.id);

  const scrollToSection = (id) => {
    setActiveSection(id);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <Box sx={{ pb: { xs: 8, md: 12 }, }}>
      {/* Header Hero */}
      <Box
        sx={{
          py: { xs: 8, md: 10 },
          px: 2.5,
          textAlign: 'center',
          bgcolor: 'grey.900',
          color: 'common.white',
        }}
      >
        <Container maxWidth={heroWidth}>
          <Chip
            label={doc.updated}
            size="small"
            sx={{
              mb: 2,
              bgcolor: alpha(theme.palette.primary.main, 0.16),
              color: 'primary.light',
              fontWeight: 700,
            }}
          />
          <Typography component="h1" variant="h2" sx={{ fontWeight: 800, mb: 2 }}>
            {doc.title}
          </Typography>
          <Typography variant="body1" sx={{ color: 'grey.400', maxWidth: 640, mx: 'auto', lineHeight: 1.7 }}>
            {doc.intro}
          </Typography>
        </Container>
      </Box>

      {/* Policy Content */}
      <Container maxWidth="lg" sx={{ mt: { xs: 4, md: 6 } }}>
        <Grid container spacing={4}>
          {/* Quick Nav Sidebar (Desktop) */}
          <Grid xs={12} md={4} sx={{ display: { xs: 'none', md: 'block' } }}>
            <Card
              elevation={0}
              sx={{
                p: 2.5,
                borderRadius: 3,
                position: 'sticky',
                top: 100,
                border: `solid 1px ${alpha(theme.palette.grey[500], 0.12)}`,
                bgcolor: 'background.paper',
              }}
            >
              <Typography variant="subtitle2" sx={{ color: 'text.secondary', mb: 2, px: 1, fontWeight: 700 }}>
                {doc.tocLabel}
              </Typography>
              <Stack spacing={1}>
                {doc.sections.map((sec) => {
                  const isActive = activeSection === sec.id;
                  return (
                    <Box
                      key={sec.id}
                      onClick={() => scrollToSection(sec.id)}
                      sx={{
                        p: 1.5,
                        borderRadius: 2,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1.5,
                        transition: theme.transitions.create(['background-color', 'color']),
                        bgcolor: isActive ? alpha(theme.palette.primary.main, 0.08) : 'transparent',
                        color: isActive ? 'primary.main' : 'text.primary',
                        '&:hover': {
                          bgcolor: alpha(theme.palette.primary.main, 0.04),
                        },
                      }}
                    >
                      <Iconify icon={sec.icon} width={20} sx={{ flexShrink: 0 }} />
                      <Typography variant="body2" sx={{ fontWeight: isActive ? 700 : 500 }}>
                        {sec.title}
                      </Typography>
                    </Box>
                  );
                })}
              </Stack>
            </Card>
          </Grid>

          {/* Main Privacy Text */}
          <Grid xs={12} md={8}>
            <Stack spacing={3}>
              {doc.sections.map((section) => (
                <Card
                  key={section.id}
                  id={section.id}
                  elevation={0}
                  sx={{
                    p: { xs: 3, md: 4 },
                    borderRadius: 3,
                    border: `solid 1px ${alpha(theme.palette.grey[500], 0.12)}`,
                    boxShadow: `0 8px 24px -4px ${alpha(theme.palette.common.black, 0.04)}`,
                    bgcolor: 'background.paper',
                  }}
                >
                  <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 2.5 }}>
                    <Box
                      sx={{
                        width: 44,
                        height: 44,
                        borderRadius: 2,
                        bgcolor: alpha(theme.palette.primary.main, 0.03),
                        color: 'primary.main',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <Iconify icon={section.icon} width={24} />
                    </Box>
                    <Typography variant="h5" component="h2" sx={{ fontWeight: 800 }}>
                      {section.title}
                    </Typography>
                  </Stack>
                  <Divider sx={{ mb: 3, borderStyle: 'dashed' }} />
                  <SectionBlocks blocks={section.blocks} lang={lang} />
                </Card>
              ))}
            </Stack>
          </Grid>
        </Grid>
        {/* Contact Section */}
        <Box sx={{ mt: { xs: 8, md: 12 } }}>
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
};
