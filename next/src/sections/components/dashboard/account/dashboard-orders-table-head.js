import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import TableRow from '@mui/material/TableRow';
import TableHead from '@mui/material/TableHead';
import TableCell from '@mui/material/TableCell';
import TableSortLabel from '@mui/material/TableSortLabel';

import { useTranslate } from 'src/locales/use-locales';

import { visuallyHidden } from './utils';

// ----------------------------------------------------------------------

export default function EcommerceAccountOrdersTableHead({
  order,
  onSort,
  orderBy,
  headCells,
}) {
  const { t } = useTranslate();

  return (
    <TableHead>
      <TableRow>
        {headCells.map((headCell) => (
          <TableCell
            key={headCell.id}
            align={headCell.align ? 'right' : 'left'}
            padding={headCell.disablePadding ? 'normal' : 'normal'}
            sortDirection={orderBy === headCell.id ? order : false}
            sx={{ width: headCell.width, minWidth: headCell.minWidth }}
          >
            <TableSortLabel
              active={orderBy === headCell.id}
              direction={orderBy === headCell.id ? order : 'asc'}
              onClick={() => onSort(headCell.id)}
            >
              {headCell.label}
              {orderBy === headCell.id ? (
                <Box component="span" sx={visuallyHidden}>
                  {order === 'desc' ? t('sorted descending') : t('sorted ascending')}
                </Box>
              ) : null}
            </TableSortLabel>
          </TableCell>
        ))}
      </TableRow>
    </TableHead>
  );
}

EcommerceAccountOrdersTableHead.propTypes = {
  headCells: PropTypes.array,
  onSort: PropTypes.func,
  order: PropTypes.string,
  orderBy: PropTypes.string,
};
