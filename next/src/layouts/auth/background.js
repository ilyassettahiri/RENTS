import PropTypes from 'prop-types';

import Stack from '@mui/material/Stack';

import Header from 'src/layouts/main/header';

// ----------------------------------------------------------------------

export default function AuthBackgroundLayout({ children }) {
  return (
    <>
      <Header />

      <Stack
        alignItems="center"
        justifyContent="center"
        sx={{
          bgcolor: 'background.default',
          px: 2,
          py: 12,
          minHeight: '100vh',
        }}
      >
        {children}
      </Stack>
    </>
  );
}

AuthBackgroundLayout.propTypes = {
  children: PropTypes.node,
};
