import PropTypes from 'prop-types';
import { useState, useCallback } from 'react';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

import IteniraryItem from 'src/sections/listing-page/itenirary-item';

// ----------------------------------------------------------------------

export default function Itenirary({ iteniraries, titleb }) {
  // Safely extract from direct object or nested attributes object
  const dataObj = iteniraries?.attributes || iteniraries || {};

  // Dynamically map detaila -> answerdetaila
  const items = Object.keys(dataObj)
    .filter((key) => key.startsWith('detail')) // filter detaila, detailb...
    .sort() // Ensure chronological order detaila, detailb, detailc...
    .map((key, index) => {
      const title = dataObj[key];
      const description = dataObj[`answer${key}`]; // answerdetaila

      return {
        id: key,
        stepNumber: String(index + 1).padStart(2, '0'),
        title,
        description,
      };
    })
    .filter((item) => item.title || item.description);

  // Default first item to expanded
  const [expanded, setExpanded] = useState(items[0]?.id || false);

  const handleAccordionChange = useCallback(
    (panel) => (event, isExpanded) => {
      setExpanded(isExpanded ? panel : false);
    },
    []
  );

  if (!items.length) return null;

  return (
    <Box sx={{ my: 5 }}>
      {titleb && (
        <Typography variant="h4" component="h2" sx={{ mb: 3, fontWeight: 700 }}>
          {titleb}
        </Typography>
      )}

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {items.map((itenirary) => (
          <IteniraryItem
            key={itenirary.id}
            itenirary={itenirary}
            expanded={expanded === itenirary.id}
            onExpanded={handleAccordionChange(itenirary.id)}
          />
        ))}
      </Box>
    </Box>
  );
}

Itenirary.propTypes = {
  iteniraries: PropTypes.object,
  titleb: PropTypes.string,
};
