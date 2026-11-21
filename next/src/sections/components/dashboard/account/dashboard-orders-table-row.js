'use client';




import PropTypes from 'prop-types';
import { useState, useCallback, useMemo } from 'react';
import { paths as getPaths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';
import { useTranslate } from 'src/locales/use-locales';
import { formatMad } from 'src/utils/price-display';

import Divider from '@mui/material/Divider';
import Popover from '@mui/material/Popover';
import MenuItem from '@mui/material/MenuItem';
import TableRow from '@mui/material/TableRow';
import Checkbox from '@mui/material/Checkbox';
import TableCell from '@mui/material/TableCell';
import IconButton from '@mui/material/IconButton';
import Chip from '@mui/material/Chip';
import  { inputBaseClasses } from '@mui/material/InputBase';

//  utils
import { fDate } from 'src/utils/format-time';

import Iconify from 'src/components/iconify';

// Status chip colours for the real booking statuses
const STATUS_COLOR = {
  pending: 'warning',
  upcoming: 'info',
  starting_today: 'info',
  active: 'success',
  ending_today: 'warning',
  overdue: 'error',
  completed: 'default',
  paid: 'default',
  canceled: 'error',
  cancelled: 'error',
  rejected: 'error',
};

// ----------------------------------------------------------------------

export default function EcommerceAccountOrdersTableRow({ row, onSelectRow, selected }) {
  const [open, setOpen] = useState(null);

  const router = useRouter();


  const { t, currentLang } = useTranslate();

  const paths = getPaths(currentLang.value);

  const handleOpen = useCallback((event) => {
    setOpen(event.currentTarget);
  }, []);

  const handleClose = useCallback(() => {
    setOpen(null);
  }, []);

  const inputStyles = {
    pl: 1,
    [`&.${inputBaseClasses.focused}`]: {
      bgcolor: 'action.selected',
    },
  };


  const handleRowClick = () => {

    router.push(`${paths.eCommerce.reservation}/${row.id}`);

  };

  return (
    <>
      <TableRow hover selected={selected}


        sx={{
          cursor: 'pointer',
          '&:hover': {
            backgroundColor: 'rgba(0, 0, 0, 0.08)', // Add custom hover color here
          },
        }}


      >
        <TableCell padding="checkbox">
          <Checkbox color="primary" checked={selected} onClick={onSelectRow} />
        </TableCell>

        <TableCell>{row.id}</TableCell>
        <TableCell onClick={handleRowClick}>{row.title}</TableCell>
        {/* The header has a Total and a Status column; the row had no status cell and showed
            row.price (undefined), so every column after the title was shifted */}
        <TableCell onClick={handleRowClick}>{formatMad(row.total || 0, currentLang.value, row.currency || 'MAD')}</TableCell>
        <TableCell onClick={handleRowClick}>
          <Chip
            size="small"
            variant="soft"
            color={STATUS_COLOR[(row.status || '').toLowerCase()] || 'default'}
            label={t((row.status || 'pending').replace(/_/g, ' '))}
            sx={{ textTransform: 'capitalize' }}
          />
        </TableCell>
        <TableCell onClick={handleRowClick}>{fDate(row.reservationstart, undefined, currentLang.value)}</TableCell>
        <TableCell onClick={handleRowClick}>{fDate(row.reservationsend, undefined, currentLang.value)}</TableCell> {/* Display reservationsend as date */}
        <TableCell onClick={handleRowClick}>{fDate(row.created_at, undefined, currentLang.value)}</TableCell>

        <TableCell align="right" padding="none">
          <IconButton onClick={handleOpen} aria-label="Open overflow-menu-vertical">
            <Iconify icon="carbon:overflow-menu-vertical" />
          </IconButton>
        </TableCell>
      </TableRow>

      <Popover
        open={Boolean(open)}
        anchorEl={open}
        onClose={handleClose}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{
          paper: {
            sx: { width: 160 },
          },
        }}
      >
        <MenuItem onClick={handleClose}>
          <Iconify icon="carbon:view" sx={{ mr: 1 }} /> View
        </MenuItem>

        <MenuItem onClick={handleClose}>
          <Iconify icon="carbon:edit" sx={{ mr: 1 }} /> Edit
        </MenuItem>

        <Divider sx={{  mt: 0.5 }} />

        <MenuItem onClick={handleClose} sx={{ color: 'error.main' }}>
          <Iconify icon="carbon:trash-can" sx={{ mr: 1 }} /> Delete
        </MenuItem>
      </Popover>
    </>
  );
}

EcommerceAccountOrdersTableRow.propTypes = {
  onSelectRow: PropTypes.func,
  row: PropTypes.object,
  selected: PropTypes.bool,
};
