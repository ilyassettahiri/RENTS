/* eslint-disable react/prop-types */

import { useState, useEffect, useCallback } from "react";
import { useNavigate, useLocation, useSearchParams } from "react-router-dom";

import CrudService from "services/cruds-service";
import { useConfirmDelete } from 'hooks/use-confirm-delete';
import { useMarkPaid } from 'hooks/use-mark-paid';
import { format, parseISO } from 'date-fns';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';

import { Card, Button, Stack, Typography } from "@mui/material";
import Icon from "@mui/material/Icon";

import SoftAlert from "components/SoftAlert";
import SoftBadge from "components/SoftBadge";
import SoftBox from "components/SoftBox";
import SoftButton from "components/SoftButton";
import SoftTypography from "components/SoftTypography";

import { useSetState } from 'hooks/use-set-state';

import ListActionHeader from "admin/components/ListActionHeader";
import { downloadCsv, exportFormat, todayStamp } from "utils/export-csv";
import { formatMAD } from "admin/listing/all/product-price-sample";
import { whatsappNumber } from "admin/reservation/all/detail-reservation/components/RenterInfoCard";

import { toast } from 'components/snackbar';
import { Iconify } from 'components/iconify';
import { EmptyContent } from 'components/empty-content';

import {
  gridClasses,
  GridActionsCellItem,
  GridToolbarContainer,
  GridToolbarQuickFilter,
  GridToolbarFilterButton,
  GridToolbarColumnsButton,
} from '@mui/x-data-grid';
import ResponsiveDataGrid from 'components/ResponsiveDataGrid';

import {
  RenderCellProduct,
  RenderCellCustomer,
} from 'admin/listing/all/product-table-row';

const HIDE_COLUMNS = {};

// Statuses a seller can still cancel (others are finished)
const CANCELLABLE = ['pending', 'upcoming', 'starting_today', 'active', 'ending_today', 'overdue'];
const STATUS_TABS = ['all', 'pending', 'upcoming', 'active', 'ending_today', 'overdue', 'completed', 'canceled', 'rejected'];
// Filter labels for a list of bookings: the shared "Active" / "Completed" read "Actif" / "Terminé"
// in French, next to "Annulées" / "Impayées" (bookings are feminine plural there).
const TAB_LABELS = {
  all: 'All',
  pending: 'Pending',
  upcoming: 'Upcoming',
  active: 'In progress',
  ending_today: 'Ending today',
  overdue: 'Overdue',
  completed: 'Finished',
  canceled: 'Canceled',
  rejected: 'Rejected',
};
const HIDE_COLUMNS_TOGGLABLE = ['actions'];

