/* eslint-disable react/prop-types */


import { useState, useEffect, useMemo, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";


import CrudService from "services/cruds-service";
import { useConfirmDelete } from 'hooks/use-confirm-delete';
import { AbilityContext } from "Can";
import { useAbility } from "@casl/react";
import { format } from 'date-fns';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';


import { Card, Box, Button, Tooltip, IconButton, Stack } from "@mui/material";
import { Label } from 'components/label';

import SoftAlert from "components/SoftAlert";
import SoftBadge from "components/SoftBadge";


import DeleteIcon from "@mui/icons-material/Delete";
import MuiIcon from "@mui/material/Icon";
import { whatsappNumber } from "admin/reservation/all/detail-reservation/components/RenterInfoCard";
import EditIcon from "@mui/icons-material/Edit";
import ViewIcon from "@mui/icons-material/Visibility";

import { useSetState } from 'hooks/use-set-state';

import ListActionHeader from "admin/components/ListActionHeader";
import SoftButton from "components/SoftButton";
import { downloadCsv, exportFormat, todayStamp } from "utils/export-csv";
import { formatMAD } from "admin/listing/all/product-price-sample";

import SoftBox from "components/SoftBox";

import SoftTypography from "components/SoftTypography";

import { toast } from 'components/snackbar';
import { Iconify } from 'components/iconify';
import { EmptyContent } from 'components/empty-content';
import { ConfirmDialog } from 'components/custom-dialog';


// Soft UI Dashboard PRO React example components
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";


import TableSkeleton from "examples/Tables/DataTable/TableSkeleton";

import {
  gridClasses,
  GridActionsCellItem,
  GridToolbarContainer,
  GridToolbarQuickFilter,
  GridToolbarFilterButton,
  GridToolbarColumnsButton,
} from '@mui/x-data-grid';
import ResponsiveDataGrid from 'components/ResponsiveDataGrid';



import { ProductTableToolbar } from 'admin/listing/all/product-table-toolbar';
import { ProductTableFiltersResult } from 'admin/listing/all/product-table-filters-result';
import {
  RenderCellStock,
  RenderCellPublish,
  RenderCellProduct,
  RenderCellCustomer,

  RenderCellCreatedAt,
} from 'admin/listing/all/product-table-row';



const PRODUCT_STOCK_OPTIONS = [
  { value: 'in stock', label: 'In stock' },
  { value: 'low stock', label: 'Low stock' },
  { value: 'out of stock', label: 'Out of stock' },
];

const PUBLISH_OPTIONS = [
  { value: 'published', label: 'Published' },
  { value: 'draft', label: 'Draft' },
];

const HIDE_COLUMNS = { category: false };

const HIDE_COLUMNS_TOGGLABLE = ['category', 'actions'];



function ListCustomer() {
  const { t, i18n } = useTranslation();

  let { state } = useLocation();
  
  const navigate = useNavigate();




  // Delete on the server (it used to only hide the row): see hooks/use-confirm-delete.
  const remove = useConfirmDelete({
    run: (id) => CrudService.deleteCustomer(id),
    queryKey: ['customers'],
    title: 'Delete customers?',
    content: 'Selected: {{count}}. They leave your customer list. Their bookings are kept, and a customer who books again comes back.',
    confirmLabel: 'Delete',
    successText: 'Deleted: {{count}}',
    errorText: 'Could not delete: {{count}}',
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




    // Use React Query to fetch data
    const { data: listingsData, isLoading, error } = useQuery({
      queryKey: ['customers'],
      queryFn: () => CrudService.getCustomers(),
      onError: (error) => {
        console.error('Failed to fetch customers:', error);
      },
    });




    useEffect(() => {
      if (listingsData?.data?.length) {
        const transformedData = listingsData.data.map((row, index) => ({
          id: index + 1, // Assign consecutive IDs starting from 1
          listingId: row.id, // Keep the original listing ID
          title: row.attributes.title,
          price: row.attributes.price,
          status: row.attributes.status,
          createdAt: row.attributes.created_at,
          name: row.attributes.name,
          phone: row.attributes.phone,

          email: row.attributes.email,


          picture: row.attributes.picture,
          // from the server: bookings and revenue per customer (Revenue used to be empty)
          bookings: row.attributes.bookings ?? 0,
          revenue: row.attributes.revenue ?? 0,
          lastBooking: row.attributes.last_booking,
        }));
    
        setTableData(transformedData);
      }
    }, [listingsData]);
    
    
  
   




  const canReset = filters.state.publish.length > 0 || filters.state.stock.length > 0;

  const dataFiltered = applyFilter({ inputData: tableData, filters: filters.state });

  // "Export (Excel)": the customer list with contact details, bookings and revenue
  // (e.g. for a mailing list or accounting). The table's own export was hidden on phones.
  const exportCustomers = () => {
    const f = exportFormat(i18n.language);
    const rows = (listingsData?.data || []).map(({ attributes: a = {} }) => [
      a.name || `${a.first_name || ''} ${a.last_name || ''}`.trim(),
      f.phone(a.phone),
      a.email,
      a.nationality,
      a.city,
      a.country,
      a.bookings ?? 0,
      f.number(a.revenue ?? 0),
      f.date(a.last_booking, false),
      f.date(a.created_at, false),
    ]);
    if (!rows.length) {
      toast.info(t('No customers to export'));
      return;
    }
    downloadCsv(
      `rents-customers-${todayStamp()}.csv`,
      [t('Full Name'), t('Phone Number'), t('Email'), t('Nationality'), t('City'), t('Country'), t('Bookings'), t('Revenue (MAD)'), t('Last booking'), t('Customer since')],
      rows,
      f.separator
    );
  };

  const handleDeleteRow = remove.ask;


  const handleEditRow = useCallback((id) => navigate(`/customer/detail-customer/${id}`), [navigate]);


  const handleViewRow = useCallback((id) => navigate(`/customer/detail-customer/${id}`), [navigate]);


  const CustomToolbarCallback = useCallback(
    () => (
      <CustomToolbar
        filters={filters}
        canReset={canReset}
        selectedRowIds={selectedRowIds}
        setFilterButtonEl={setFilterButtonEl}
        filteredResults={dataFiltered.length}
        onOpenConfirmDeleteRows={() =>
          // Row ids here are display numbers (index + 1); the server needs the real ids.
          remove.ask(tableData.filter((row) => selectedRowIds.includes(row.id)).map((row) => row.listingId))
        }
      />
    ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [filters.state, selectedRowIds, tableData]
  );

  const columns = [



    {
      field: 'name',
      headerName: 'Customer',
      flex: 1,
      minWidth: 220,
      hideable: false,
      renderCell: (params) => (
        <RenderCellCustomer params={params} onViewRow={() => handleViewRow(params.row.listingId)} />
      ),
    },
 


    {
      field: 'bookings',
      headerName: 'Bookings',
      width: 100,
      type: 'number',
      align: 'left',
      headerAlign: 'left',
    },


    {
      field: 'phone',
      headerName: 'Phone',
      width: 150,
      // Tap to call (phones): the number was plain text. stopPropagation: the card itself opens
      // the customer.
      renderCell: (params) =>
        params.value ? (
          <a
            href={`tel:${String(params.value).replace(/[^\d+]/g, "")}`}
            onClick={(e) => e.stopPropagation()}
            style={{ color: "#17c1e8", fontWeight: 600, textDecoration: "none" }}
          >
            {params.value}
          </a>
        ) : (
          "—"
        ),

    },
    
   
   


    {
      field: 'revenue',
      headerName: 'Revenue',
      width: 140,
      type: 'number',
      align: 'left',
      headerAlign: 'left',
      renderCell: (params) => formatMAD(Math.round(Number(params.value) || 0), i18n.language), // portal language, not the browser's
    },


    


    

    
    {
      field: 'createdAt',
      headerName: 'Created at',
      width: 160,
      renderCell: (params) => <RenderCellCreatedAt params={params} />,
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
        // Book again / contact, without opening the customer first
        <GridActionsCellItem
          key={`${params.row.id}-book`}
          showInMenu
          icon={<MuiIcon fontSize="small">event</MuiIcon>}
          label={t("New booking")}
          onClick={() => {
            const customer = (listingsData?.data || []).find((r) => String(r.id) === String(params.row.listingId))?.attributes;
            navigate("/reservation/create-reservation", { state: { customer } });
          }}
        />,
        ...(whatsappNumber(params.row.phone)
          ? [
              <GridActionsCellItem
                key={`${params.row.id}-wa`}
                showInMenu
                icon={<MuiIcon fontSize="small">chat</MuiIcon>}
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
                sx={{ color: "#128C7E" }}
              />,
              <GridActionsCellItem
                key={`${params.row.id}-call`}
                showInMenu
                icon={<MuiIcon fontSize="small">call</MuiIcon>}
                label={t("Call")}
                onClick={() => {
                  window.location.href = `tel:${params.row.phone}`;
                }}
              />,
            ]
          : []),
        <GridActionsCellItem
          key={`${params.row.id}-view`} 

          showInMenu
          icon={<Iconify icon="solar:eye-bold" />}
          label={t("View")}
          onClick={() => handleViewRow(params.row.listingId)}
        />,
        <GridActionsCellItem

          key={`${params.row.id}-edit`} 

          showInMenu
          icon={<Iconify icon="solar:pen-bold" />}
          label={t("Edit")}
          onClick={() => handleEditRow(params.row.listingId)}
        />,
        <GridActionsCellItem

          key={`${params.row.id}-delete`} 

          showInMenu
          icon={<Iconify icon="solar:trash-bin-trash-bold" />}
          label={t("Delete")}
          onClick={() => {
            handleDeleteRow(params.row.listingId);
          }}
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

 




  const clickOpenHandler = (category, url, city) => {
    
   
    // Build the full URL based on category
    const baseUrl = category === 'services'
      ? `en/${city}/${url}`
      : category === 'jobs'
      ? `en/${city}/${url}`
      : `en/${city}/${category}/${url}`; // Default URL for other categories
    
      window.open(`https://rents.ma/${baseUrl}`, '_blank'); 
  };
  
  

  
 

  
    
  const clickAddHandler = () => {
    navigate("/customer/create-customer");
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
        title="New customer"
        clickAddHandler={clickAddHandler}
        heading={t('Customers')}
        subheading={tableData.length ? t('{{count}} customers', { count: tableData.length }) : null}
        extra={
          <SoftButton variant="outlined" color="info" onClick={exportCustomers} disabled={isLoading || !tableData.length} startIcon={<Iconify icon="solar:export-bold" />}>
            {t('Export (Excel)')}
          </SoftButton>
        }
      />


          
            <Card sx={{ height: "100%" }}>

              {remove.dialog}
              <ResponsiveDataGrid
            onCardClick={(row) => handleViewRow(row.listingId)}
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
                      title="No customers yet"
                      description="Travellers who book with you are added here automatically, with their contact details."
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
                  
                  fontSize: '14px',
  
                  [`& .${gridClasses.cell}`]: { alignItems: 'center', display: 'inline-flex',  },

                        // Override the problematic width on the input element with class "css-1sltude"
                    "& .css-1sltude": {
                      width: "auto !important",
                    },
                    // Override the problematic width on the select container element
                    "& .css-1cdw6bk-MuiInputBase-root-MuiTablePagination-select": {
                      width: "auto !important",
                    },
  
                    '& .MuiButtonBase-root.MuiButton-root': {
                      color: 'black', // Set button color to black
                    },
                
                  }}
              />
            </Card>

          
      </SoftBox>
    </>
  );
}

export default ListCustomer;




function CustomToolbar({
  filters,
  canReset,
  selectedRowIds,
  filteredResults,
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
                  {!!selectedRowIds.length && (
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
