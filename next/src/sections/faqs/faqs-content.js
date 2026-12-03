'use client';

import PropTypes from 'prop-types';
import { useState, useCallback } from 'react';

import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Accordion from '@mui/material/Accordion';
import Typography from '@mui/material/Typography';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary, { accordionSummaryClasses } from '@mui/material/AccordionSummary';
import { alpha, useTheme } from '@mui/material/styles';

import Iconify from 'src/components/iconify';

import { faqStrings } from './faqs-strings';

// Email, phone, seller site and "Contact page" in answers become links (they were plain text, so
// "How can I contact RENTS.ma?" and "How do I join?" gave addresses nobody could tap).
const LINK_PATTERN = /(contact@rents\.ma|\+212 673-044836|accounts\.rents\.ma|Contact page|page Contact)/g;

function linkify(text = '', lang = 'en') {
  return String(text)
    .split(LINK_PATTERN)
    .map((part, index) => {
      let href = null;
      if (part === 'contact@rents.ma') href = 'mailto:contact@rents.ma';
      else if (part === '+212 673-044836') href = 'tel:+212673044836';
      else if (part === 'accounts.rents.ma') href = `https://accounts.rents.ma/auth/register?lang=${lang === 'fr' ? 'fr' : 'en'}`;
      else if (part === 'Contact page' || part === 'page Contact') href = lang === 'fr' ? '/fr/contact-us' : '/contact-us';
      return href ? (
        // eslint-disable-next-line react/no-array-index-key
        <Link key={index} href={href} underline="always" color="primary">
          {part}
        </Link>
      ) : (
        part
      );
    });
}

export default function SupportContent({ contents, lang = 'en' }) {
  const s = faqStrings(lang);
  const theme = useTheme();
  const [expanded, setExpanded] = useState(false);

  const handleChangeExpanded = useCallback(
    (panel) => (_, isExpanded) => {
      setExpanded(isExpanded ? panel : false);
    },
    []
  );

  if (!contents || contents.length === 0) {
    return (
      <Stack alignItems="center" justifyContent="center" sx={{ py: 8, textAlign: 'center' }}>
        <Iconify icon="solar:document-medicine-bold-duotone" width={56} sx={{ color: 'text.disabled', mb: 1.5 }} />
        <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
          {s.noResults}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {s.noResultsText}
        </Typography>
      </Stack>
    );
  }

  return (
    <Stack spacing={1.5}>
      {contents.map((faq) => {
        const isCurrentExpanded = expanded === faq.id;

        return (
          <Accordion
            key={faq.id}
            expanded={isCurrentExpanded}
            onChange={handleChangeExpanded(faq.id)}
            elevation={0}
            sx={{
              borderRadius: '12px !important',
              border: `1px solid ${
                isCurrentExpanded
                  ? alpha(theme.palette.primary.main, 0.32)
                  : alpha(theme.palette.grey[500], 0.12)
              }`,
              transition: theme.transitions.create(['border-color', 'box-shadow']),
              '&:before': { display: 'none' },
              '&.Mui-expanded': {
                boxShadow: `0 4px 16px -2px ${alpha(theme.palette.common.black, 0.04)}`,
              },
            }}
          >
            <AccordionSummary
              expandIcon={
                <Iconify
                  icon="solar:alt-arrow-down-bold-duotone"
                  width={20}
                  sx={{
                    color: isCurrentExpanded ? 'primary.main' : 'text.disabled',
                    transition: theme.transitions.create('transform'),
                  }}
                />
              }
              sx={{
                px: 2.5,
                py: 1,
                borderRadius: 3,
                [`& .${accordionSummaryClasses.content}`]: {
                  my: 1,
                },
              }}
            >
              <Typography
                variant="subtitle1"
                sx={{
                  fontWeight: 700,
                  lineHeight: 1.45,
                  color: isCurrentExpanded ? 'primary.main' : 'text.primary',
                }}
              >
                {faq.attributes?.question}
              </Typography>
            </AccordionSummary>

            <AccordionDetails sx={{ px: 2.5, pb: 2.5, pt: 0 }}>
              <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.7 }}>
                {linkify(faq.attributes?.answer, lang)}
              </Typography>
            </AccordionDetails>
          </Accordion>
        );
      })}
    </Stack>
  );
}

SupportContent.propTypes = {
  contents: PropTypes.array.isRequired,
  lang: PropTypes.string,
};