function ListReservation() {
  const { t, i18n } = useTranslation();
  let { state } = useLocation();
  const navigate = useNavigate();

  // "Cancel reservation" (instead of a fake delete): sets the status to canceled on the
  // server, which emails the customer. One at a time, after a confirm.
  const cancelReservation = useConfirmDelete({
    run: (id) => CrudService.updateReservationStatus({ status: 'canceled' }, id),
    queryKey: ['reservations'],
    title: 'Cancel this reservation?',
    content: 'The customer will be emailed that their booking was canceled.',
    confirmLabel: 'Cancel reservation',
    successText: 'Reservation canceled',
    errorText: 'Could not cancel the reservation',
    cancelLabel: 'Keep reservation',
  });

  const markPaid = useMarkPaid();

  const filters = useSetState({ publish: [], stock: [] });

  const [tableData, setTableData] = useState([]);
  const [selectedRowIds, setSelectedRowIds] = useState([]);
  const [filterButtonEl, setFilterButtonEl] = useState(null);
  const [columnVisibilityModel, setColumnVisibilityModel] = useState(HIDE_COLUMNS);

  const [notification, setNotification] = useState({
    value: false,
    text: "",
  });

  // All the seller's reservations, whatever their status (pending, overdue, canceled...
  // were not shown in any list before).
  const { data: listingsData, isLoading } = useQuery({
    queryKey: ['reservations'],
    queryFn: () => CrudService.getReservations(),
    onError: (error) => {
      console.error('Failed to fetch reservations:', error);
    },
  });

  useEffect(() => {
    if (listingsData?.data?.length) {
      const transformedData = listingsData.data.map((row) => {
        // Extract real backend reservation ID
        const realReservationId = row.attributes?.id || row.id;

        return {
          id: realReservationId, // Real unique reservation ID used for data grid key
          reservationId: realReservationId,
          listingId: row.attributes?.listing_id,
          title: row.attributes?.title,
          price: row.attributes?.price,
          status: row.attributes?.status,
          createdAt: row.attributes?.created_at,
          name: row.attributes?.name,
          email: row.attributes?.email,
          phone: row.attributes?.phone,
          picture: row.attributes?.picture,
          reservationStart: row.attributes?.reservationstart,
          reservationEnd: row.attributes?.reservationsend,
          total: Number(row.attributes?.total) || 0,
          // still to collect from the customer (total minus what was already paid)
          due: Math.max(0, (Number(row.attributes?.total) || 0) - (Number(row.attributes?.total_paid) || 0)),
          currency: row.attributes?.currency || 'DH',
        };
      });

      setTableData(transformedData);
    } else if (listingsData?.data) {
      setTableData([]);
    }
  }, [listingsData]);

  const canReset = filters.state.publish.length > 0 || filters.state.stock.length > 0;
  // The status tab lives in the address (?status=active), so the menu's Active / Upcoming /
  // Ending Today / Completed open this page on that tab (they were separate, older lists without
  // To collect, Mark as paid, Export or the period filter) and a filtered view can be bookmarked.
  const [searchParams, setSearchParams] = useSearchParams();
  const urlStatus = searchParams.get('status') || 'all';
  const [statusFilter, setStatusFilterState] = useState(urlStatus);
  useEffect(() => {
    setStatusFilterState(urlStatus);
  }, [urlStatus]);
  const setStatusFilter = (st) => {
    setStatusFilterState(st);
    const next = new URLSearchParams(searchParams);
    if (st === 'all') next.delete('status');
    else next.set('status', st);
    setSearchParams(next, { replace: true });
  };

  // Period, by pickup date (e.g. "Last month" + Export = the monthly report for the accountant).
  // The status tabs, "Unpaid" and the export all follow it.
  const [period, setPeriod] = useState('all');
  const [customFrom, setCustomFrom] = useState('');
  const [customTo, setCustomTo] = useState('');
  const range = periodRange(period, customFrom, customTo);
  const periodRows = range
    ? tableData.filter((r) => {
        const d = r.reservationStart ? new Date(r.reservationStart) : null;
        return d && d >= range.from && d < range.to;
      })
    : tableData;
  const periodTotal = periodRows
    .filter((r) => !['canceled', 'cancelled', 'rejected'].includes(r.status))
    .reduce((sum, r) => sum + (Number(r.total) || 0), 0);

  const statusCounts = periodRows.reduce((acc, r) => ({ ...acc, [r.status]: (acc[r.status] || 0) + 1 }), {});
  // "Unpaid": money still to collect, on bookings that are not canceled / rejected
  const isUnpaid = (r) => r.due > 0 && !['canceled', 'cancelled', 'rejected'].includes(r.status);
  const unpaidRows = periodRows.filter(isUnpaid);
  const unpaidTotal = unpaidRows.reduce((s, r) => s + r.due, 0);
  const byStatus =
    statusFilter === 'all' ? periodRows : statusFilter === 'unpaid' ? unpaidRows : periodRows.filter((r) => r.status === statusFilter);
  // Useful order per tab (rows came in creation order): next pickups / returns first for bookings
  // in progress, oldest debt first for Unpaid, most recent first for the rest.
  const time = (iso) => (iso ? new Date(iso).getTime() : 0);
  const sortedByTab = [...byStatus].sort((x, y) => {
    if (['upcoming', 'pending', 'starting_today'].includes(statusFilter)) return time(x.reservationStart) - time(y.reservationStart);
    if (['active', 'ending_today', 'overdue'].includes(statusFilter)) return time(x.reservationEnd) - time(y.reservationEnd);
    if (statusFilter === 'unpaid') return time(x.reservationStart) - time(y.reservationStart);
    return time(y.reservationStart) - time(x.reservationStart);
  });
  const dataFiltered = applyFilter({ inputData: sortedByTab, filters: filters.state });

  // "Export (Excel)": the bookings in the selected status tab, with what accounting needs
  // (customer contact, dates in Morocco time, total / paid / still to pay, payment method).
  // The table's own export only had raw values (UTC dates, no amounts paid) and was hidden on phones.
  const exportBookings = () => {
    const f = exportFormat(i18n.language);
    const byId = new Map((listingsData?.data || []).map((r) => [String(r.attributes?.id || r.id), r.attributes || {}]));
    const payLabel = { ondelivery: t('Cash at pickup'), bank_transfer: t('Bank transfer'), creditcard: t('Card'), cmi: t('Card') };
    const statusLabel = (st) => (st ? t(st.replace('_', ' ').replace(/^\w/, (c) => c.toUpperCase())) : '');
    const rows = sortedByTab.map((r) => { // same order as the list
      const a = byId.get(String(r.id)) || {};
      const total = Number(a.total) || 0;
      const paid = Math.min(Number(a.total_paid) || 0, total);
      const days = a.reservationstart && a.reservationsend
        ? Math.max(1, Math.ceil((new Date(a.reservationsend) - new Date(a.reservationstart)) / 864e5))
        : '';
      return [
        `RES-${r.id}`,
        f.date(a.created_at),
        statusLabel(a.status),
        a.name || `${a.first_name || ''} ${a.last_name || ''}`.trim(),
        f.phone(a.phone),
        a.email,
        a.title,
        f.date(a.reservationstart),
        f.date(a.reservationsend),
        days,
        f.number(total),
        f.number(paid),
        f.number(total - paid),
        a.currency || 'MAD',
        payLabel[a.payment_method] || a.payment_method || '',
        a.city,
        a.country,
      ];
    });
    if (!rows.length) {
      toast.info(t('No bookings to export'));
      return;
    }
    downloadCsv(
      `rents-bookings${range ? `-${range.label}` : ''}${statusFilter === 'all' ? '' : `-${statusFilter}`}-${todayStamp()}.csv`,
      [
        t('Booking'), t('Booked on'), t('Status'), t('Customer'), t('Phone Number'), t('Email'), t('Listing'),
        t('Pickup'), t('Return'), t('Days'), t('Total'), t('Already paid'), t('Still to pay'), t('Currency'),
        t('Payment method'), t('City'), t('Country'),
      ],
      rows,
      f.separator
    );
  };

  const handleDeleteRow = cancelReservation.ask;

  const handleEditRow = useCallback((id) => navigate(`/reservation/detail-reservation/${id}`), [navigate]);
  const handleViewRow = useCallback((id) => navigate(`/reservation/detail-reservation/${id}`), [navigate]);

  const CustomToolbarCallback = useCallback(
    () => (
      <CustomToolbar
        filters={filters}
        canReset={canReset}
        selectedRowIds={selectedRowIds}
        setFilterButtonEl={setFilterButtonEl}
        filteredResults={dataFiltered.length}
        onOpenConfirmDeleteRows={null}
      />
    ),
    [filters.state, selectedRowIds, canReset, dataFiltered.length]
  );

  // Table Columns Definition
  const columns = [
   
    {
      field: 'name',
      headerName: 'Customer',
      flex: 1,
      minWidth: 220,
      hideable: false,
      renderCell: (params) => (
        <RenderCellCustomer params={params} onViewRow={() => handleViewRow(params.row.reservationId)} />
      ),
    },

    

    {
      field: 'status',
      headerName: 'Status',
      width: 150,
      renderCell: (params) => <SoftBadge booking status={params.value} />,
    },

    {
      // the booking's total (it showed the listing's daily price, converted to $ / €)
      field: 'total',
      headerName: t('Total'),
      width: 110,
      renderCell: (params) => formatMAD(params.row.total, i18n.language),
    },
    {
      field: 'due',
      headerName: t('To collect'),
      width: 110,
      renderCell: (params) =>
        ['canceled', 'cancelled', 'rejected'].includes(params.row.status) ? (
          '—'
        ) : params.row.due > 0 ? (
          <SoftTypography component="span" variant="button" fontWeight="bold" sx={{ color: '#c2410c' }}>
            {formatMAD(params.row.due, i18n.language)}
          </SoftTypography>
        ) : (
          <SoftTypography component="span" variant="button" fontWeight="medium" color="success">
            {t('Paid')}
          </SoftTypography>
        ),
    },
    {
      field: 'title',
      headerName: 'Listing',
      flex: 1,
      minWidth: 240,
      hideable: false,
      renderCell: (params) => (
        <RenderCellProduct params={params} onViewRow={() => handleViewRow(params.row.reservationId)} />
      ),
    },
    {
      field: 'reservationStart',
      headerName: 'Start Date',
      width: 130,
      renderCell: (params) => (
        <Typography variant="caption" fontWeight="medium">
          {params.value ? format(parseISO(params.value), 'dd MMM yyyy') : 'N/A'}
        </Typography>
      ),
    },
    {
      field: 'reservationEnd',
      headerName: 'End Date',
      width: 130,
      renderCell: (params) => (
        <Typography variant="caption" fontWeight="medium">
          {params.value ? format(parseISO(params.value), 'dd MMM yyyy') : 'N/A'}
        </Typography>
      ),
    },
    {
      type: 'actions',
      field: 'actions',
      headerName: 'Actions',
      align: 'right',
      headerAlign: 'right',
      width: 80,
      sortable: false,
      filterable: false,
      disableColumnMenu: true,
      getActions: (params) => [
        <GridActionsCellItem
          key={`${params.row.id}-view`}
          showInMenu
          icon={<Iconify icon="solar:eye-bold" />}
          label={t("View")}
          onClick={() => handleViewRow(params.row.reservationId)}
        />,
        <GridActionsCellItem
          key={`${params.row.id}-edit`}
          showInMenu
          icon={<Iconify icon="solar:pen-bold" />}
          label={t("Edit")}
          onClick={() => handleEditRow(params.row.reservationId)}
        />,
        // Contact the customer without opening the booking
        ...(whatsappNumber(params.row.phone) ? [
          <GridActionsCellItem
            key={`${params.row.id}-wa`}
            showInMenu
            icon={<Icon fontSize="small">chat</Icon>}
            label={`WhatsApp · ${params.row.phone}`}
            onClick={() =>
              window.open(
                `https://wa.me/${whatsappNumber(params.row.phone)}?text=${encodeURIComponent(
                  t("Hello {{name}}, this is about your booking on RENTS.ma.", { name: (params.row.name || "").split(" ")[0] })
                )}`,
                "_blank",
                "noopener,noreferrer"
              )
            }
            sx={{ color: '#128C7E' }}
          />,
          <GridActionsCellItem
            key={`${params.row.id}-call`}
            showInMenu
            icon={<Icon fontSize="small">call</Icon>}
            label={t('Call')}
            onClick={() => {
              window.location.href = `tel:${params.row.phone}`;
            }}
          />,
        ] : []),
        // Rest collected (e.g. cash at pickup): one tap, with Undo in the toast
        ...(params.row.due > 0 && !['canceled', 'cancelled', 'rejected'].includes(params.row.status) ? [
          <GridActionsCellItem
            key={`${params.row.id}-paid`}
            showInMenu
            icon={<Iconify icon="solar:check-circle-bold" />}
            label={`${t('Mark as paid')} (${formatMAD(params.row.due, i18n.language)})`}
            onClick={() => markPaid({ id: params.row.reservationId, total: params.row.total, paid: params.row.total - params.row.due })}
            sx={{ color: 'success.main' }}
          />,
        ] : []),
        ...(CANCELLABLE.includes(params.row.status) ? [
        <GridActionsCellItem
            key={`${params.row.id}-delete`}
            showInMenu
            icon={<Iconify icon="solar:close-circle-bold" />}
            label={t("Cancel reservation")}
            onClick={() => handleDeleteRow(params.row.reservationId)}
            sx={{ color: 'error.main' }}
          />,
        ] : []),
      ],
    },
  ];

  const getTogglableColumns = () =>
    columns
      .filter((column) => !HIDE_COLUMNS_TOGGLABLE.includes(column.field))
      .map((column) => column.field);

  useEffect(() => {
    if (!state) return;
    setNotification({
      value: state.value,
      text: state.text,
    });
    // Forget the banner so a reload doesn't show it again.
    window.history.replaceState({ ...window.history.state, usr: null }, '');
  }, [state]);

  useEffect(() => {
    if (notification.value === true) {
      let timer = setTimeout(() => {
        setNotification({
          value: false,
          text: "",
        });
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  const clickAddHandler = () => {
    navigate("/reservation/create-reservation");
  };

  return (
    <>
      {notification.value && (
        <SoftAlert color="info" my="20px">
          <SoftTypography variant="body2" color="white">
            {notification.text}
          </SoftTypography>
        </SoftAlert>
      )}
      <SoftBox my={3}>
        <ListActionHeader
          title="New reservation"
          clickAddHandler={clickAddHandler}
          heading={t('Reservations')}
          subheading={
            tableData.length
              ? unpaidTotal > 0
                ? t('{{count}} bookings · {{amount}} still to collect', { count: periodRows.length, amount: formatMAD(unpaidTotal, i18n.language) })
                : t('{{count}} bookings', { count: periodRows.length })
              : null
          }
          extra={
            <SoftButton variant="outlined" color="info" onClick={exportBookings} disabled={isLoading || !tableData.length} startIcon={<Iconify icon="solar:export-bold" />}>
              {t('Export (Excel)')}
            </SoftButton>
          }
        />

        <Card>
          {cancelReservation.dialog}
          {/* Period (by pickup date) */}
          <SoftBox display="flex" flexWrap="wrap" alignItems="center" gap={1} px={2} pt={2}>
            <select
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              aria-label={t('Period')}
              style={{ height: 34, padding: '0 10px', border: '1px solid #d2d6da', borderRadius: '0.5rem', fontSize: '0.875rem', color: '#495057', background: '#fff' }}
            >
              <option value="all">{t('All dates')}</option>
              <option value="this_month">{t('This month')}</option>
              <option value="last_month">{t('Last month')}</option>
              <option value="next_7">{t('Next 7 days')}</option>
              <option value="this_year">{t('This year')}</option>
              <option value="custom">{t('Custom dates')}</option>
            </select>
            {period === 'custom' && (
              <>
                <input type="date" value={customFrom} onChange={(e) => setCustomFrom(e.target.value)} aria-label={t('From')} style={{ height: 34, padding: '0 8px', border: '1px solid #d2d6da', borderRadius: '0.5rem', fontSize: '0.875rem' }} />
                <span style={{ fontSize: 13, color: '#8392ab' }}>→</span>
                <input type="date" value={customTo} min={customFrom || undefined} onChange={(e) => setCustomTo(e.target.value)} aria-label={t('To')} style={{ height: 34, padding: '0 8px', border: '1px solid #d2d6da', borderRadius: '0.5rem', fontSize: '0.875rem' }} />
              </>
            )}
            {range && (
              <SoftTypography variant="caption" color="text">
                {t('{{count}} bookings by pickup date · {{amount}} booked', { count: periodRows.length, amount: formatMAD(periodTotal, i18n.language) })}
              </SoftTypography>
            )}
          </SoftBox>
          {/* Status filter: only statuses that have reservations (plus "All") */}
          <SoftBox display="flex" flexWrap="wrap" gap={1} px={2} pt={2}>
            {STATUS_TABS.filter((st) => st === 'all' || statusCounts[st] || st === statusFilter).map((st) => (
              <SoftButton
                key={st}
                size="small"
                variant={statusFilter === st ? 'gradient' : 'outlined'}
                color={statusFilter === st ? 'info' : 'secondary'}
                onClick={() => setStatusFilter(st)}
              >
                {t(TAB_LABELS[st] || st)}
                {/* No count while loading: "All (0)" made it look as if the bookings were gone */}
                {!isLoading && <>&nbsp;({st === 'all' ? periodRows.length : statusCounts[st] || 0})</>}
              </SoftButton>
            ))}
            {(unpaidRows.length > 0 || statusFilter === 'unpaid') && (
              <SoftButton
                size="small"
                variant={statusFilter === 'unpaid' ? 'gradient' : 'outlined'}
                color={statusFilter === 'unpaid' ? 'warning' : 'secondary'}
                onClick={() => setStatusFilter('unpaid')}
                title={t('Bookings with money still to collect')}
              >
                {t('Unpaid')}&nbsp;({unpaidRows.length} · {formatMAD(unpaidTotal, i18n.language)})
              </SoftButton>
            )}
          </SoftBox>
          <ResponsiveDataGrid
            onCardClick={(row) => handleViewRow(row.reservationId)}
            checkboxSelection
            disableRowSelectionOnClick
            rows={dataFiltered}
            columns={columns}
            loading={isLoading}
            rowHeight={90}
            pageSizeOptions={[100, 200, 500]}
            initialState={{ pagination: { paginationModel: { pageSize: 100 } } }}
            onRowSelectionModelChange={(newSelectionModel) => setSelectedRowIds(newSelectionModel)}
            columnVisibilityModel={columnVisibilityModel}
            onColumnVisibilityModelChange={(newModel) => setColumnVisibilityModel(newModel)}
            slots={{
              toolbar: CustomToolbarCallback,
              noRowsOverlay: () => (
                <EmptyContent
                  title="No reservations yet"
                  description="When a traveller books one of your listings, you get an email and the booking appears here. Bookings taken by phone or in person can be added with New booking."
                />
              ),
              noResultsOverlay: () => <EmptyContent title="No results found" />,
            }}
            slotProps={{
              panel: { anchorEl: filterButtonEl },
              toolbar: { setFilterButtonEl },
              columnsManagement: { getTogglableColumns },
            }}
            sx={{
              border: 'none',
              [`& .${gridClasses.cell}`]: { alignItems: 'center', display: 'inline-flex' },
              fontSize: '14px',
              "& .css-1sltude": {
                width: "auto !important",
              },
              "& .css-1cdw6bk-MuiInputBase-root-MuiTablePagination-select": {
                width: "auto !important",
              },
              '& .MuiButtonBase-root.MuiButton-root': {
                color: 'black',
              },
            }}
          />
        </Card>
      </SoftBox>
    </>
  );
}

export default ListReservation;

function CustomToolbar({
  filters,
  selectedRowIds,
  setFilterButtonEl,
  onOpenConfirmDeleteRows,
}) {
  const { t } = useTranslation();
  return (
    <SoftBox py={2} px={2}>
      <GridToolbarContainer>
        <GridToolbarQuickFilter />

        <Stack
          spacing={1}
          flexGrow={1}
          direction="row"
          alignItems="center"
          justifyContent="flex-end"
        >
          {!!selectedRowIds.length && onOpenConfirmDeleteRows && (
            <Button
              size="small"
              color="error"
              startIcon={<Iconify icon="solar:trash-bin-trash-bold" />}
              onClick={onOpenConfirmDeleteRows}
            >
              {t("Delete")} ({selectedRowIds.length})
            </Button>
          )}

          <GridToolbarColumnsButton />
          <GridToolbarFilterButton ref={setFilterButtonEl} />
        </Stack>
      </GridToolbarContainer>
    </SoftBox>
  );
}

function applyFilter({ inputData, filters }) {
  const { stock, publish } = filters;

  if (stock.length) {
    inputData = inputData.filter((product) => stock.includes(product.inventoryType));
  }

  if (publish.length) {
    inputData = inputData.filter((product) => publish.includes(product.publish));
  }

  return inputData;
}

// Start (inclusive) and end (exclusive) of a period, in the browser's time; null = all dates
function periodRange(period, customFrom, customTo) {
  const now = new Date();
  const day = (y, m, d) => new Date(y, m, d, 0, 0, 0, 0);
  const pad = (n) => String(n).padStart(2, '0');
  const ym = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
  switch (period) {
    case 'this_month': {
      const from = day(now.getFullYear(), now.getMonth(), 1);
      return { from, to: day(now.getFullYear(), now.getMonth() + 1, 1), label: ym(from) };
    }
    case 'last_month': {
      const from = day(now.getFullYear(), now.getMonth() - 1, 1);
      return { from, to: day(now.getFullYear(), now.getMonth(), 1), label: ym(from) };
    }
    case 'next_7': {
      const from = day(now.getFullYear(), now.getMonth(), now.getDate());
      return { from, to: day(now.getFullYear(), now.getMonth(), now.getDate() + 7), label: 'next-7-days' };
    }
    case 'this_year':
      return { from: day(now.getFullYear(), 0, 1), to: day(now.getFullYear() + 1, 0, 1), label: String(now.getFullYear()) };
    case 'custom': {
      if (!customFrom && !customTo) return null;
      const [fy, fm, fd] = (customFrom || '1970-01-01').split('-').map(Number);
      const [ty, tm, td] = (customTo || '2999-12-31').split('-').map(Number);
      return { from: day(fy, fm - 1, fd), to: day(ty, tm - 1, td + 1), label: `${customFrom || 'start'}_${customTo || 'end'}` };
    }
    default:
      return null;
  }
}
