'use client';




import PropTypes from 'prop-types';
import { paths as getPaths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';
import { useTranslate } from 'src/locales/use-locales';
import { formatMad } from 'src/utils/price-display';

import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import IconButton from '@mui/material/IconButton';
import Chip from '@mui/material/Chip';

//  utils
import { fDate } from 'src/utils/format-time';

import Iconify from 'src/components/iconify';

// Status chip colours for the real booking statuses
export const STATUS_COLOR = {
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

// "upcoming" -> "Upcoming": the translations are keyed with a capital
export const statusKey = (status) =>
  (status || 'pending').replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase());

// ----------------------------------------------------------------------

export default function EcommerceAccountOrdersTableRow({ row }) {
  const router = useRouter();


  const { t, currentLang } = useTranslate();

  const paths = getPaths(currentLang.value);

  const handleRowClick = () => {

    router.push(`${paths.eCommerce.reservation}/${row.id}`);

  };

  return (
      <TableRow hover


        sx={{
          cursor: 'pointer',
          '&:hover': {
            backgroundColor: 'rgba(0, 0, 0, 0.08)', // Add custom hover color here
          },
        }}


      >
        <TableCell onClick={handleRowClick}>{row.id}</TableCell>
        <TableCell onClick={handleRowClick}>{row.title}</TableCell>
        {/* The header has a Total and a Status column; the row had no status cell and showed
            row.price (undefined), so every column after the title was shifted */}
        <TableCell onClick={handleRowClick}>{formatMad(row.total || 0, currentLang.value, row.currency || 'MAD')}</TableCell>
        <TableCell onClick={handleRowClick}>
          <Chip
            size="small"
            variant="soft"
            color={STATUS_COLOR[(row.status || '').toLowerCase()] || 'default'}
            label={t(statusKey(row.status))}
          />
        </TableCell>
        <TableCell onClick={handleRowClick}>{fDate(row.reservationstart, undefined, currentLang.value)}</TableCell>
        <TableCell onClick={handleRowClick}>{fDate(row.reservationsend, undefined, currentLang.value)}</TableCell> {/* Display reservationsend as date */}
        <TableCell onClick={handleRowClick}>{fDate(row.created_at, undefined, currentLang.value)}</TableCell>

        <TableCell align="right" padding="none">
          {/* Was a "⋮" menu with View / Edit / Delete (in English) that did nothing */}
          <IconButton onClick={handleRowClick} aria-label={t('Open booking')}>
            <Iconify icon="eva:arrow-ios-forward-fill" />
          </IconButton>
        </TableCell>
      </TableRow>
  );
}

EcommerceAccountOrdersTableRow.propTypes = {
  row: PropTypes.object,
};
