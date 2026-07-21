'use client';

import { useState, useCallback, useMemo } from 'react';
import CrudService from "src/services/cruds-service";
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';

import Box from '@mui/material/Box';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import Switch from '@mui/material/Switch';
import TableRow from '@mui/material/TableRow';
import TableBody from '@mui/material/TableBody';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import InputAdornment from '@mui/material/InputAdornment';
import TableContainer from '@mui/material/TableContainer';
import CircularProgress from '@mui/material/CircularProgress';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import TablePagination from '@mui/material/TablePagination';
import FormControlLabel from '@mui/material/FormControlLabel';
import TableCell, { tableCellClasses } from '@mui/material/TableCell';

import Iconify from 'src/components/iconify';
import Scrollbar from 'src/components/scrollbar';
import { stableSort, getComparator } from '../components/dashboard/account/utils';
import EcommerceAccountOrdersTableRow from '../components/dashboard/account/dashboard-orders-table-row';
import EcommerceAccountOrdersTableHead from '../components/dashboard/account/dashboard-orders-table-head';
import EcommerceAccountOrdersTableToolbar from '../components/dashboard/account/dashboard-orders-table-toolbar';

// ⚡ Updated Tabs matching your new reservation statuses
const TABS = ['All', 'Active', 'Completed', 'Paid', 'Archived', 'Cancelled'];

// ⚡ Updated Table Headers to display Listing Title, Total Paid, Start/End Dates & Status
export const TABLE_HEAD = [
  { id: 'id', label: 'ID' },
  { id: 'title', label: 'Listing Title' },
  { id: 'total_paid', label: 'Total Paid' },
  { id: 'status', label: 'Status' },
  { id: 'reservationstart', label: 'Start Date' },
  { id: 'reservationsend', label: 'End Date' },
  { id: 'created_at', label: 'Booked On' },
  { id: '' },
];

