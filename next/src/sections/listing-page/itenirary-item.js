import PropTypes from 'prop-types';

import Typography from '@mui/material/Typography';
import AccordionDetails from '@mui/material/AccordionDetails';
import Accordion, { accordionClasses } from '@mui/material/Accordion';
import AccordionSummary, { accordionSummaryClasses } from '@mui/material/AccordionSummary';

import Iconify from 'src/components/iconify';

// ----------------------------------------------------------------------

export default function IteniraryItem({
  itenirary,
  expanded,
  selected,
  onSelected,
  onExpanded,
}) {
  const playIcon = selected ? 'carbon:pause-outline' : 'carbon:play';

  return (
    <Accordion
      expanded={expanded}
      onChange={onExpanded}
      disabled={!itenirary.unLocked}
      sx={{
        [`&.${accordionClasses.expanded}`]: {
          borderRadius: 0,
        },
      }}
    >
      <AccordionSummary
        sx={{
          px: 1,
          minHeight: 64,
          [`& .${accordionSummaryClasses.content}`]: {
            p: 0,
            m: 0,
          },
          [`&.${accordionSummaryClasses.expanded}`]: {
            bgcolor: 'action.selected',
          },
        }}
      >
        <Iconify
          width={24}
          icon={!itenirary.unLocked ? 'carbon:locked' : playIcon}
          onClick={onSelected}
        />

        <Typography
          variant="subtitle1"
          sx={{
            pl: 2,
            flexGrow: 1,
          }}
        >
          {itenirary.title}
        </Typography>

        <Iconify
          icon={expanded ? 'carbon:chevron-down' : 'carbon:chevron-right'}
          sx={{ ml: 2 }}
        />
      </AccordionSummary>

      <AccordionDetails
        sx={{
          p: 2,
          typography: 'body',
          color: 'text.secondary',
        }}
      >
        {itenirary.description}
      </AccordionDetails>
    </Accordion>
  );
}

IteniraryItem.propTypes = {
  expanded: PropTypes.bool,
  selected: PropTypes.bool,
  onExpanded: PropTypes.func,
  onSelected: PropTypes.func,
  itenirary: PropTypes.shape({
    id: PropTypes.string.isRequired,
    title: PropTypes.string,
    description: PropTypes.string,
    unLocked: PropTypes.bool,
  }),
};
