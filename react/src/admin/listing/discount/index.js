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
import EditIcon from "@mui/icons-material/Edit";
import ViewIcon from "@mui/icons-material/Visibility";

import { useSetState } from 'hooks/use-set-state';

import ListActionHeader from "admin/components/ListActionHeader";
import SoftButton from "components/SoftButton";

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
  GridToolbarExport,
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
  RenderCellPrice,
  RenderCellPublish,
  RenderCellProduct,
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



function ListDiscount() {
  const { t } = useTranslation();

  let { state } = useLocation();
  
  const navigate = useNavigate();




  // Delete on the server (it used to only hide the row): see hooks/use-confirm-delete.
  const remove = useConfirmDelete({
    run: (id) => CrudService.deleteDiscount(id),
    queryKey: ['discounts'],
    title: 'Delete discounts?',
    content: 'Selected: {{count}}. Listings using them go back to their normal price. This cannot be undone.',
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
      queryKey: ['discounts'],
      queryFn: () => CrudService.getDiscounts(),
      onError: (error) => {
        console.error('Failed to fetch discounts:', error);
      },
    });




    useEffect(() => {
      if (listingsData?.data?.length) {
        const transformedData = listingsData.data.map((row, index) => ({
          id: index + 1, // Assign consecutive IDs starting from 1
          listingId: row.id, // Keep the original listing ID
          type: row.attributes.type,
          applies: row.attributes.applies,
          status: row.attributes.status,
          code: row.attributes.code,
          percentage: row.attributes.discountvalue,
          createdAt: row.attributes.created_at,
        }));
    
        setTableData(transformedData);
      }
    }, [listingsData]);
    
    
  
   




  const canReset = filters.state.publish.length > 0 || filters.state.stock.length > 0;

  const dataFiltered = applyFilter({ inputData: tableData, filters: filters.state });

  const handleDeleteRow = remove.ask;


  const handleEditRow = useCallback((id) => navigate(`/discount/detail-discount/${id}`), [navigate]);


  const handleViewRow = useCallback((id) => navigate(`/discount/detail-discount/${id}`), [navigate]);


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
      field: 'code',
      headerName: 'Code',
      flex: 2,

    },
   
   
    {
      field: 'status',
      headerName: 'Status',
      flex: 2,
      renderCell: (params) => {
        let color = 'default';
        let badgeContent = 'unknown';
    
        // Dynamically set color and badgeContent based on status value
        if (params.value === 'active') {
          color = 'success';
          badgeContent = t('Active');
        } else if (params.value === 'draft') {
          color = 'warning';
          badgeContent = t('Draft');
        } else if (params.value === 'pending') {
          color = 'success';
          badgeContent = t('Pending');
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
      field: 'type',
      headerName: 'Type',
      flex: 2,
      renderCell: (params) => (params.value === 'percentage' ? t('Percentage') : params.value),

    },

    {
      field: 'createdAt',
      headerName: 'Created at',
      flex: 2,
      renderCell: (params) => <RenderCellCreatedAt params={params} />,
    },
    

    {
      type: 'actions',
      field: 'actions',
      headerName: 'Actions',
      align: 'right',
      headerAlign: 'right',
      flex: 1,
      sortable: false,
      filterable: false,
      disableColumnMenu: true,
      getActions: (params) => [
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
    navigate("/discount/create-discount");
  };

  return (
    <>
      {notification.value && (
        <SoftAlert color="info" my="20px">
          <SoftTypography variant="body2" color="white">
            {t(notification.text)}
          </SoftTypography>
        </SoftAlert>
      )}
      <SoftBox my={3}>

      <ListActionHeader
        title="Create a discount code"
        clickAddHandler={clickAddHandler}
        heading={t("Discount codes")}
        subheading={t("Codes customers type when booking on rents.ma to get a percentage off.")}
      />


          
            <Card>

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
                      icon="local_offer"
                      title="No discount codes yet"
                      description="Create a code (e.g. SUMMER10) and share it with customers on WhatsApp or Instagram."
                      action={
                        <SoftButton variant="gradient" color="info" size="small" onClick={clickAddHandler}>
                          {t("Create a discount code")}
                        </SoftButton>
                      }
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
                  
                  [`& .${gridClasses.cell}`]: { alignItems: 'center', display: 'inline-flex',  },

                  fontSize: '14px',
  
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

export default ListDiscount;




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
