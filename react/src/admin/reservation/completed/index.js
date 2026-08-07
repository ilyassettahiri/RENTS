/* eslint-disable react/prop-types */

import { useState, useEffect, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";

import CrudService from "services/cruds-service";
import { format, parseISO } from 'date-fns';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';

import { Card, Button, Stack, Typography } from "@mui/material";

import SoftAlert from "components/SoftAlert";
import SoftBadge from "components/SoftBadge";
import SoftBox from "components/SoftBox";
import SoftTypography from "components/SoftTypography";

import { useBoolean } from 'hooks/use-boolean';
import { useSetState } from 'hooks/use-set-state';

import ListActionHeader from "admin/components/ListActionHeader";

import { toast } from 'components/snackbar';
import { Iconify } from 'components/iconify';
import { EmptyContent } from 'components/empty-content';

import {
  DataGrid,
  gridClasses,
  GridToolbarExport,
  GridActionsCellItem,
  GridToolbarContainer,
  GridToolbarQuickFilter,
  GridToolbarFilterButton,
  GridToolbarColumnsButton,
} from '@mui/x-data-grid';

import {
  RenderCellProduct,
  RenderCellCustomer,
} from 'admin/listing/all/product-table-row';

const HIDE_COLUMNS = {};
const HIDE_COLUMNS_TOGGLABLE = ['actions'];

function ListCompleted() {
  const { t } = useTranslation();
  let { state } = useLocation();
  const navigate = useNavigate();

  const confirmRows = useBoolean();
  const filters = useSetState({ publish: [], stock: [] });

  const [tableData, setTableData] = useState([]);
  const [selectedRowIds, setSelectedRowIds] = useState([]);
  const [filterButtonEl, setFilterButtonEl] = useState(null);
  const [columnVisibilityModel, setColumnVisibilityModel] = useState(HIDE_COLUMNS);

  const [notification, setNotification] = useState({
    value: false,
    text: "",
  });

  // Use React Query to fetch historical (completed/canceled) reservations
  const { data: listingsData, isLoading } = useQuery({
    queryKey: ['completedReservations'],
    queryFn: () => CrudService.getReservationCompleted(),
    onError: (error) => {
      console.error('Failed to fetch completed reservations:', error);
    },
  });

  useEffect(() => {
    if (listingsData?.data?.length) {
      const transformedData = listingsData.data.map((row) => {
        // Extract exact backend reservation ID
        const realReservationId = row.attributes?.id || row.id;

        return {
          id: realReservationId, // Used as unique row key and displayed in ID column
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
  const dataFiltered = applyFilter({ inputData: tableData, filters: filters.state });

  const handleDeleteRow = useCallback(
    (id) => {
      const deleteRow = tableData.filter((row) => row.id !== id);
      toast.success('Delete success!');
      setTableData(deleteRow);
    },
    [tableData]
  );

  const handleEditRow = useCallback((id) => navigate(`/reservation/edit-reservation/${id}`), [navigate]);
  const handleViewRow = useCallback((id) => navigate(`/reservation/detail-reservation/${id}`), [navigate]);

  const CustomToolbarCallback = useCallback(
    () => (
      <CustomToolbar
        filters={filters}
        canReset={canReset}
        selectedRowIds={selectedRowIds}
        setFilterButtonEl={setFilterButtonEl}
        filteredResults={dataFiltered.length}
        onOpenConfirmDeleteRows={confirmRows.onTrue}
      />
    ),
    [filters.state, selectedRowIds, canReset, dataFiltered.length, confirmRows.onTrue]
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
      width: 120,
      renderCell: (params) => {
        let color = 'default';
        let badgeContent = params.value || 'Completed';

        if (params.value === 'completed') {
          color = 'success';
          badgeContent = 'Completed';
        } else if (params.value === 'canceled') {
          color = 'error';
          badgeContent = 'Canceled';
        } else if (params.value === 'rejected') {
          color = 'secondary';
          badgeContent = 'Rejected';
        }

        return (
          <SoftBadge
            variant="contained"
            color={color}
            badgeContent={badgeContent}
            container
            size="xs"
          />
        );
      },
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
        <GridActionsCellItem
          key={`${params.row.id}-delete`}
          showInMenu
          icon={<Iconify icon="solar:trash-bin-trash-bold" />}
          label="Delete"
          onClick={() => handleDeleteRow(params.row.reservationId)}
          sx={{ color: 'error.main' }}
        />,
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
        <ListActionHeader title="New reservation" clickAddHandler={clickAddHandler} />

        <Card>
          <DataGrid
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
              noRowsOverlay: () => <EmptyContent title="No completed reservations" />,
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

export default ListCompleted;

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
          {!!selectedRowIds.length && (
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
          <GridToolbarExport />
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