'use client';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';
import { alpha } from '@mui/material/styles';

// ----------------------------------------------------------------------

export function EmptyContent({
  sx,
  imgUrl,
  action,
  filled,
  slotProps,
  description,
  title = 'No data found',
  ...other
}) {
  // The default "No data found" was shown in English on French pages. Titles already translated by
  // the caller are returned unchanged (no matching key).
  const { t } = useTranslation();

  return (
    <Stack
      flexGrow={1}
      alignItems="center"
      justifyContent="center"
      sx={{
        px: 3,
        py: 8,
        width: 1,
        borderRadius: '20px',
        ...(filled && {
          bgcolor: (theme) => alpha(theme.palette.primary.main, 0.03),
          border: '1px dashed',
          borderColor: (theme) => alpha(theme.palette.grey[500], 0.2),
        }),
        ...sx,
      }}
      {...other}
    >
      <Box
        sx={{
          p: 2.5,
          mb: 2,
          borderRadius: '50%',
          bgcolor: (theme) => alpha(theme.palette.grey[500], 0.06),
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Box
          component="img"
          // Decorative: the title says it ("empty content" was read out by screen readers)
          alt=""
          src={imgUrl || `${process.env.NEXT_PUBLIC_STATIC_IMAGE_BASE_URL}/empty/ic-content.svg`}
          sx={{ width: 1, maxWidth: 120, ...slotProps?.img }}
        />
      </Box>

      {title && (
        <Typography
          variant="h6"
          component="span"
          sx={{
            textAlign: 'center',
            fontWeight: 700,
            color: 'text.primary',
            ...slotProps?.title,
          }}
        >
          {t(title)}
        </Typography>
      )}

      {description && (
        <Typography
          variant="body2"
          sx={{
            mt: 0.5,
            maxWidth: 320,
            textAlign: 'center',
            color: 'text.secondary',
            ...slotProps?.description,
          }}
        >
          {typeof description === 'string' ? t(description) : description}
        </Typography>
      )}

      {action && <Box sx={{ mt: 3 }}>{action}</Box>}
    </Stack>
  );
}

EmptyContent.propTypes = {
  sx: PropTypes.object,
  imgUrl: PropTypes.string,
  action: PropTypes.node,
  filled: PropTypes.bool,
  slotProps: PropTypes.shape({
    img: PropTypes.object,
    title: PropTypes.object,
    description: PropTypes.object,
  }),
  description: PropTypes.string,
  title: PropTypes.string,
};
