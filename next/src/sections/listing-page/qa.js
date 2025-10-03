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

  const { attributes } = qas;

  // Build Q&A pairs
  const qaPairs = [
    { id: 'a', question: attributes.questiona, answer: attributes.answera },
    { id: 'b', question: attributes.questionb, answer: attributes.answerb },
    { id: 'c', question: attributes.questionc, answer: attributes.answerc },
  ].filter((qa) => qa.question || qa.answer); // skip empty ones

  // Build policies list
  const policies = [
    attributes.policiea,
    attributes.policieb,
    attributes.policiec,
    attributes.policied,
  ].filter(Boolean);

  return (
    <Stack >




      {policies.length > 0 && (


          <Stack spacing={2} sx={{ py: 5 }}>
            <Typography variant="h4">Q&A</Typography>
            {qaPairs.map((faq) => (
              <Accordion
                key={faq.id}
                expanded={expanded === faq.id}
                onChange={handleChangeExpanded(faq.id)}

                 sx={{
                  borderRadius: 2,
                  overflow: 'hidden', // ensures content respects the radius
                }}
              >
                <AccordionSummary
                  sx={{

                    minHeight: 65,
                    [`& .${accordionSummaryClasses.content}`]: {
                      p: 0,
                      m: 0,
                    },
                    [`&.${accordionSummaryClasses.expanded}`]: {
                      bgcolor: 'action.selected',
                    },
                  }}
                >
                  <Typography variant="subtitle1" sx={{ flexGrow: 1 }}>
                    {faq.question}
                  </Typography>

                  <Iconify
                    icon={expanded === faq.id ? 'carbon:subtract' : 'carbon:add'}
                  />
                </AccordionSummary>

                <AccordionDetails sx={{ color: 'text.secondary' }}>
                  {faq.answer}
                </AccordionDetails>
              </Accordion>
            ))}
          </Stack>
      )}

      {/* Policies Section */}
      {policies.length > 0 && (
        <Stack spacing={3} sx={{ py: 5 }}>
          <Typography variant="h4">Policies</Typography>

          <Stack spacing={1}>
            {policies.map((policy, index) => (
              <Stack key={index} direction="row" alignItems="center">
                <Box
                  sx={{
                    mr: 1.5,
                    width: 20,
                    height: 20,
                    display: 'flex',
                    borderRadius: '50%',
                    alignItems: 'center',
                    justifyContent: 'center',
                    bgcolor: (theme) => alpha(theme?.palette?.primary?.main, 0.08),
                  }}
                >
                  <Iconify
                    icon="carbon:checkmark"
                    sx={{ width: 16, height: 16, color: 'primary.main' }}
                  />
                </Box>
                <Typography variant="body2">{policy}</Typography>
              </Stack>
            ))}
          </Stack>
        </Stack>
      )}



    </Stack>
  );
}

Qa.propTypes = {
  qas: PropTypes.shape({
    attributes: PropTypes.object.isRequired,
  }),
};
