/* eslint-disable react/prop-types */
import { useState, useMemo, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { format } from 'date-fns';
import IconButton from '@mui/material/IconButton';

// @mui material components
import Grid from "@mui/material/Grid";
import Card from "@mui/material/Card";
import Icon from "@mui/material/Icon";
import Divider from "@mui/material/Divider";
import Tooltip from "@mui/material/Tooltip";
import CircularProgress from "@mui/material/CircularProgress";

// Soft UI Dashboard PRO React components
import SoftBox from "components/SoftBox";
import SoftTypography from "components/SoftTypography";

// Soft UI Dashboard PRO React example components
import ProfileInfoCard from "examples/Cards/InfoCards/ProfileInfoCard";
import EventCalendar from "examples/Calendar";
import EditDialog from "admin/components/EditDialog";

// OrderDetails page components
import OrderInfo from "admin/reservation/all/detail-reservation/components/OrderInfo";
import PaymentDetails from "admin/reservation/all/detail-reservation/components/PaymentDetails";
import BillingInformation from "admin/reservation/all/detail-reservation/components/BillingInformation";
import OrderSummary from "admin/reservation/all/detail-reservation/components/OrderSummary";
import { OrderDetailsToolbar } from "admin/components/ReservationDetailsToolbar/OrderDetailsToolbar";

import CrudService from "services/cruds-service";

function DetailReservation() {
  const { t } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [localStatus, setLocalStatus] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const handleOpenDialog = () => setDialogOpen(true);
  const handleCloseDialog = () => setDialogOpen(false);

  // Fetch reservation data using React Query
  const { data: reservationData, isLoading, error } = useQuery({
    queryKey: ['reservation', id],
    queryFn: () => CrudService.getReservation(id),
    enabled: !!id,
  });

  const remoteData = reservationData?.data;

  // Track the status changes locally or sync from backend response
  useEffect(() => {
    if (remoteData?.attributes?.status) {
      setLocalStatus(remoteData.attributes.status);
    }
  }, [remoteData]);

  // Construct standard calendar timelines
  const calendarEvents = useMemo(() => {
    if (!remoteData?.attributes) return [];

    return [
      {
        title: `${remoteData.attributes.name} (${remoteData.attributes.title})`,
        start: remoteData.attributes.reservationstart,
        end: remoteData.attributes.reservationsend,
        className: localStatus === "active" ? "success" : localStatus === "completed" ? "info" : "warning",
      },
    ];
  }, [remoteData, localStatus]);

  // Calculate standard initial date for focus targeting
  const calendarInitialDate = useMemo(() => {
    if (remoteData?.attributes?.reservationstart) {
      return remoteData.attributes.reservationstart.split("T")[0];
    }
    return format(new Date(), "yyyy-MM-dd");
  }, [remoteData]);

  const handleStatusChange = async (newStatus) => {
    try {
      const payload = { status: newStatus };
      await CrudService.updateReservationStatus(payload, remoteData.id);
      
      // Update local view state instantly and invalidate query caches
      setLocalStatus(newStatus);
      queryClient.invalidateQueries(['reservation', id]);

      if (newStatus === "active") {
        navigate("/reservation/upcoming");
      } else if (newStatus === "pending") {
        navigate("/reservation/active");
      }
    } catch (err) {
      console.error(`Error updating reservation status to ${newStatus}:`, err);
    }
  };

  if (isLoading) {
    return (
      <SoftBox display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress color="info" />
      </SoftBox>
    );
  }

  if (error || !remoteData) {
    return (
      <SoftBox p={3}>
        <SoftTypography color="error" variant="h6">
          {t("Failed to load reservation details. Verifying context records.")}
        </SoftTypography>
      </SoftBox>
    );
  }

  return (
    <SoftBox my={3}>
      {/* 🛠️ Dynamic Action Toolbar Header */}
      <SoftBox mb={3}>
        <OrderDetailsToolbar
          backLink="/reservation/list"
          orderNumber={remoteData.id}
          createdAt={remoteData.attributes.created_at}
          status={localStatus || remoteData.attributes.status}
          onChangeStatus={handleStatusChange}
          statusOptions={[
            { value: 'pending', label: t('Pending') },
            { value: 'active', label: t('Active') },
            { value: 'completed', label: t('Completed') },
            { value: 'cancelled', label: t('Cancelled') }
          ]}
        />
      </SoftBox>

      <Grid container spacing={3}>
        {/* Left Side: Product Specifications & Billing Parameters */}
        <Grid item xs={12} lg={8}>
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Card sx={{ p: 3 }}>
                <SoftBox mb={3}>
                  <OrderInfo
                    title={remoteData.attributes.title}
                    picture={remoteData.attributes.picture}
                  />
                </SoftBox>
                <Divider />
                <SoftBox mt={3}>
                  <Grid container spacing={3}>
                    <Grid item xs={12} md={6}>
                      <PaymentDetails />
                      <SoftBox mt={3}>
                        <BillingInformation billing={remoteData.attributes} />
                      </SoftBox>
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <OrderSummary summary={remoteData.attributes} />
                    </Grid>
                  </Grid>
                </SoftBox>
              </Card>
            </Grid>

            {/* Availability Calendar (Hidden when status is pending) */}
            {localStatus !== "pending" && (
              <Grid item xs={12}>
                <Card sx={{ p: 2 }}>
                  <EventCalendar
                    initialView="dayGridMonth"
                    initialDate={calendarInitialDate}
                    events={calendarEvents}
                    selectable
                    editable
                  />
                </Card>
              </Grid>
            )}
          </Grid>
        </Grid>

        {/* Right Side: Client Profile Information Card */}
        <Grid item xs={12} lg={4}>
          <Card sx={{ overflow: "visible", height: "100%" }}>
            <SoftBox p={2} display="flex" justifyContent="space-between" alignItems="center">
              <SoftTypography variant="h6" fontWeight="medium" textTransform="capitalize">
                {t("Client Information")}
              </SoftTypography>
              <Tooltip title={t("Edit Information")} placement="top" onClick={handleOpenDialog}>
                <IconButton size="small" color="secondary">
                  <Icon>edit</Icon>
                </IconButton>
              </Tooltip>
            </SoftBox>
            <Divider sx={{ my: 0 }} />
            <SoftBox p={2}>
              <ProfileInfoCard
                info={{
                  fullName: remoteData.attributes.name,
                  mobile: remoteData.attributes.phone,
                  email: remoteData.attributes.email,
                  city: remoteData.attributes.city,
                  address: remoteData.attributes.address,
                }}
              />
            </SoftBox>
          </Card>
        </Grid>
      </Grid>

      <EditDialog onClose={handleCloseDialog} open={dialogOpen} />
    </SoftBox>
  );
}

export default DetailReservation;