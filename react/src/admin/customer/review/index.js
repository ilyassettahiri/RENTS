/* eslint-disable react/prop-types */


import { useState, useEffect, useMemo, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";


import CrudService from "services/cruds-service";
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



function ListReview() {
  const { t } = useTranslation();

  let { state } = useLocation();
  
  const navigate = useNavigate();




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
      queryKey: ['reviews'],
      queryFn: () => CrudService.getReviews(),
      onError: (error) => {
        console.error('Failed to fetch reviews:', error);
      },
    });




    useEffect(() => {
      if (listingsData?.data?.length) {
        const transformedData = listingsData.data.map((row, index) => ({
          id: index + 1, // Assign consecutive IDs starting from 1
          listingId: row.id, // Keep the original listing ID
          // the server sends listing_title / listing_picture (title / picture were always empty,
          // so the Listing column showed no name and a broken image)
          title: row.attributes.listing_title,
          category: row.attributes.listing_category,
          rating: row.attributes.rating,
          replied: Boolean(row.attributes.replied),
          status: row.attributes.status,
          createdAt: row.attributes.created_at,
          name: row.attributes.name,

          email: row.attributes.email,


          picture: row.attributes.listing_picture,
        }));
    
        setTableData(transformedData);
      }
    }, [listingsData]);
    
    
  
   




  const canReset = filters.state.publish.length > 0 || filters.state.stock.length > 0;

  const dataFiltered = applyFilter({ inputData: tableData, filters: filters.state });



  const handleEditRow = useCallback((id) => navigate(`/review/detail-review/${id}`), [navigate]);


  const handleViewRow = useCallback((id) => navigate(`/review/detail-review/${id}`), [navigate]);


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
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [filters.state, selectedRowIds]
  );

  const columns = [



    


    {
      field: 'name',
      headerName: 'Customer',
      flex: 1,
      minWidth: 200,
      hideable: false,
      renderCell: (params) => (
        <RenderCellCustomer params={params} onViewRow={() => handleViewRow(params.row.listingId)} />
      ),
    },
 


    
    {
      field: 'status',
      headerName: 'Status',
      width: 140,
      renderCell: (params) => {
        let color = 'default';
        let badgeContent = params.value || '-';
    
        // Dynamically set color and badgeContent based on status value
        // reviews.status: published / hidden / archived (the old checks for active / draft
        // matched nothing, so every row said "unknown")
        if (params.value === 'published') {
          color = 'success';
          badgeContent = t('Published');
        } else if (params.value === 'hidden') {
          color = 'secondary';
          badgeContent = t('Hidden');
        } else if (params.value === 'archived') {
          color = 'secondary';
          badgeContent = t('Archived');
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
      field: 'rating',
      headerName: 'Rating',
      width: 100,
      renderCell: (params) => (
        <SoftTypography variant="button" fontWeight="medium">
          <span style={{ color: '#f59e0b' }}>★</span> {Number(params.value || 0).toFixed(1)}
        </SoftTypography>
      ),
    },

    // Public reply: a reply shows customers the seller cares (and answers criticism)
    {
      field: 'replied',
      headerName: 'Your reply',
      width: 140,
      renderCell: (params) => (
        <SoftBadge
          variant="contained"
          color={params.value ? 'success' : params.row.status === 'published' ? 'warning' : 'secondary'}
          badgeContent={params.value ? t('Replied') : t('Needs reply')}
          container
          size="xs"
        />
      ),
    },

    


    {
      field: 'title',
      headerName: 'Listing',
      flex: 1,
      minWidth: 200,
      hideable: false,
      renderCell: (params) => (
        <RenderCellProduct params={params} onViewRow={() => handleViewRow(params.row.listingId)} />
      ),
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
        {/* Title and average (the page had none) */}
        <SoftBox mb={3}>
          <SoftTypography variant="h4" fontWeight="bold" lineHeight={1.2}>
            {t("Reviews")}
          </SoftTypography>
          <SoftTypography variant="button" color="text" fontWeight="regular">
            {tableData.length
              ? t("{{count}} reviews · average {{avg}} / 5", {
                  count: tableData.length,
                  avg: (tableData.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) / tableData.length).toFixed(1),
                })
              : t("What customers say about their rentals on rents.ma.")}
            {(() => {
              const waiting = tableData.filter((r) => !r.replied && r.status === 'published').length;
              return waiting > 0 ? (
                <SoftTypography component="span" variant="button" color="warning" fontWeight="bold">
                  {" · "}{t("{{count}} waiting for your reply", { count: waiting })}
                </SoftTypography>
              ) : null;
            })()}
          </SoftTypography>
        </SoftBox>

      {/* (A "New Customer" button used to sit here: reviews are written by customers.) */}


          
            <Card>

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
                      icon="star_outline"
                      title="No reviews yet"
                      description="When you mark a booking completed, the customer gets an email inviting them to review your listing on rents.ma. You can also send the WhatsApp “Thank you” message from the booking."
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

export default ListReview;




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
