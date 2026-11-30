'use client';

import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

// Small shared heading for the home page sections: optional eyebrow, title, intro, right action.
export default function SectionHeading({ eyebrow, title, text, action, center = false, light = false, sx }) {
  const align = center ? 'center' : 'flex-start';
  return (
    <Stack
      direction={{ xs: 'column', sm: action ? 'row' : 'column' }}
      alignItems={{ xs: align, sm: action ? 'flex-end' : align }}
      justifyContent="space-between"
      spacing={2}
      sx={{ mb: { xs: 3, md: 5 }, textAlign: center ? 'center' : 'left', ...sx }}
    >
      <Box sx={{ maxWidth: 720 }}>
        {eyebrow && (
          <Typography variant="overline" sx={{ color: light ? 'primary.light' : 'primary.main', letterSpacing: 1.2, display: 'block', mb: 1 }}>
            {eyebrow}
          </Typography>
        )}
        <Typography component="h2" variant="h3" sx={{ fontSize: { xs: 26, md: 34 }, lineHeight: 1.2, color: light ? 'common.white' : 'text.primary' }}>
          {title}
        </Typography>
        {text && (
          <Typography variant="body1" sx={{ mt: 1.5, color: light ? 'grey.400' : 'text.secondary' }}>
            {text}
          </Typography>
        )}
      </Box>
      {action}
    </Stack>
  );
}

SectionHeading.propTypes = {
  eyebrow: PropTypes.string,
  title: PropTypes.string.isRequired,
  text: PropTypes.string,
  action: PropTypes.node,
  center: PropTypes.bool,
  light: PropTypes.bool,
  sx: PropTypes.object,
};
