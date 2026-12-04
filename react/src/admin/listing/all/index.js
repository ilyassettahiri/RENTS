/* eslint-disable react/prop-types */


import { useState, useEffect, useMemo, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";


import CrudService from "services/cruds-service";
import HttpService from "services/http.service";
import { useConfirmDelete } from 'hooks/use-confirm-delete';
import { AbilityContext } from "Can";
import { useAbility } from "@casl/react";
import { format } from 'date-fns';
import { useTranslation } from 'react-i18next';
import { useQuery, useQueryClient } from '@tanstack/react-query';


import { Card, Box, Button, Tooltip, IconButton, Stack } from "@mui/material";
import { Label } from 'components/label';

import SoftAlert from "components/SoftAlert";
import SoftBadge from "components/SoftBadge";


import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import ViewIcon from "@mui/icons-material/Visibility";

import { useSetState } from 'hooks/use-set-state';

import ListActionHeader from "admin/components/ListActionHeader";
import ListingTips from "admin/listing/all/ListingTips";
import publicListingUrl from "utils/public-listing-url";
import BulkPriceDialog from "admin/listing/all/BulkPriceDialog";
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



function ListListing() {
  const { t, i18n } = useTranslation();

  let { state } = useLocation();
  
  const navigate = useNavigate();




  // Delete on the server (it used to only hide the row): see hooks/use-confirm-delete.
  const remove = useConfirmDelete({
    run: (id) => CrudService.deleteListing(id),
    queryKey: ['listings'],
    title: 'Delete listings?',
    content: 'Selected: {{count}}. They disappear from your store and rents.ma. Their past bookings and reviews are kept.',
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
      queryKey: ['listings'],
      queryFn: () => CrudService.getListings(),
      onError: (error) => {
        console.error('Failed to fetch listings:', error);
      },
    });




    useEffect(() => {
      if (listingsData?.data?.length) {
        const transformedData = listingsData.data.map((row, index) => ({
          id: index + 1, // Assign consecutive IDs starting from 1
          listingId: row.id, // Keep the original listing ID
          title: row.attributes.title,
          price: row.attributes.price,
          per: row.attributes.per,
          weeklyPrice: row.attributes.weekly_price,
          monthlyPrice: row.attributes.monthly_price,
          status: row.attributes.status,
          createdAt: row.attributes.created_at,
          category: row.attributes.category,
          city: row.attributes.city,
          url: row.attributes.url,
         
          picture: row.attributes.picture,
        }));
    
        setTableData(transformedData);
      }
    }, [listingsData]);
    
    
  
   




  const canReset = filters.state.publish.length > 0 || filters.state.stock.length > 0;

  const dataFiltered = applyFilter({ inputData: tableData, filters: filters.state });

  const handleDeleteRow = remove.ask;


  const handleEditRow = useCallback((id) => navigate(`/listing/edit-listing/${id}`), [navigate]);


  const handleViewRow = useCallback((id) => navigate(`/listing/detail-listing/${id}`), [navigate]);

  // Pause / Activate (reversible, so no confirm). Public lists update within ~15 minutes
  // (server and page caches); bookings are refused straight away.
  const queryClient = useQueryClient();
  const setListingStatus = useCallback(
    async (id, status) => {
      try {
        await CrudService.updateListingStatus({ status }, id);
        toast.success(
          status === 'inactive'
            ? t('Listing paused: hidden from rents.ma and closed to bookings')
            : t('Listing active again: visible on rents.ma within a few minutes')
        );
      } catch (e) {
        toast.error(t('Could not change the listing status'));
      }
      queryClient.invalidateQueries({ queryKey: ['listings'] });
        queryClient.invalidateQueries({ queryKey: ['listing-tips'] });
    },
    [queryClient, t]
  );

  // Share: the listing's rents.ma link, through the phone's share sheet (WhatsApp, Instagram...)
  // or copied on a computer. Only for listings visible on rents.ma.
  const shareListing = useCallback(
    async (row) => {
      const link = publicListingUrl({ ...row, lang: i18n.language === 'fr' ? 'fr' : 'en' });
      if (navigator.share) {
        try {
          await navigator.share({ title: row.title, text: row.title, url: link });
          return;
        } catch (e) {
          if (e?.name === 'AbortError') return; // closed the share sheet
        }
      }
      try {
        await navigator.clipboard.writeText(link);
        toast.success(t('Link copied'), { description: link });
      } catch (e) {
        window.prompt(t('Copy this link'), link);
      }
    },
    [t, i18n.language]
  );

  // Duplicate: copies details, category fields and photos into a paused listing, then opens it
  const duplicateListing = useCallback(
    async (id) => {
      const pending = toast.loading(t('Duplicating...'));
      try {
        const res = await HttpService.post(`seller-listings/${id}/duplicate`);
        toast.success(t('Copy created (paused). Edit it, then activate it.'), { id: pending });
        queryClient.invalidateQueries({ queryKey: ['listings'] });
        queryClient.invalidateQueries({ queryKey: ['listing-tips'] });
        navigate(`/listing/edit-listing/${res?.data?.id}`);
      } catch (e) {
        toast.error(e?.message ? t(e.message) : t('The listing could not be duplicated.'), { id: pending });
      }
    },
    [queryClient, t, navigate]
  );

  // "Change prices" (ticked listings, or all)
  const [priceDialog, setPriceDialog] = useState(false);
  const selectedListingIds = tableData.filter((row) => selectedRowIds.includes(row.id)).map((row) => row.listingId);

  // Bulk Pause / Activate for the ticked rows (row ids are display numbers; the server needs
  // the real listing ids).
  const setSelectedStatus = useCallback(
    async (status) => {
      const ids = tableData.filter((row) => selectedRowIds.includes(row.id)).map((row) => row.listingId);
      if (!ids.length) return;
      const results = await Promise.allSettled(ids.map((id) => CrudService.updateListingStatus({ status }, id)));
      const done = results.filter((r) => r.status === 'fulfilled').length;
      const failed = results.length - done;
      if (done) {
        toast.success(
          status === 'inactive'
            ? t('Paused: {{count}} (hidden from rents.ma, closed to bookings)', { count: done })
            : t('Activated: {{count}} (visible on rents.ma within a few minutes)', { count: done })
        );
      }
      if (failed) toast.error(t('Could not change: {{count}}', { count: failed }));
      queryClient.invalidateQueries({ queryKey: ['listings'] });
        queryClient.invalidateQueries({ queryKey: ['listing-tips'] });
    },
    [tableData, selectedRowIds, queryClient, t]
  );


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
        onBulkStatus={setSelectedStatus}
      />
    ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [filters.state, selectedRowIds, tableData, setSelectedStatus]
  );

  const columns = [
    { field: 'category', headerName: 'Category', filterable: false },
    {
      field: 'name',
      headerName: 'Listing',
      flex: 1,
      minWidth: 300,
      hideable: false,
      renderCell: (params) => (
        <RenderCellProduct params={params} 
        onViewRow={() => navigate(`/listing/detail-listing/${params.row.listingId}`)} 

        
        />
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
      headerName: 'Price',
      width: 140,
      editable: true,
      renderCell: (params) => <RenderCellPrice params={params} />,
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
          

          onClick={() =>
            clickOpenHandler(
              params.row.category,  // Pass category
              params.row.url,       // Pass URL
              
              params.row.city        // Pass city
            )
          }

        />,
        <GridActionsCellItem

          key={`${params.row.id}-edit`} 

          showInMenu
          icon={<Iconify icon="solar:pen-bold" />}
          label={t("Edit")}
          onClick={() => handleEditRow(params.row.listingId)}
        />,
        ...(['active', 'rented'].includes(params.row.status) ? [
          <GridActionsCellItem
            key={`${params.row.id}-share`}
            showInMenu
            icon={<Iconify icon="solar:export-bold" />}
            label={t('Share')}
            onClick={() => shareListing(params.row)}
          />,
        ] : []),
        // Copy this listing (details + photos), paused, then open the copy in the editor
        <GridActionsCellItem
          key={`${params.row.id}-duplicate`}
          showInMenu
          icon={<Iconify icon="solar:import-bold" />}
          label={t("Duplicate")}
          onClick={() => duplicateListing(params.row.listingId)}
        />,
        // Pause hides the listing from rents.ma and stops bookings (its page says
        // "Currently unavailable"); Activate shows it again.
        params.row.status === 'active' || params.row.status === 'rented' ? (
          <GridActionsCellItem
            key={`${params.row.id}-pause`}
            showInMenu
            icon={<Iconify icon="solar:close-circle-bold" />}
            label={t("Pause listing")}
            onClick={() => setListingStatus(params.row.listingId, 'inactive')}
          />
        ) : (
          <GridActionsCellItem
            key={`${params.row.id}-activate`}
            showInMenu
            icon={<Iconify icon="solar:check-circle-bold" />}
            label={t("Activate listing")}
            onClick={() => setListingStatus(params.row.listingId, 'active')}
            sx={{ color: 'success.main' }}
          />
        ),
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
    window.open(publicListingUrl({ category, url, city }), '_blank');
  };
  
  

  
 

  
    
  const clickAddHandler = () => {
    navigate("/listing/create-listing");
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
        title="createListing"
        clickAddHandler={clickAddHandler}
        heading={t('Listings')}
        subheading={
          tableData.length
            ? t('{{count}} listings · {{live}} visible on rents.ma', {
                count: tableData.length,
                live: tableData.filter((r) => ['active', 'rented'].includes(r.status)).length,
              })
            : null
        }
        extra={
          tableData.length > 0 && (
            <SoftButton variant="outlined" color="info" onClick={() => setPriceDialog(true)} startIcon={<Iconify icon="solar:pen-bold" />}>
              {selectedListingIds.length ? t("Change prices ({{count}})", { count: selectedListingIds.length }) : t("Change prices")}
            </SoftButton>
          )
        }
      />
      <BulkPriceDialog
        open={priceDialog}
        onClose={() => setPriceDialog(false)}
        listings={tableData}
        selectedIds={selectedListingIds}
      />

      <ListingTips />

      {/* A company with no listings yet saw an empty table saying "No data"; it now gets the
          next step (this is the first page many companies open after approval). */}
      {!isLoading && !error && tableData.length === 0 ? (
        <Card sx={{ py: 6 }}>
          <EmptyContent
            icon="add_business"
            title="No listings yet"
            description="Create your first listing: a vehicle, equipment or an activity, with its photos and price. Once it is active, travellers can find it on rents.ma and book it."
            action={
              <SoftButton variant="gradient" color="info" onClick={() => navigate("/listing/create-listing")}>
                {t("Create your first listing")}
              </SoftButton>
            }
          />
        </Card>
      ) : (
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
                  
                  noRowsOverlay: () => <EmptyContent />,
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
      )}
      </SoftBox>
    </>
  );
}

export default ListListing;




function CustomToolbar({
  filters,
  canReset,
  selectedRowIds,
  filteredResults,
  setFilterButtonEl,
  onOpenConfirmDeleteRows,
  onBulkStatus,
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
                  {!!selectedRowIds.length && onBulkStatus && (
                    <>
                      <Button
                        size="small"
                        color="inherit"
                        startIcon={<Iconify icon="solar:close-circle-bold" />}
                        onClick={() => onBulkStatus('inactive')}
                      >
                        {t('Pause')} ({selectedRowIds.length})
                      </Button>
                      <Button
                        size="small"
                        color="success"
                        startIcon={<Iconify icon="solar:check-circle-bold" />}
                        onClick={() => onBulkStatus('active')}
                      >
                        {t('Activate')} ({selectedRowIds.length})
                      </Button>
                    </>
                  )}
                  {!!selectedRowIds.length && (
                    <Button
                      size="small"
                      color="error"
                      startIcon={<Iconify icon="solar:trash-bin-trash-bold" />}
                      onClick={onOpenConfirmDeleteRows}
                    >
                      {t('Delete')} ({selectedRowIds.length})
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

export { publicListingUrl };
