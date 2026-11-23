'use client';

import { useState, useCallback, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';

import Box from '@mui/material/Box';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import Switch from '@mui/material/Switch';
import Button from '@mui/material/Button';
import TableRow from '@mui/material/TableRow';
import TableBody from '@mui/material/TableBody';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import InputAdornment from '@mui/material/InputAdornment';
import TableContainer from '@mui/material/TableContainer';
import CircularProgress from '@mui/material/CircularProgress';
import TablePagination from '@mui/material/TablePagination';
import FormControlLabel from '@mui/material/FormControlLabel';
import TableCell from '@mui/material/TableCell';
import Divider from '@mui/material/Divider';
import { alpha } from '@mui/material/styles';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';

import { datePickerLocale } from 'src/utils/date-picker-locale';

import Iconify from 'src/components/iconify';
import Scrollbar from 'src/components/scrollbar';
import CrudService from 'src/services/cruds-service';
import { RouterLink } from 'src/routes/components';

import { stableSort, getComparator } from '../components/dashboard/account/utils';
import EcommerceAccountOrdersTableRow from '../components/dashboard/account/dashboard-orders-table-row';
import EcommerceAccountOrdersTableHead from '../components/dashboard/account/dashboard-orders-table-head';
import EcommerceAccountOrdersTableToolbar from '../components/dashboard/account/dashboard-orders-table-toolbar';

// ⚡ Reservation statuses
// Tabs group the real booking statuses. There was no tab for upcoming bookings (most of a
// customer's bookings), "Cancelled" never matched the saved "canceled", and Paid / Archived
// matched nothing.
const TAB_STATUSES = {
  Upcoming: ['pending', 'upcoming', 'starting_today'],
  'In progress': ['active', 'ending_today', 'overdue'],
  Completed: ['completed', 'paid'],
  Cancelled: ['canceled', 'cancelled', 'rejected'],
};
const TABS = ['All', ...Object.keys(TAB_STATUSES)];
const inTab = (tab, status) => tab === 'All' || (TAB_STATUSES[tab] || []).includes((status || '').toLowerCase());

// ⚡ Table Headers
export const TABLE_HEAD = [
  { id: 'id', label: 'ID' },
  { id: 'title', label: 'Listing Title' },
  { id: 'total', label: 'Total' },
  { id: 'status', label: 'Status' },
  { id: 'reservationstart', label: 'Start Date' },
  { id: 'reservationsend', label: 'End Date' },
  { id: 'created_at', label: 'Booked On' },
  { id: '' },
];

export default function DashboardReservationsPage() {
  const { t, i18n } = useTranslation();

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

  // Extract listing title, total_paid, dates, and normalized attributes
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

  // Calculate dynamic tab counts
  const statusCounts = useMemo(() => {
    const counts = {};
    TABS.forEach((tabName) => {
      counts[tabName] = rawReservations.filter((item) => inTab(tabName, item.status)).length;
    });
    return counts;
  }, [rawReservations]);


  // Filter reservations by Tab, Search Query, and Date Range
  const filteredReservations = useMemo(
    () =>
      rawReservations.filter((item) => {
        // 1. Status Tab filter
        if (!inTab(tab, item.status)) return false;

        // 2. Search Text filter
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

        // 4. End Date filter (inclusive of end of day)
        if (endDate) {
          const endOfSelectedDay = new Date(endDate);
          endOfSelectedDay.setHours(23, 59, 59, 999);
          if (new Date(item.reservationsend) > endOfSelectedDay) {
            return false;
          }
        }

        return true;
      }),
    [rawReservations, tab, searchQuery, startDate, endDate]
  );

  const isFiltered = Boolean(searchQuery || startDate || endDate || tab !== 'All');

  const handleResetFilters = useCallback(() => {
    setSearchQuery('');
    setStartDate(null);
    setEndDate(null);
    setTab('All');
    setPage(0);
  }, []);

  const handleChangeTab = useCallback((_, newValue) => {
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

  const handleChangePage = useCallback((_, newPage) => {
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

  const renderTableBodyContent = () => {
    if (isLoading) {
      return (
        <TableRow>
          <TableCell colSpan={8} align="center" sx={{ py: 10 }}>
            <CircularProgress />
          </TableCell>
        </TableRow>
      );
    }

    if (filteredReservations.length === 0) {
      return (
        <TableRow>
          <TableCell colSpan={8} align="center" sx={{ py: 8 }}>
            <Stack alignItems="center" spacing={1.5}>
              <Iconify icon="carbon:document-blank" width={48} sx={{ color: 'text.disabled' }} />
              <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                {t('No reservations found')}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {t('Try adjusting your search query or clear existing filters.')}
              </Typography>
              {isFiltered && (
                <Button
                  size="small"
                  color="error"
                  startIcon={<Iconify icon="solar:trash-bin-trash-bold" />}
                  onClick={handleResetFilters}
                  sx={{ mt: 1 }}
                >
                  {t('Clear Filters')}
                </Button>
              )}
            </Stack>
          </TableCell>
        </TableRow>
      );
    }

    return stableSort(filteredReservations, getComparator(order, orderBy))
      .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
      .map((row) => (
        <EcommerceAccountOrdersTableRow
          key={row.id}
          row={row}
          selected={selected.includes(row.id)}
          onSelectRow={() => handleSelectRow(row.id)}
        />
      ));
  };

  // No bookings at all: a table with search, date filters and column headers was shown (cut off on
  // phones). Show a short welcome with a way to book instead.
  if (!isLoading && rawReservations.length === 0) {
    const lang = i18n?.language?.startsWith('fr') ? 'fr' : 'en';
    return (
      <Box sx={{ pb: 6 }}>
        <Typography variant="h5" component="h1" sx={{ fontWeight: 700, mb: 3 }}>
          {t('Reservations')}
        </Typography>
        <Card
          elevation={0}
          sx={{
            py: { xs: 6, md: 8 },
            px: 3,
            textAlign: 'center',
            borderRadius: 3,
            border: (theme) => `solid 1px ${alpha(theme.palette.grey[500], 0.12)}`,
          }}
        >
          <Iconify icon="solar:calendar-mark-bold-duotone" width={56} sx={{ color: 'primary.main', mb: 2 }} />
          <Typography variant="h6" component="p" sx={{ mb: 1 }}>
            {t('No bookings yet')}
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', maxWidth: 420, mx: 'auto', mb: 3 }}>
            {t('When you book a scooter, car or surfboard, it will appear here with its dates and the shop contact.')}
          </Typography>
          <Button
            component={RouterLink}
            href={`/${lang}`}
            variant="contained"
            size="large"
            sx={{ textTransform: 'none' }}
          >
            {t('Browse rentals')}
          </Button>
        </Card>
      </Box>
    );
  }

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns} {...datePickerLocale(i18n?.language)}>
      <Box sx={{ pb: 6 }}>
        {/* Title Header */}
        <Box sx={{ mb: 3 }}>
          <Typography variant="h5" component="h1" sx={{ fontWeight: 700 }}>
            {t('Reservations')}
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
            {t('Manage and track all your rental reservations and bookings.')}
          </Typography>
        </Box>

        {/* Main Content Card */}
        <Card
          elevation={0}
          sx={{
            borderRadius: 3,
            border: (theme) => `solid 1px ${alpha(theme.palette.grey[500], 0.12)}`,
            boxShadow: (theme) => `0 8px 24px -4px ${alpha(theme.palette.common.black, 0.04)}`,
            bgcolor: 'background.paper',
          }}
        >
          {/* Tabs Filter Bar */}
          <Tabs
            value={tab}
            scrollButtons="auto"
            variant="scrollable"
            allowScrollButtonsMobile
            onChange={handleChangeTab}
            sx={{
              px: 2.5,
              pt: 1,
              bgcolor: (theme) => alpha(theme.palette.primary.main, 0.03),
              borderBottom: (theme) => `1px solid ${alpha(theme.palette.grey[500], 0.12)}`,
              '& .MuiTab-root': {
                minHeight: 48,
                fontWeight: 600,
                fontSize: '0.875rem',
              },
            }}
          >
            {TABS.map((category) => {
              const count = statusCounts[category] || 0;

              return (
                <Tab
                  key={category}
                  value={category}
                  label={`${t(category)} (${count})`}
                  disabled={count === 0 && category !== 'All'}
                />
              );
            })}
          </Tabs>

          {/* Search & Date Filters */}
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            spacing={2}
            alignItems="center"
            justifyContent="space-between"
            sx={{ p: 2.5 }}
          >
            <TextField
              fullWidth
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('Search by listing title or reservation ID...')}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Iconify icon="carbon:search" width={20} sx={{ color: 'text.disabled' }} />
                  </InputAdornment>
                ),
              }}
              sx={{ maxWidth: { md: 360 } }}
            />

            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={2}
              alignItems="center"
              sx={{ width: { xs: 1, md: 'auto' } }}
            >
              <DatePicker
                label={t('Start Date')}
                value={startDate}
                onChange={(newValue) => setStartDate(newValue)}
                slotProps={{ textField: { fullWidth: true, size: 'medium' } }}
                sx={{ minWidth: 170 }}
              />

              <DatePicker
                label={t('End Date')}
                value={endDate}
                onChange={(newValue) => setEndDate(newValue)}
                slotProps={{ textField: { fullWidth: true, size: 'medium' } }}
                sx={{ minWidth: 170 }}
              />

              {isFiltered && (
                <Button
                  color="error"
                  variant="soft"
                  onClick={handleResetFilters}
                  startIcon={<Iconify icon="solar:trash-bin-trash-bold" />}
                  sx={{ flexShrink: 0, height: 56, px: 2 }}
                >
                  {t('Clear')}
                </Button>
              )}
            </Stack>
          </Stack>

          <Divider />

          {/* Selection Toolbar */}
          {selected.length > 0 && (
            <EcommerceAccountOrdersTableToolbar
              rowCount={filteredReservations.length}
              numSelected={selected.length}
              onSelectAllRows={handleSelectAllRows}
            />
          )}

          {/* Reservations Table */}
          <TableContainer sx={{ position: 'relative', overflow: 'unset' }}>
            <Scrollbar>
              <Table sx={{ minWidth: 800 }} size={dense ? 'small' : 'medium'}>
                <EcommerceAccountOrdersTableHead
                  order={order}
                  orderBy={orderBy}
                  onSort={handleSort}
                  // column titles in the visitor's language (they were English on the French site)
                  headCells={TABLE_HEAD.map((head) => ({ ...head, label: t(head.label) }))}
                  rowCount={filteredReservations.length}
                  numSelected={selected.length}
                  onSelectAllRows={handleSelectAllRows}
                />

                <TableBody>
                  {renderTableBodyContent()}

                  {!isLoading && emptyRows > 0 && (
                    <TableRow sx={{ height: (dense ? 36 : 57) * emptyRows }}>
                      <TableCell colSpan={8} />
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </Scrollbar>
          </TableContainer>

          <Divider />

          {/* Pagination & Padding Toggle */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              px: 2,
              py: 0.5,
            }}
          >
            <FormControlLabel
              control={<Switch checked={dense} onChange={handleChangeDense} size="small" />}
              label={
                <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 500 }}>
                  {t('Dense padding')}
                </Typography>
              }
              sx={{ pl: 1 }}
            />

            <TablePagination
              component="div"
              page={page}
              count={filteredReservations.length}
              rowsPerPage={rowsPerPage}
              onPageChange={handleChangePage}
              rowsPerPageOptions={[5, 10, 25]}
              onRowsPerPageChange={handleChangeRowsPerPage}
              sx={{ borderBottom: 'none' }}
            />
          </Box>
        </Card>
      </Box>
    </LocalizationProvider>
  );
}
