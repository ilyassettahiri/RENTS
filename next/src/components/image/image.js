'use client';

import PropTypes from 'prop-types';
import { forwardRef } from 'react';
import Box from '@mui/material/Box';
import { getRatio } from './utils';

// ----------------------------------------------------------------------

const Image = forwardRef(
  (
    { ratio, overlay, alt, src, sx, priority = false, ...other },
    ref
  ) => (
    <Box
      ref={ref}
      component="span"
      className="component-image"
      sx={{
        overflow: 'hidden',
        position: 'relative',
        display: 'inline-block',
        ...(ratio && {
          width: 1,
          paddingTop: {
            xs: getRatio(ratio.xs),
            md: getRatio(ratio.md),
          },
        }),
        ...sx,
      }}
      {...other}
    >
      <Box
        component="img"
        alt={alt}
        src={src}
        // Set loading attribute conditionally
        loading={priority ? 'eager' : 'lazy'}
        sx={{
          position: ratio ? 'absolute' : 'static',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          verticalAlign: 'bottom',
        }}
      />


      {overlay && (
        <Box
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            background: overlay, // expects a CSS color/gradient
            pointerEvents: 'none', // ensures overlay doesn't block interactions
            zIndex: 1,
          }}
        />
      )}


    </Box>
  )
);

Image.propTypes = {
  alt: PropTypes.string,
  overlay: PropTypes.string,
  ratio: PropTypes.shape({
    xs: PropTypes.string.isRequired,
    md: PropTypes.string.isRequired,
  }).isRequired,
  src: PropTypes.string.isRequired,
  sx: PropTypes.object,
  // Define priority as an optional boolean prop
  priority: PropTypes.bool,
};

export default Image;
