import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import PropTypes from 'prop-types';
import Iconify from 'src/components/iconify';
import { useTranslate } from 'src/locales/use-locales';

// ----------------------------------------------------------------------

export const chipProps = {
  size: 'small',
  variant: 'soft',
};

export function FiltersResult({ totalResults, onReset, sx, children }) {
  const { t } = useTranslate();
  return (
    <Box sx={sx}>


      <Box sx={{ mb: 1.5,  }} flexGrow={1} gap={1} display="flex" flexWrap="wrap" alignItems="center">
        {children}

        <Button
          color="error"
          onClick={onReset}
          startIcon={<Iconify icon="solar:trash-bin-trash-bold" />}
        >
          {t('Clear')}
        </Button>
      </Box>
    </Box>
  );
}

FiltersResult.propTypes = {
  totalResults: PropTypes.number.isRequired,
  onReset: PropTypes.func.isRequired,
  sx: PropTypes.object,
  children: PropTypes.node.isRequired,
};
