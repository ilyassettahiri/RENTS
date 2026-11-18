/* eslint-disable react/prop-types */



import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Icon from '@mui/material/Icon';
import { useTranslation } from 'react-i18next';


import { varAlpha } from 'theme/styles';

// ----------------------------------------------------------------------

export function EmptyContent({
  sx,
  imgUrl,
  action,
  filled,
  slotProps,
  description,
  title = 'No data',
  icon = 'inbox',
  ...other
}) {
  const { t } = useTranslation();

  return (
    <Stack
      flexGrow={1}
      alignItems="center"
      justifyContent="center"
      sx={{
        px: 3,
        height: 1,
        ...(filled && {
          borderRadius: 2,
          bgcolor: (theme) => varAlpha(theme.vars.palette.grey['500Channel'], 0.04),
          border: (theme) => `dashed 1px ${varAlpha(theme.vars.palette.grey['500Channel'], 0.08)}`,
        }),
        ...sx,
      }}
      {...other}
    >
      {/* An icon instead of a downloaded picture (ic-file.svg), which showed as a broken image
          when the file was not there; titles are translated here */}
      {imgUrl ? (
        <Box component="img" alt="" src={imgUrl} sx={{ width: 1, maxWidth: 60, ...slotProps?.img }} />
      ) : (
        <Box
          sx={{
            width: 56,
            height: 56,
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            bgcolor: '#f0f9ff',
            color: '#0ea5e9',
          }}
        >
          <Icon sx={{ fontSize: '28px !important' }}>{icon}</Icon>
        </Box>
      )}

      {title && (
        <Typography
          variant="h6"
          component="span"
          sx={{
            mt: 1,
            textAlign: 'center',
            ...slotProps?.title,
            color: 'text.disabled',
          }}
        >
          {typeof title === 'string' ? t(title) : title}
        </Typography>
      )}

      {description && (
        <Typography
          variant="caption"
          sx={{
            mt: 0.5,
            maxWidth: 360,
            textAlign: 'center',
            color: 'text.secondary',
            ...slotProps?.description,
          }}
        >
          {typeof description === 'string' ? t(description) : description}
        </Typography>
      )}

      {action && <Box sx={{ mt: 2, pointerEvents: 'auto' }}>{action}</Box>}
    </Stack>
  );
}
