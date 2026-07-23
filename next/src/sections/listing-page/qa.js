import { useState, useCallback } from 'react';
import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import { alpha } from '@mui/material/styles';
import Accordion from '@mui/material/Accordion';
import Typography from '@mui/material/Typography';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary, { accordionSummaryClasses } from '@mui/material/AccordionSummary';

import Iconify from 'src/components/iconify';

// ----------------------------------------------------------------------

export default function Qa({ qas }) {
  const [expanded, setExpanded] = useState(false);

  const handleChangeExpanded = useCallback(
    (panel) => (event, isExpanded) => {
      setExpanded(isExpanded ? panel : false);
    },
    []
  );

  const attributes = qas?.attributes || {};

  // Build Q&A pairs
  const qaPairs = [
    { id: 'a', question: attributes.questiona, answer: attributes.answera },
    { id: 'b', question: attributes.questionb, answer: attributes.answerb },
    { id: 'c', question: attributes.questionc, answer: attributes.answerc },
  ].filter((qa) => qa.question && qa.answer); // keep pairs that have both question and answer

  // Build policies list
  const policies = [
    attributes.policiea,
    attributes.policieb,
    attributes.policiec,
    attributes.policied,
  ].filter(Boolean);

  return (
    <Stack spacing={10} sx={{ py: 10 }}>
      {/* Q&A Section */}
      {qaPairs.length > 0 && (
        <Stack spacing={2.5}>
          <Typography variant="h4" sx={{ fontWeight: 700 }}>
            Frequently Asked Questions
          </Typography>

          <Stack spacing={1.5}>
            {qaPairs.map((faq) => {
              const isExpanded = expanded === faq.id;

              return (
                <Accordion
                  key={faq.id}
                  disableGutters
                  expanded={isExpanded}
                  onChange={handleChangeExpanded(faq.id)}
                  sx={{
                    borderRadius: '16px !important',
                    border: (theme) =>
                      `1px solid ${
                        isExpanded
                          ? theme.palette.primary.main
                          : alpha(theme.palette.grey[500], 0.2)
                      }`,
                    boxShadow: 'none',
                    bgcolor: (theme) =>
                      isExpanded
                        ? alpha(theme.palette.primary.main, 0.02)
                        : 'background.paper',
                    transition: (theme) =>
                      theme.transitions.create(
                        ['border-color', 'background-color', 'box-shadow'],
                        { duration: 200 }
                      ),
                    '&:before': { display: 'none' }, // Removes standard MUI divider line
                    '&:hover': {
                      borderColor: 'primary.main',
                    },
                  }}
                >
                  <AccordionSummary
                    sx={{
                      px: 2.5,
                      py: 1,
                      [`& .${accordionSummaryClasses.content}`]: {
                        my: 1,
                        alignItems: 'center',
                      },
                    }}
                  >
                    <Typography
                      variant="subtitle1"
                      sx={{
                        flexGrow: 1,
                        fontWeight: 600,
                        color: isExpanded ? 'primary.main' : 'text.primary',
                        transition: 'color 0.2s',
                      }}
                    >
                      {faq.question}
                    </Typography>

                    <Box
                      sx={{
                        width: 32,
                        height: 32,
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        bgcolor: (theme) =>
                          isExpanded
                            ? 'primary.main'
                            : alpha(theme.palette.text.primary, 0.05),
                        color: isExpanded ? 'common.white' : 'text.secondary',
                        transition: 'all 0.2s ease-in-out',
                      }}
                    >
                      <Iconify
                        icon={isExpanded ? 'carbon:subtract' : 'carbon:add'}
                        width={18}
                      />
                    </Box>
                  </AccordionSummary>

                  <AccordionDetails
                    sx={{
                      px: 2.5,
                      pb: 2.5,
                      pt: 0,
                      color: 'text.secondary',
                      lineHeight: 1.7,
                      fontSize: '0.95rem',
                    }}
                  >
                    {faq.answer}
                  </AccordionDetails>
                </Accordion>
              );
            })}
          </Stack>
        </Stack>
      )}

      {/* Policies Section */}
      {policies.length > 0 && (
        <Stack spacing={2.5}>
          <Typography variant="h4" sx={{ fontWeight: 700 }}>
            Rental Policies
          </Typography>

          <Box
            sx={{
              display: 'grid',
              gap: 2,
              gridTemplateColumns: {
                xs: '1fr',
                sm: 'repeat(2, 1fr)',
              },
            }}
          >
            {policies.map((policy, index) => (
              <Stack
                key={index}
                direction="row"
                alignItems="center"
                spacing={1.5}
                sx={{
                  p: 2,
                  borderRadius: 2,
                  border: (theme) =>
                    `1px solid ${alpha(theme.palette.primary.main, 0.12)}`,
                  bgcolor: (theme) => alpha(theme.palette.primary.main, 0.03),
                  transition: 'all 0.2s ease-in-out',
                  '&:hover': {
                    bgcolor: (theme) => alpha(theme.palette.primary.main, 0.06),
                    transform: 'translateY(-2px)',
                  },
                }}
              >
                <Box
                  sx={{
                    width: 26,
                    height: 26,
                    borderRadius: '50%',
                    display: 'flex',
                    flexShrink: 0,
                    alignItems: 'center',
                    justifyContent: 'center',
                    bgcolor: 'primary.main',
                    color: 'common.white',
                    boxShadow: (theme) =>
                      `0 2px 6px ${alpha(theme.palette.primary.main, 0.35)}`,
                  }}
                >
                  <Iconify icon="carbon:checkmark" width={16} />
                </Box>

                <Typography
                  variant="subtitle2"
                  sx={{ fontWeight: 600, color: 'text.primary' }}
                >
                  {policy}
                </Typography>
              </Stack>
            ))}
          </Box>
        </Stack>
      )}
    </Stack>
  );
}

Qa.propTypes = {
  qas: PropTypes.shape({
    attributes: PropTypes.shape({
      questiona: PropTypes.string,
      answera: PropTypes.string,
      questionb: PropTypes.string,
      answerb: PropTypes.string,
      questionc: PropTypes.string,
      answerc: PropTypes.string,
      policiea: PropTypes.string,
      policieb: PropTypes.string,
      policiec: PropTypes.string,
      policied: PropTypes.string,
    }),
  }),
};
