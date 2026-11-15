'use client';


import PropTypes from 'prop-types';
import { forwardRef } from 'react';
// icons
import { Icon, addCollection } from '@iconify/react';

import Box from '@mui/material/Box';

import iconsBundle from './icons-bundle.json';

// The ~20 icons used on public pages (cards, filters, store, listing page) ship with the site,
// so they show immediately instead of waiting for api.iconify.design on a first visit.
// Other icons (dashboard, chat...) still load from the Iconify API as before.
// To add one: fetch https://api.iconify.design/<prefix>.json?icons=<name> into icons-bundle.json.
iconsBundle.forEach((collection) => addCollection(collection));

// ----------------------------------------------------------------------

const Iconify = forwardRef(({ icon, width = 20, sx, ...other }, ref) => (
  <Box
    ref={ref}
    component={Icon}
    className="component-iconify"
    icon={icon}
    sx={{ width, height: width, ...sx }}
    {...other}
  />
));

Iconify.propTypes = {
  icon: PropTypes.oneOfType([PropTypes.string, PropTypes.element]),
  sx: PropTypes.object,
  width: PropTypes.number,
};

export default Iconify;
