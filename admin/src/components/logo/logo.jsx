'use client';

import { forwardRef } from 'react';

import Box from '@mui/material/Box';
import NoSsr from '@mui/material/NoSsr';
import { useTheme } from '@mui/material/styles';

import { RouterLink } from 'src/routes/components';

import { logoClasses } from './classes';

// ----------------------------------------------------------------------

export const Logo = forwardRef(
  ({ width = 40, height = 40, disableLink = false, className, href = '/', sx, ...other }, ref) => {
    const theme = useTheme();

    /*
     * OR using local (public folder)
     * const logo = ( <Box alt="logo" component="img" src={`${CONFIG.site.basePath}/logo/logo-single.svg`} width={width} height={height} /> );
     */

    // RENTS "R" mark, from the rents.ma logo (it was the admin kit's own logo)
    const logo = (
      <svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="34 34 64 86" aria-label="RENTS.ma">
        <path
          fill="#1e90ff"
          d="M57.6,75.06H54.73V53.71h11.8a10.28,10.28,0,0,1,7.45,3A10.18,10.18,0,0,1,75.81,59a94.78,94.78,0,0,1,12.91-7.7,24.68,24.68,0,0,0-3.630-4.58,23.42,23.42,0,0,0-17.14-7H40.37V98.49A130.92,130.92,0,0,1,57.6,75.06Z"
        />
        <path
          fill={theme.vars.palette.text.primary}
          d="M77.1,63.63c0,.17,0,.34,0,.52A10.45,10.45,0,0,1,74,71.83a10.07,10.07,0,0,1-7.45,3.23H61a100.65,100.65,0,0,0-20.6,25.76v13.77H54.73V89h8.34l13.690,25.59H92.17L77.49,87q14.69-7.22,14.68-22.4v-.73a24.82,24.82,0,0,0-.83-6.42A84.72,84.72,0,0,0,77.1,63.63Z"
        />
      </svg>
    );

    return (
      <NoSsr
        fallback={
          <Box
            width={width}
            height={height}
            className={logoClasses.root.concat(className ? ` ${className}` : '')}
            sx={{
              flexShrink: 0,
              display: 'inline-flex',
              verticalAlign: 'middle',
              ...sx,
            }}
          />
        }
      >
        <Box
          ref={ref}
          component={RouterLink}
          href={href}
          width={width}
          height={height}
          className={logoClasses.root.concat(className ? ` ${className}` : '')}
          aria-label="logo"
          sx={{
            flexShrink: 0,
            display: 'inline-flex',
            verticalAlign: 'middle',
            ...(disableLink && { pointerEvents: 'none' }),
            ...sx,
          }}
          {...other}
        >
          {logo}
        </Box>
      </NoSsr>
    );
  }
);
