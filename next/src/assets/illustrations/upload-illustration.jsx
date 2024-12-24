import { memo } from 'react';
import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import { useTheme } from '@mui/material/styles';

import { BackgroundShape } from './background-shape';

// ----------------------------------------------------------------------

function UploadIllustration({ hideBackground, sx, ...other }) {
  const theme = useTheme();



  return (

    <>
    </>
  );
}


UploadIllustration.propTypes = {
  sx: PropTypes.object,
  other: PropTypes.object,
  hideBackground: PropTypes.bool,
};

export default memo(UploadIllustration);
