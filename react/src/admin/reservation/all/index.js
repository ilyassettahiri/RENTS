/* eslint-disable react/prop-types */

import { useState, useEffect, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";

import CrudService from "services/cruds-service";
import { useConfirmDelete } from 'hooks/use-confirm-delete';
import { format, parseISO } from 'date-fns';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';

import { Card, Button, Stack, Typography } from "@mui/material";

import SoftAlert from "components/SoftAlert";
import SoftBadge from "components/SoftBadge";
import SoftBox from "components/SoftBox";
import SoftButton from "components/SoftButton";
import SoftTypography from "components/SoftTypography";

import { useSetState } from 'hooks/use-set-state';

import ListActionHeader from "admin/components/ListActionHeader";
import { downloadCsv, exportFormat, todayStamp } from "utils/export-csv";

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
  RenderCellPrice,
  RenderCellProduct,
  RenderCellCustomer,
} from 'admin/listing/all/product-table-row';

const HIDE_COLUMNS = {};

// Statuses a seller can still cancel (others are finished)
const CANCELLABLE = ['pending', 'upcoming', 'starting_today', 'active', 'ending_today', 'overdue'];
const STATUS_TABS = ['all', 'pending', 'upcoming', 'active', 'ending_today', 'overdue', 'completed', 'canceled', 'rejected'];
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
          total: row.attributes?.total,
          currency: row.attributes?.currency || 'DH',
        };
      });

      setTableData(transformedData);
    } else if (listingsData?.data) {
      setTableData([]);
    }
  }, [listingsData]);

  const canReset = filters.state.publish.length > 0 || filters.state.stock.length > 0;
  const [statusFilter, setStatusFilter] = useState('all');
  const statusCounts = tableData.reduce((acc, r) => ({ ...acc, [r.status]: (acc[r.status] || 0) + 1 }), {});
  const byStatus = statusFilter === 'all' ? tableData : tableData.filter((r) => r.status === statusFilter);
  const dataFiltered = applyFilter({ inputData: byStatus, filters: filters.state });

  // "Export (Excel)": the bookings in the selected status tab, with what accounting needs
  // (customer contact, dates in Morocco time, total / paid / still to pay, payment method).
  // The table's own export only had raw values (UTC dates, no amounts paid) and was hidden on phones.
  const exportBookings = () => {
    const f = exportFormat(i18n.language);
    const byId = new Map((listingsData?.data || []).map((r) => [String(r.attributes?.id || r.id), r.attributes || {}]));
    const payLabel = { ondelivery: t('Cash at pickup'), bank_transfer: t('Bank transfer'), creditcard: t('Card'), cmi: t('Card') };
    const statusLabel = (st) => (st ? t(st.replace('_', ' ').replace(/^\w/, (c) => c.toUpperCase())) : '');
    const rows = byStatus.map((r) => {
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
      `rents-bookings${statusFilter === 'all' ? '' : `-${statusFilter}`}-${todayStamp()}.csv`,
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
      renderCell: (params) => <SoftBadge status={params.value} />,
    },

    {
      field: 'price',
      headerName: 'Revenue',
      width: 110,
      renderCell: (params) => <RenderCellPrice params={params} />,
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
          {params.value ? format(parseISO(params.value), 'MMM dd, yyyy') : 'N/A'}
        </Typography>
      ),
    },
    {
      field: 'reservationEnd',
      headerName: 'End Date',
      width: 130,
      renderCell: (params) => (
        <Typography variant="caption" fontWeight="medium">
          {params.value ? format(parseISO(params.value), 'MMM dd, yyyy') : 'N/A'}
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
          label="View"
          onClick={() => handleViewRow(params.row.reservationId)}
        />,
        <GridActionsCellItem
          key={`${params.row.id}-edit`}
          showInMenu
          icon={<Iconify icon="solar:pen-bold" />}
          label="Edit"
          onClick={() => handleEditRow(params.row.reservationId)}
        />,
        ...(CANCELLABLE.includes(params.row.status) ? [
        <GridActionsCellItem
            key={`${params.row.id}-delete`}
            showInMenu
            icon={<Iconify icon="solar:close-circle-bold" />}
            label="Cancel reservation"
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
          extra={
            <SoftButton variant="outlined" color="info" onClick={exportBookings} disabled={isLoading || !tableData.length} startIcon={<Iconify icon="solar:export-bold" />}>
              {t('Export (Excel)')}
            </SoftButton>
          }
        />

        <Card>
          {cancelReservation.dialog}
          {/* Status filter: only statuses that have reservations (plus "All") */}
          <SoftBox display="flex" flexWrap="wrap" gap={1} px={2} pt={2}>
            {STATUS_TABS.filter((st) => st === 'all' || statusCounts[st]).map((st) => (
              <SoftButton
                key={st}
                size="small"
                variant={statusFilter === st ? 'gradient' : 'outlined'}
                color={statusFilter === st ? 'info' : 'secondary'}
                onClick={() => setStatusFilter(st)}
              >
                {t(st === 'all' ? 'All' : st.replace('_', ' ').replace(/^\w/, (c) => c.toUpperCase()))}
                &nbsp;({st === 'all' ? tableData.length : statusCounts[st]})
              </SoftButton>
            ))}
          </SoftBox>
          <ResponsiveDataGrid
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
              noRowsOverlay: () => <EmptyContent title="No reservations yet" />,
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
              Delete ({selectedRowIds.length})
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