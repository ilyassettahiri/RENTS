'use client';

import PropTypes from 'prop-types';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import MenuList from '@mui/material/MenuList';
import MenuItem from '@mui/material/MenuItem';
import Typography from '@mui/material/Typography';
import { alpha } from '@mui/material/styles';

import Iconify from 'src/components/iconify';
import { usePopover, CustomPopover } from 'src/components/custom-popover';
import { useTranslate } from 'src/locales/use-locales';

// ----------------------------------------------------------------------

export function ProductSort({ sort, onSort, sortOptions }) {
  const { t } = useTranslate();

  const popover = usePopover();

  const currentOption = sortOptions.find((option) => option.value === sort);

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
      <Typography
        variant="caption"
        sx={{
          color: 'text.secondary',
          fontWeight: 600,
          textTransform: 'uppercase',
          letterSpacing: 0.5,
          display: { xs: 'none', sm: 'inline-block' },
        }}
      >
        {t('Sort by:')}
      </Typography>

      <Button
        disableRipple
        color="inherit"
        onClick={popover.onOpen}
        endIcon={
          <Iconify
            icon={popover.open ? 'solar:alt-arrow-up-bold-duotone' : 'solar:alt-arrow-down-bold-duotone'}
            width={16}
            sx={{ transition: 'transform 0.2s' }}
          />
        }
        sx={{
          py: 0.8,
          px: { xs: 1, sm: 1.5 },
          minWidth: 0,
          whiteSpace: 'nowrap', // "Plus récents" wrapped onto two lines on phones
          borderRadius: '10px',
          bgcolor: (theme) => alpha(theme.palette.grey[500], 0.08),
          border: '1px solid',
          borderColor: (theme) => alpha(theme.palette.grey[500], 0.16),
          fontSize: '0.875rem',
          fontWeight: 600,
          transition: 'all 0.2s ease-in-out',
          '&:hover': {
            bgcolor: (theme) => alpha(theme.palette.grey[500], 0.12),
            borderColor: (theme) => alpha(theme.palette.grey[500], 0.28),
          },
        }}
      >
        <Box
          component="span"
          sx={{ color: 'text.primary', overflow: 'hidden', textOverflow: 'ellipsis' }}
        >
          {currentOption?.label ? t(currentOption.label) : t('Select')}
        </Box>
      </Button>

      <CustomPopover
        open={popover.open}
        anchorEl={popover.anchorEl}
        onClose={popover.onClose}
        slotProps={{
          paper: {
            sx: {
              p: 0.75,
              width: 160,
              borderRadius: '12px',
              boxShadow: (theme) =>
                `0 10px 30px -5px ${alpha(theme.palette.common.black, 0.12)}`,
            },
          },
        }}
      >
        <MenuList>
          {sortOptions.map((option) => {
            const isSelected = option.value === sort;
            return (
              <MenuItem
                key={option.value}
                selected={isSelected}
                onClick={() => {
                  popover.onClose();
                  onSort(option.value);
                }}
                sx={{
                  borderRadius: '8px',
                  typography: 'body2',
                  fontWeight: isSelected ? 600 : 400,
                  py: 1,
                  px: 1.5,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  mb: 0.5,
                  '&:last-of-type': { mb: 0 },
                }}
              >
                {t(option.label)}
                {isSelected && (
                  <Iconify icon="solar:check-read-bold" width={16} sx={{ color: 'primary.main' }} />
                )}
              </MenuItem>
            );
          })}
        </MenuList>
      </CustomPopover>
    </Box>
  );
}

ProductSort.propTypes = {
  sort: PropTypes.string.isRequired,
  onSort: PropTypes.func.isRequired,
  sortOptions: PropTypes.arrayOf(
    PropTypes.shape({
      value: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
    })
  ).isRequired,
};
