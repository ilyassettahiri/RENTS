import PropTypes from 'prop-types';
import { useState, useCallback } from 'react';

import Typography from '@mui/material/Typography';

import IteniraryItem from 'src/sections/listing-page/itenirary-item';

// ----------------------------------------------------------------------

export default function Itenirary({ iteniraries, titleb }) {
  const attributes = iteniraries?.attributes || {};

  // ✅ automatically build highlight items
  const items = Object.keys(attributes)
    .filter((key) => key.startsWith('detail')) // only fields like detaila, detailb...
    .map((key) => {
      const id = key; // e.g. "detaila"
      const title = attributes[key];
      const answerKey = `answer${key}`; // e.g. detaila -> answerdetaila
      const description = attributes[answerKey];

      return {
        id,
        title,
        description,
        unLocked: true,
      };
    })
    .filter((item) => item.title || item.description); // remove empty ones

  const [expanded, setExpanded] = useState(false);
  const [selecteditenirary, setSelecteditenirary] = useState(null);

  const handleSelecteditenirary = useCallback((itenirary) => {
    if (itenirary.unLocked) {
      setSelecteditenirary(itenirary);
    }
  }, []);

  const handleExpandeditenirary = useCallback(
    (panel) => (event, isExpanded) => {
      setExpanded(isExpanded ? panel : false);
    },
    []
  );

  return (
    <>
      {items.length > 0 && (
        <div>
          {titleb && (
            <Typography variant="h4" sx={{ mb: 3 }}>
              {titleb}
            </Typography>
          )}

          {items.map((itenirary) => (
            <IteniraryItem
              key={itenirary.id}
              itenirary={itenirary}
              expanded={expanded === itenirary.id}
              onExpanded={handleExpandeditenirary(itenirary.id)}
              selected={selecteditenirary?.id === itenirary.id}
              onSelected={() => handleSelecteditenirary(itenirary)}
            />
          ))}
        </div>
      )}
    </>
  );
}

Itenirary.propTypes = {
  iteniraries: PropTypes.shape({
    attributes: PropTypes.object, // attributes with detail/answerdetail fields
  }),
  titleb: PropTypes.string, // section title
};
