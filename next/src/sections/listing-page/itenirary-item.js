import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Accordion from '@mui/material/Accordion';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary, { accordionSummaryClasses } from '@mui/material/AccordionSummary';

import Markdown from 'src/components/markdown';
import Iconify from 'src/components/iconify';

// ----------------------------------------------------------------------

export default function IteniraryItem({ itenirary, expanded, onExpanded }) {
  return (
    <Accordion
      expanded={expanded}
      onChange={onExpanded}
      disableGutters
      elevation={0}
      sx={{
        borderRadius: '16px !important',
        border: (theme) => `1px solid ${theme.palette.divider}`,
        bgcolor: expanded ? 'action.hover' : 'background.paper',
        transition: 'all 0.2s ease-in-out',
        '&:before': { display: 'none' },
        '&:hover': {
          borderColor: 'text.primary',
        },
      }}
    >
      <AccordionSummary
        expandIcon={
          <Iconify
            icon="carbon:chevron-down"
            width={20}
            sx={{
              transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)',
              transition: 'transform 0.2s ease',
              color: expanded ? 'primary.main' : 'text.secondary',
            }}
          />
        }
        sx={{
          px: 2.5,
          py: 1,
          minHeight: 64,
          [`& .${accordionSummaryClasses.content}`]: {
            display: 'flex',
            alignItems: 'center',
            gap: 2,
            m: 0,
          },
        }}
      >

        <Typography
          variant="subtitle1"
          sx={{
            fontWeight: expanded ? 700 : 600,
            color: expanded ? 'text.primary' : 'text.secondary',
            transition: 'color 0.2s ease',
          }}
        >
          {itenirary.title}
        </Typography>
      </AccordionSummary>

      <AccordionDetails
        sx={{
          px: 2.5,
          pb: 3,
          pt: 0,
          pl: { xs: 2.5, sm: 8.5 }, // Indents description under step title on larger screens
        }}
      >
        <Markdown content={itenirary.description || ''} />
      </AccordionDetails>
    </Accordion>
  );
}

IteniraryItem.propTypes = {
  expanded: PropTypes.bool,
  onExpanded: PropTypes.func,
  itenirary: PropTypes.shape({
    id: PropTypes.string.isRequired,
    stepNumber: PropTypes.string,
    title: PropTypes.string,
    description: PropTypes.string,
  }),
};
