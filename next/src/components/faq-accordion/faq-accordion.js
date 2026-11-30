import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

// FAQ as accordion cards (category, city, activities and tours pages). Plain <details>/<summary>:
// no JavaScript, and every answer is in the server HTML that Google reads (FAQPage schema).
export default function FaqAccordion({ items }) {
  if (!items?.length) return null;
  return (
    <Box sx={{ display: 'grid', gap: 1.5 }}>
      {items.map((item) => (
        <Box
          key={item.q}
          component="details"
          sx={{
            borderRadius: 2,
            // plain values only: this renders on the server (no style functions allowed)
            border: '1px solid',
            borderColor: 'divider',
            bgcolor: 'background.paper',
            transition: 'border-color .2s ease, box-shadow .2s ease',
            '&[open]': { borderColor: 'primary.main', boxShadow: '0 8px 24px -12px rgba(16,24,40,.2)' },
            '& > summary': {
              listStyle: 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 2,
              px: { xs: 2, md: 2.5 },
              py: 2,
              fontWeight: 600,
              fontSize: { xs: 15, md: 16 },
            },
            '& > summary::-webkit-details-marker': { display: 'none' },
            // "+" that turns into "−" when the answer is open
            '& > summary::after': {
              content: '"+"',
              flexShrink: 0,
              width: 28,
              height: 28,
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 20,
              lineHeight: 1,
              color: 'primary.main',
              bgcolor: 'rgba(30,144,255,0.1)',
            },
            '&[open] > summary::after': { content: '"−"' },
            '& > summary:focus-visible': { outline: '2px solid', outlineColor: 'primary.main', outlineOffset: 2, borderRadius: 2 },
          }}
        >
          <summary>{item.q}</summary>
          <Typography variant="body2" sx={{ color: 'text.secondary', px: { xs: 2, md: 2.5 }, pb: 2, mt: -0.5 }}>
            {item.a}
          </Typography>
        </Box>
      ))}
    </Box>
  );
}

FaqAccordion.propTypes = {
  items: PropTypes.arrayOf(PropTypes.shape({ q: PropTypes.string, a: PropTypes.string })),
};