export default function DashboardReservationsPage() {
  const { t } = useTranslation();

  const [tab, setTab] = useState('All');
  const [order, setOrder] = useState('desc');
  const [orderBy, setOrderBy] = useState('created_at');
  const [selected, setSelected] = useState([]);
  const [page, setPage] = useState(0);
  const [dense, setDense] = useState(false);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchQuery, setSearchQuery] = useState('');
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);

  // Fetch customer reservations via React Query
  const { data: rawOrdersData, isLoading } = useQuery({
    queryKey: ['customer-reservations'],
    queryFn: () => CrudService.getCustomerReservations(),
  });

  // ⚡ Extract listing title, total_paid, start/end dates, and updated status values
  const rawReservations = useMemo(() => {
    if (!rawOrdersData?.data) return [];

    return rawOrdersData.data.map((item) => {
      const attrs = item.attributes || {};
      const listing = attrs.listing || {};

      return {
        id: item.id || attrs.id,
        checkout_id: attrs.checkout_id,
        title: listing.title || attrs.title || 'Rental Listing',
        total: attrs.total || 0,
        total_paid: attrs.total_paid ?? attrs.total ?? 0,
        currency: listing.currency || 'MAD',
        status: attrs.status || 'pending',
        picture: listing.picture || '',
        category: listing.category || '',
        url: listing.url || '',
        seller: listing.seller || null,
        reservationstart: attrs.reservationstart,
        reservationsend: attrs.reservationsend,
        created_at: attrs.created_at,
      };
    });
  }, [rawOrdersData]);

  // Filter reservations by Tab (Active/Completed/Paid/Archived/Cancelled), Search, and Date Range
  const filteredReservations = useMemo(() => {
    return rawReservations.filter((item) => {
      // 1. Status Tab filter
      if (tab !== 'All') {
        const itemStatus = (item.status || '').toLowerCase();
        const targetTab = tab.toLowerCase();

        if (itemStatus !== targetTab) {
          return false;
        }
      }

      // 2. Search Text filter (Listing Title or Reservation ID)
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesTitle = item.title.toLowerCase().includes(query);
        const matchesId = String(item.id).toLowerCase().includes(query);
        if (!matchesTitle && !matchesId) return false;
      }

      // 3. Start Date filter
      if (startDate && new Date(item.reservationstart) < startDate) {
        return false;
      }

      // 4. End Date filter
      if (endDate && new Date(item.reservationsend) > endDate) {
        return false;
      }

      return true;
    });
  }, [rawReservations, tab, searchQuery, startDate, endDate]);

  const handleChangeTab = useCallback((event, newValue) => {
    setTab(newValue);
    setPage(0);
  }, []);

  const handleSort = useCallback(
    (id) => {
      const isAsc = orderBy === id && order === 'asc';
      if (id !== '') {
        setOrder(isAsc ? 'desc' : 'asc');
        setOrderBy(id);
      }
    },
    [order, orderBy]
  );

  const handleSelectAllRows = useCallback(
    (event) => {
      if (event.target.checked) {
        const newSelected = filteredReservations.map((n) => n.id);
        setSelected(newSelected);
        return;
      }
      setSelected([]);
    },
    [filteredReservations]
  );

  const handleSelectRow = useCallback(
    (id) => {
      const selectedIndex = selected.indexOf(id);
      let newSelected = [];

      if (selectedIndex === -1) {
        newSelected = newSelected.concat(selected, id);
      } else if (selectedIndex === 0) {
        newSelected = newSelected.concat(selected.slice(1));
      } else if (selectedIndex === selected.length - 1) {
        newSelected = newSelected.concat(selected.slice(0, -1));
      } else if (selectedIndex > 0) {
        newSelected = newSelected.concat(
          selected.slice(0, selectedIndex),
          selected.slice(selectedIndex + 1)
        );
      }

      setSelected(newSelected);
    },
    [selected]
  );

  const handleChangePage = useCallback((event, newPage) => {
    setPage(newPage);
  }, []);

  const handleChangeRowsPerPage = useCallback((event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  }, []);

  const handleChangeDense = useCallback((event) => {
    setDense(event.target.checked);
  }, []);

  const emptyRows = page > 0 ? Math.max(0, (1 + page) * rowsPerPage - filteredReservations.length) : 0;

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Typography variant="h5" sx={{ mb: 3 }}>
        {t('Reservations')}
      </Typography>

      <Tabs
        value={tab}
        scrollButtons="auto"
        variant="scrollable"
        allowScrollButtonsMobile
        onChange={handleChangeTab}
      >
        {TABS.map((category) => (
          <Tab key={category} value={category} label={t(category)} />
        ))}
      </Tabs>

      <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} sx={{ mt: 3, mb: 3 }}>
        <TextField
          fullWidth
          hiddenLabel
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={t('Search by ID or listing title...')}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Iconify icon="carbon:search" width={24} sx={{ color: 'text.disabled' }} />
              </InputAdornment>
            ),
          }}
        />
        <Stack spacing={2} direction={{ xs: 'column', md: 'row' }} alignItems="center">
          <DatePicker
            label={t('Start Date')}
            value={startDate}
            onChange={(newValue) => setStartDate(newValue)}
            sx={{ width: 1, minWidth: 180 }}
          />
          <DatePicker
            label={t('End Date')}
            value={endDate}
            onChange={(newValue) => setEndDate(newValue)}
            sx={{ width: 1, minWidth: 180 }}
          />
        </Stack>
      </Stack>

      <TableContainer
        sx={{
          overflow: 'unset',
          position: 'relative',
          [`& .${tableCellClasses.head}`]: {
            color: 'text.primary',
          },
          [`& .${tableCellClasses.root}`]: {
            bgcolor: 'background.default',
            borderBottomColor: (theme) => theme.palette.divider,
          },
        }}
      >
        <EcommerceAccountOrdersTableToolbar
          rowCount={filteredReservations.length}
          numSelected={selected.length}
          onSelectAllRows={handleSelectAllRows}
        />

        <Scrollbar>
          <Table sx={{ minWidth: 720 }} size={dense ? 'small' : 'medium'}>
            <EcommerceAccountOrdersTableHead
              order={order}
              orderBy={orderBy}
              onSort={handleSort}
              headCells={TABLE_HEAD}
              rowCount={filteredReservations.length}
              numSelected={selected.length}
              onSelectAllRows={handleSelectAllRows}
            />

            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={8} align="center" sx={{ py: 8 }}>
                    <CircularProgress />
                  </TableCell>
                </TableRow>
              ) : filteredReservations.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} align="center" sx={{ py: 8 }}>
                    <Typography variant="subtitle1" color="text.secondary">
                      {t('No reservations found')}
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                stableSort(filteredReservations, getComparator(order, orderBy))
                  .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                  .map((row) => (
                    <EcommerceAccountOrdersTableRow
                      key={row.id}
                      row={row}
                      selected={selected.includes(row.id)}
                      onSelectRow={() => handleSelectRow(row.id)}
                    />
                  ))
              )}

              {!isLoading && emptyRows > 0 && (
                <TableRow sx={{ height: (dense ? 36 : 57) * emptyRows }}>
                  <TableCell colSpan={8} />
                </TableRow>
              )}
            </TableBody>
          </Table>
        </Scrollbar>
      </TableContainer>

      <Box sx={{ position: 'relative' }}>
        <TablePagination
          page={page}
          component="div"
          count={filteredReservations.length}
          rowsPerPage={rowsPerPage}
          onPageChange={handleChangePage}
          rowsPerPageOptions={[5, 10, 25]}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />

        <FormControlLabel
          control={<Switch checked={dense} onChange={handleChangeDense} />}
          label={t('Dense padding')}
          sx={{
            pl: 2,
            py: 1.5,
            top: 0,
            position: { sm: 'absolute' },
          }}
        />
      </Box>
    </LocalizationProvider>
  );
}
