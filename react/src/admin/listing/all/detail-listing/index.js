import { useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';

// @mui material components
import Grid from "@mui/material/Grid";
import Card from "@mui/material/Card";
import CircularProgress from "@mui/material/CircularProgress";

// Soft UI Dashboard PRO React components
import SoftBox from "components/SoftBox";
import SoftTypography from "components/SoftTypography";

// Application Services & Customs
import CrudService from "services/cruds-service";
import EventCalendar from "examples/Calendar";
import NextEvents from "admin/listing/all/detail-listing/components/NextEvents";
import { ListingDetailsToolbar } from "admin/components/ListingDetailsToolbar/ListingDetailsToolbar";

function DetailListing() {
  const { t } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();

  // Fetch listing details and child reservations via React Query
  const { data: listingData, isLoading, error } = useQuery({
    queryKey: ['listingDetail', id],
    queryFn: () => CrudService.getDetailListing(id),
    enabled: !!id,
  });

  const data = listingData?.data?.attributes;

  // Map backend reservation states to Soft UI theme badge tokens
  const themeColorMap = useMemo(() => ({
    pending: "warning",
    active: "success",
    completed: "info",
    cancelled: "error"
  }), []);

  // Memoize calendar events with stable theme tokens instead of random hex values
  const calendarEvents = useMemo(() => {
    if (!data?.reservations) return [];

    return data.reservations.map((reservation) => {
      const statusKey = reservation.status?.toLowerCase() || 'pending';
      return {
        title: `${reservation.name || 'Guest'} (${reservation.phone || 'N/A'})`,
        start: reservation.reservationstart || reservation.start,
        end: reservation.reservationsend || reservation.end,
        className: themeColorMap[statusKey] || "info",
        allDay: false
      };
    });
  }, [data, themeColorMap]);

  // Action Click Handlers
  const clickAddHandler = () => navigate("/listing/create-listing");
  const clickEditHandler = (listingId) => navigate(`/listing/edit-listing/${listingId}`);
  
  const clickOpenHandler = (cat, urlSlug) => {
    if (!urlSlug) return;
    const baseUrl = cat === 'services' 
      ? `https://rents.ma/service/${urlSlug}`
      : `https://rents.ma/${cat || 'listings'}/${urlSlug}`;
    window.open(baseUrl, '_blank');
  };

  // Loading Shell State
  if (isLoading) {
    return (
      <SoftBox display="flex" justifyContent="center" alignItems="center" minHeight="50vh">
        <CircularProgress color="info" />
      </SoftBox>
    );
  }

  // Error Error State
  if (error || !data) {
    return (
      <SoftBox my={4} textAlign="center">
        <Card sx={{ p: 4 }}>
          <SoftTypography variant="h6" color="error" fontWeight="medium">
            {t("Failed to load listing assets or resource was dropped.")}
          </SoftTypography>
        </Card>
      </SoftBox>
    );
  }

  return (
    <SoftBox my={3}>
      {/* Structural Management Navigation Bridge */}
      <ListingDetailsToolbar
        backLink="/reservation/list"
        listingNumber={id}
        createdAt={data?.created_at}
        status={data?.status || 'pending'}
        title={data?.title || t("Loading Asset...")}
        clickAddHandler={clickAddHandler}
        clickEditHandler={() => clickEditHandler(id)}
        clickOpenHandler={() => clickOpenHandler(data?.category, data?.url)}
        statusOptions={[
          { value: 'pending', label: t('Pending') },
          { value: 'active', label: t('Active') },
          { value: 'completed', label: t('Completed') },
          { value: 'cancelled', label: t('Cancelled') }
        ]}
      />

      <Grid container spacing={3} mt={1}>
        {/* Main Schedule Core */}
        <Grid item xs={12} lg={8}>
          <SoftBox height="100%">
            <EventCalendar
              header={{ title: t("Reservation Matrix Overview"), date: t("Live Inventory Timeline") }}
              initialView="dayGridMonth"
              initialDate={new Date()}
              events={calendarEvents}
              selectable
              editable
            />
          </SoftBox>
        </Grid>

        {/* Action Item Stack */}
        <Grid item xs={12} lg={4}>
          <SoftBox mb={3}>
            <NextEvents reservations={data.reservations || []} />
          </SoftBox>
        </Grid>
      </Grid>
    </SoftBox>
  );
}

export default DetailListing;