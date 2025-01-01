'use client';

import PropTypes from 'prop-types';
import { forwardRef } from 'react';

import Box from '@mui/material/Box';
import { getRatio } from './utils';

// ----------------------------------------------------------------------

const Image = forwardRef(
  (
    { ratio, overlay, alt, src, sx, ...other },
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
            paddingTop: getRatio(ratio), // Maintain aspect ratio
          }),
          ...sx,
        }}
        {...other}
      >
        <Box
          component="img"
          alt={alt}
          src={src}
          loading="lazy"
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
      </Box>

  )
);

Image.propTypes = {
  alt: PropTypes.string,
  overlay: PropTypes.string,
  ratio: PropTypes.oneOf(['4/3', '3/4', '6/4', '4/6', '16/9', '9/16', '21/9', '9/21', '1/1']),
  src: PropTypes.string.isRequired,
  sx: PropTypes.object,
};

export default Image;
