/* eslint-disable react/prop-types */
import { useState, useMemo, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { format, differenceInDays } from 'date-fns';

// @mui material components
import Grid from "@mui/material/Grid";
import Card from "@mui/material/Card";
import Icon from "@mui/material/Icon";
import Divider from "@mui/material/Divider";
import Tooltip from "@mui/material/Tooltip";
import IconButton from "@mui/material/IconButton";
import CircularProgress from "@mui/material/CircularProgress";

// Soft UI Dashboard PRO React components
import SoftBox from "components/SoftBox";
import SoftTypography from "components/SoftTypography";
import SoftBadge from "components/SoftBadge";

// Components
import EventCalendar from "examples/Calendar";
import EditReservationDialog from "admin/components/EditReservationDialog";

// Rental Specific Components
import ListingCard from "./components/ListingCard";
import RenterInfoCard from "./components/RenterInfoCard";
import BookingSummary from "./components/BookingSummary";
import { OrderDetailsToolbar } from "admin/components/ReservationDetailsToolbar/OrderDetailsToolbar";

import { ConfirmDialog } from "components/custom-dialog";
import { toast } from "components/snackbar";
import SoftButton from "components/SoftButton";
import CrudService from "services/cruds-service";
import { formatMAD } from "admin/listing/all/product-price-sample";
import HttpService from "services/http.service";
import printRentalSlip from "utils/print-rental-slip";
import { hasBookingTime } from "utils/booking-time";
import { startsOnSite } from "utils/booking-kind";

function DetailReservation() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams();
  const queryClient = useQueryClient();

  const [localStatus, setLocalStatus] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const handleOpenDialog = () => setDialogOpen(true);
  const handleCloseDialog = () => setDialogOpen(false);

  // Fetch reservation data
  const { data: reservationData, isLoading, error } = useQuery({
    queryKey: ['reservation', id],
    queryFn: () => CrudService.getReservation(id),
    enabled: !!id,
  });

  // The seller's store (name, phone, address, Patente) for the printed rental slip header
  const { data: storeData } = useQuery({
    queryKey: ['onlinestores'],
    queryFn: () => CrudService.getOnlinestores(),
  });
  const store = (Array.isArray(storeData?.data) ? storeData.data[0] : storeData?.data)?.attributes || {};

  const remoteData = reservationData?.data;
  const attributes = remoteData?.attributes || {};

  // Track status locally
  useEffect(() => {
    if (attributes?.status) {
      setLocalStatus(attributes.status);
    }
  }, [attributes]);

  // Compute duration in days
  const rentalDays = useMemo(() => {
    if (attributes.reservationstart && attributes.reservationsend) {
      const start = new Date(attributes.reservationstart);
      const end = new Date(attributes.reservationsend);
      const diff = differenceInDays(end, start);
      return diff > 0 ? diff : 1;
    }
    return 0;
  }, [attributes]);

  // Calendar Timeline
  const calendarEvents = useMemo(() => {
    if (!attributes?.reservationstart) return [];

    return [
      {
        title: `${attributes.name || 'Renter'} - ${attributes.title || 'Booking'}`,
        start: attributes.reservationstart,
        end: attributes.reservationsend,
        className: localStatus === "active" ? "success" : localStatus === "completed" ? "info" : "warning",
      },
    ];
  }, [attributes, localStatus]);

  const calendarInitialDate = useMemo(() => {
    if (attributes?.reservationstart) {
      return attributes.reservationstart.split("T")[0];
    }
    return format(new Date(), "yyyy-MM-dd");
  }, [attributes]);

  // Status buttons (Accept / Reject / Complete / Cancel). Before: Cancel and Reject acted on the
  // first click although they email the customer; Accept always set "active", even for a booking
  // starting next week; the page jumped to another list; errors only went to the console.
  const [pendingStatus, setPendingStatus] = useState(null);
  const [savingStatus, setSavingStatus] = useState(false);
  // "Returned" with money still due: the confirm shows the amount and can record the payment too
  const [alsoPaid, setAlsoPaid] = useState(false);
  const bookingTotal = Number(attributes.total) || 0;
  const stillDue = Math.max(0, bookingTotal - (Number(attributes.total_paid) || 0));

  const applyStatus = async (requested, exact = false) => {
    // Accepting a booking that hasn't started yet makes it "upcoming"; the hourly job
    // switches it to "active" on its start date. ("Picked up" passes exact: the customer took
    // the vehicle, maybe early.)
    const startsLater = attributes.reservationstart && new Date(attributes.reservationstart) > new Date();
    const newStatus = !exact && requested === "active" && startsLater ? "upcoming" : requested;
    setSavingStatus(true);
    try {
      if (newStatus === "completed" && alsoPaid && stillDue > 0) {
        await HttpService.patch(`seller-reservations/${remoteData.id}`, { total_paid: bookingTotal });
      }
      await CrudService.updateReservationStatus({ status: newStatus }, remoteData.id);
      setLocalStatus(newStatus);
      queryClient.invalidateQueries();
      toast.success(t("Reservation status updated"));
    } catch (err) {
      toast.error(err?.message ? t(err.message) : t("The status could not be changed. Please try again."));
    } finally {
      setSavingStatus(false);
      setPendingStatus(null);
      setAlsoPaid(false);
    }
  };

  // Ask first when the change emails the customer (cancel / reject) or ends the booking (complete)
  const handleStatusChange = (newStatus) => {
    if (newStatus === "picked_up") applyStatus("active", true);
    else if (["canceled", "rejected", "completed"].includes(newStatus)) setPendingStatus(newStatus);
    else applyStatus(newStatus);
  };

  const CONFIRM_TEXT = {
    canceled: {
      title: "Cancel this reservation?",
      content: "The customer will be emailed that their booking was canceled. The dates become free again.",
      button: "Cancel reservation",
      keep: "Keep reservation",
    },
    rejected: {
      title: "Reject this booking request?",
      content: "The customer will be emailed that their booking was rejected.",
      button: "Reject",
      keep: "Keep reservation",
    },
    completed: {
      title: "Rental returned?",
      content: "The rental is marked as completed and the listing can be booked again.",
      button: "Yes, returned",
      keep: "Not yet",
    },
  };
  // Activities, tours and services: nothing to return (they also complete by themselves the day after)
  const onSite = startsOnSite(attributes?.category);
  if (onSite) {
    CONFIRM_TEXT.completed = {
      title: "Mark this booking as completed?",
      content: "The booking is marked as completed and the customer is asked for a review.",
      button: "Yes, completed",
      keep: "Not yet",
    };
  }
  const confirm = pendingStatus ? CONFIRM_TEXT[pendingStatus] : null;

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'success';
      case 'completed': return 'info';
      case 'cancelled': return 'error';
      default: return 'warning';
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
          {t("Failed to load reservation details. Please refresh or try again.")}
        </SoftTypography>
      </SoftBox>
    );
  }

  return (
    <SoftBox my={3}>
      {/* 🛠️ Action Toolbar */}
      <SoftBox mb={3}>
        <OrderDetailsToolbar
          backLink="/reservation/all"
          orderNumber={`RES-${remoteData.id}`}
          createdAt={attributes.created_at}
          status={localStatus || attributes.status}
          onChangeStatus={handleStatusChange}
          onEdit={handleOpenDialog}
          onSite={onSite}
          onBookAgain={() =>
            navigate("/reservation/create-reservation", {
              state: {
                // same customer and vehicle; the seller picks the new dates
                customer: {
                  first_name: attributes.first_name || (attributes.name || "").split(" ")[0] || "",
                  last_name: attributes.last_name || (attributes.name || "").split(" ").slice(1).join(" "),
                  phone: attributes.phone || "",
                  email: attributes.email || "",
                  nationality: attributes.nationality || "",
                },
                booking: { listing_id: attributes.listing_id ? String(attributes.listing_id) : "" },
              },
            })
          }
          statusOptions={[
            { value: 'pending', label: t('Pending') },
            { value: 'active', label: t('Active') },
            { value: 'completed', label: t('Completed') },
            { value: 'cancelled', label: t('Cancelled') }
          ]}
        />
        {/* Printable slip for the handover: customer, vehicle, dates, paid / still due, signatures */}
        <SoftBox display="flex" justifyContent="flex-end" mt={1}>
          <SoftButton
            variant="outlined"
            color="dark"
            size="small"
            startIcon={<Icon>print</Icon>}
            onClick={() => {
              const ok = printRentalSlip({ id: remoteData.id, attributes, store, t, language: i18n.language, onSite });
              if (!ok) toast.error(t(onSite ? "Allow pop-ups for this site to print the booking slip." : "Allow pop-ups for this site to print the rental slip."));
            }}
          >
            {t(onSite ? "Print booking slip" : "Print rental slip")}
          </SoftButton>
        </SoftBox>
      </SoftBox>

      {/* 📅 Booking Quick Highlights Banner */}
      <Card sx={{ p: 2.5, mb: 3 }}>
        <Grid container spacing={4} alignItems="center">
          <Grid item xs={6} sm={3}>
            <SoftBox textAlign={{ xs: 'left', sm: 'center' }} >
              <SoftTypography variant="caption" color="text" textTransform="uppercase" fontWeight="bold" >
                {t(onSite ? 'Start' : 'Check-In')}
              </SoftTypography>
              <SoftTypography variant="h6" fontWeight="bold" color="info" sx={{ mt:1 }}>
                {attributes.reservationstart ? format(new Date(attributes.reservationstart), 'EEE d MMM yyyy') : '-'}
              </SoftTypography>
              <SoftTypography variant="button" fontWeight="medium" color="text" display="block">
                {hasBookingTime(attributes.reservationstart) ? format(new Date(attributes.reservationstart), 'HH:mm') : ''}
              </SoftTypography>
            </SoftBox>
          </Grid>

          <Grid item xs={6} sm={3}>
            <SoftBox textAlign={{ xs: 'left', sm: 'center' }}>
              <SoftTypography variant="caption" color="text" textTransform="uppercase" fontWeight="bold" >
                {t(onSite ? 'End' : 'Check-Out')}
              </SoftTypography>
              <SoftTypography variant="h6" fontWeight="bold" color="info" sx={{ mt:1 }}>
                {attributes.reservationsend ? format(new Date(attributes.reservationsend), 'EEE d MMM yyyy') : '-'}
              </SoftTypography>
              <SoftTypography variant="button" fontWeight="medium" color="text" display="block">
                {hasBookingTime(attributes.reservationsend) ? format(new Date(attributes.reservationsend), 'HH:mm') : ''}
              </SoftTypography>
            </SoftBox>
          </Grid>

          <Grid item xs={6} sm={3}>
            <SoftBox textAlign={{ xs: 'left', sm: 'center' }}>
              <SoftTypography variant="caption" color="text" textTransform="uppercase" fontWeight="bold" >
                {t('Duration')}
              </SoftTypography>
              <SoftTypography variant="h6" fontWeight="bold" color="info" sx={{ mt:1 }}>
                {t('dayCount', { count: rentalDays })}
              </SoftTypography>
              {/* Number of people chosen on the site: activities, tours, services (every rental
                  booking is sent as 1 person, so it only shows there when more were chosen) */}
              {Number(attributes.persons) > (onSite ? 0 : 1) && (
                <SoftTypography variant="button" fontWeight="medium" color="text" display="block">
                  {t('personCount', { count: Number(attributes.persons) })}
                </SoftTypography>
              )}
            </SoftBox>
          </Grid>

          <Grid item xs={6} sm={3}>
            <SoftBox textAlign={{ xs: 'left', sm: 'center' }}>
              <SoftTypography variant="caption" color="text" textTransform="uppercase" fontWeight="bold" > 
                {t('Booking Status')}
              </SoftTypography>
              <SoftBox mt={0.5} sx={{ mt:1 }}>
                <SoftBadge booking status={localStatus || attributes.status} />
              </SoftBox>
            </SoftBox>
          </Grid>
        </Grid>
      </Card>

      <Grid container spacing={3}>
        {/* Left Column: Rental Item & Pricing Breakdown. On phones it comes after the renter
            (call / WhatsApp is what companies need first; it sat under a full month calendar). */}
        <Grid item xs={12} lg={8} sx={{ order: { xs: 2, lg: 1 } }}>
          <Grid container spacing={3}>
            {/* Listing Details Card */}
            <Grid item xs={12}>
              <Card sx={{ p: 3 }}>
                <SoftTypography variant="h6" fontWeight="bold" mb={2}>
                  {t("Booked Listing")}
                </SoftTypography>
                
                <ListingCard 
                  title={attributes.title}
                  picture={attributes.picture}
                  category={attributes.category}
                  city={attributes.city}
                  price={attributes.price}
                  per={attributes.per}
                  currency={attributes.currency}
                />

                <Divider sx={{ my: 3 }} />

                {/* Financial Summary */}
                <BookingSummary 
                  summary={attributes}
                  rentalDays={rentalDays}
                  reservationId={remoteData?.id ?? attributes.id}
                />
              </Card>
            </Grid>

            {/* Calendar Block */}
            {/* Not on phones: a whole screen of month grid for one booking, whose dates are
                already at the top of the page */}
            {localStatus !== "pending" && (
              <Grid item xs={12} sx={{ display: { xs: "none", md: "block" } }}>
                <Card sx={{ p: 2 }}>
                  <SoftTypography variant="h6" fontWeight="bold" mb={2}>
                    {t("Booking Timeline")}
                  </SoftTypography>
                  <EventCalendar
                    initialView="dayGridMonth"
                    initialDate={calendarInitialDate}
                    events={calendarEvents}
                    selectable
                    editable={false}
                  />
                </Card>
              </Grid>
            )}
          </Grid>
        </Grid>

        



        {/* Right Column: Renter Profile (first on phones) */}
        <Grid item xs={12} lg={4} sx={{ order: { xs: 1, lg: 2 } }}>
          <Card sx={{ overflow: "visible", height: "100%" }}>
            <SoftBox p={2} display="flex" justifyContent="space-between" alignItems="center">
              <SoftTypography variant="h6" fontWeight="bold">
                {t("Customer details")}
              </SoftTypography>
              <Tooltip title={t("Edit reservation")} placement="top" onClick={handleOpenDialog}>
                <IconButton size="small" color="secondary">
                  <Icon>edit</Icon>
                </IconButton>
              </Tooltip>
            </SoftBox>
            <Divider sx={{ my: 0 }} />
            <SoftBox p={2}>
              <RenterInfoCard
                renter={{
                  name: attributes.name || `${attributes.first_name || ''} ${attributes.last_name || ''}`.trim(),
                  firstName: attributes.first_name,
                  lastName: attributes.last_name,
                  email: attributes.email,
                  phone: attributes.phone,
                  gender: attributes.gender,
                  age: attributes.age,
                  nationality: attributes.nationality,
                  address: attributes.address,
                  city: attributes.city,
                  zip: attributes.zip,
                  country: attributes.country,
                }}
                booking={remoteData ? { ...attributes, id: attributes.id ?? remoteData.id } : null}
                store={store}
              />
            </SoftBox>
          </Card>
        </Grid>








      </Grid>

      <ConfirmDialog
        open={Boolean(confirm)}
        onClose={() => !savingStatus && setPendingStatus(null)}
        title={confirm ? t(confirm.title) : ""}
        content={
          confirm ? (
            <>
              {t(confirm.content)}
              {pendingStatus === "completed" && stillDue > 0 && (
                <SoftBox mt={1.5} p={1.5} borderRadius="md" sx={{ bgcolor: "#fff7ed", border: "1px solid #fed7aa" }}>
                  <SoftTypography variant="button" fontWeight="bold" display="block" sx={{ color: "#9a3412" }}>
                    {t("Still to collect: {{amount}}", { amount: formatMAD(stillDue, i18n.language) })}
                  </SoftTypography>
                  <label style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 6, cursor: "pointer", fontSize: 14 }}>
                    <input type="checkbox" checked={alsoPaid} onChange={(e) => setAlsoPaid(e.target.checked)} />
                    {t("The customer paid it")}
                  </label>
                </SoftBox>
              )}
            </>
          ) : ""
        }
        cancelLabel={confirm ? t(confirm.keep) : ""}
        action={
          <SoftButton
            variant="gradient"
            color={pendingStatus === "completed" ? "info" : "error"}
            size="small"
            disabled={savingStatus}
            onClick={() => applyStatus(pendingStatus)}
          >
            {savingStatus ? t("Please wait...") : confirm ? t(confirm.button) : ""}
          </SoftButton>
        }
      />

      {/* Dates, price, amount paid, customer contact (the old dialog was a template that saved nothing) */}
      <EditReservationDialog
        open={dialogOpen}
        onClose={handleCloseDialog}
        reservationId={remoteData?.id}
        attributes={attributes}
      />
    </SoftBox>
  );
}

export default DetailReservation;