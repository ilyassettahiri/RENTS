import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { alpha, useTheme } from '@mui/material/styles';
import InputAdornment from '@mui/material/InputAdornment';

import { bgGradient } from 'src/theme/css';

import Iconify from 'src/components/iconify';

// ----------------------------------------------------------------------

export default function SupportHero() {
  const theme = useTheme();

  return (
    <Stack
      sx={{
        ...bgGradient({
          color: alpha(theme.palette.grey[900], 0.8),
          imgUrl: `${process.env.NEXT_PUBLIC_STATIC_IMAGE_BASE_URL}/illustrations/illustration_courses_hero.svg`,
        }),
        py: 15,
        px: 2.5,
        alignItems: 'center',
      }}
    >
      <Typography variant="homeH1" sx={{ textAlign: 'center', color: 'common.white', my: 5 }}>


            Frequently Asked Questions


      </Typography>

      <TextField
        fullWidth
        hiddenLabel
        placeholder="Search..."
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <Iconify icon="carbon:search" width={24} sx={{ color: 'common.white' }} />
            </InputAdornment>
          ),
          sx: {
            color: 'common.white',
            backgroundColor: alpha(theme.palette.common.white, 0.50), // semi-transparent white bg
            borderRadius: 2,
            px: 1.5,
            py: 0.5,
            '& input::placeholder': {
              color: alpha(theme.palette.common.white, 0.7),
            },
            '& .MuiOutlinedInput-notchedOutline': {
              borderColor: alpha(theme.palette.common.white, 0.4),
            },
            '&:hover .MuiOutlinedInput-notchedOutline': {
              borderColor: theme.palette.primary.main,
            },
            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
              borderColor: theme.palette.primary.main,
              boxShadow: `0 0 8px ${alpha(theme.palette.primary.main, 0.4)}`,
            },
          },
        }}
        variant="outlined"
        sx={{ maxWidth: 600 }}
      />

    </Stack>
  );
}
