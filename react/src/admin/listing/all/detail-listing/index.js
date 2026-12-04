/* eslint-disable react/prop-types */

import { useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { format, isValid } from "date-fns";

// @mui material components
import Grid from "@mui/material/Grid";
import Card from "@mui/material/Card";
import CircularProgress from "@mui/material/CircularProgress";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Avatar from "@mui/material/Avatar";
import Divider from "@mui/material/Divider";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";

// @mui icons
import PhoneOutlinedIcon from "@mui/icons-material/PhoneOutlined";
import CalendarTodayOutlinedIcon from "@mui/icons-material/CalendarTodayOutlined";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import EventNoteIcon from "@mui/icons-material/EventNote";

// Soft UI Dashboard PRO React components
import SoftBox from "components/SoftBox";
import SoftTypography from "components/SoftTypography";
import SoftBadge from "components/SoftBadge";

// Application Services & Customs
import CrudService from "services/cruds-service";
import publicListingUrl from "utils/public-listing-url";
import EventCalendar from "examples/Calendar";
import { ListingDetailsToolbar } from "admin/components/ListingDetailsToolbar/ListingDetailsToolbar";

/**
 * Shared Status-to-Badge/Theme Mapping for Rental Workflow
 */
const STATUS_CONFIG = {
  active: { color: "success", hex: "#2dce89", label: "Active" },
  starting_today: { color: "primary", hex: "#5e72e4", label: "Starting Today" },
  ending_today: { color: "warning", hex: "#fb6340", label: "Ending Today" },
  overdue: { color: "error", hex: "#f5365c", label: "Overdue" },
  pending: { color: "warning", hex: "#fb6340", label: "Pending" },
  upcoming: { color: "info", hex: "#11cdef", label: "Upcoming" },
  completed: { color: "secondary", hex: "#8392ab", label: "Completed" },
  canceled: { color: "dark", hex: "#344767", label: "Canceled" },
  cancelled: { color: "dark", hex: "#344767", label: "Canceled" }, // defensive fallback
  rejected: { color: "error", hex: "#f5365c", label: "Rejected" },
};

/**
 * Modern Reservation Card List Replacement
 */
function ReservationListCard({ reservations = [] }) {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const sortedReservations = useMemo(() => {
    return [...reservations].sort((a, b) => {
      const dateA = new Date(a.reservationstart || a.start || 0);
      const dateB = new Date(b.reservationstart || b.start || 0);
      return dateB - dateA;
    });
  }, [reservations]);

  const formatDateStr = (dateVal) => {
    if (!dateVal) return "N/A";
    const parsed = typeof dateVal === "string" ? new Date(dateVal) : dateVal;
    return isValid(parsed) ? format(parsed, "d MMM yyyy") : "N/A";
  };

  return (
    <Card
      sx={{
        p: 3,
        borderRadius: "1rem",
        boxShadow: "0 4px 20px rgba(0, 0, 0, 0.05)",
        height: "100%",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Header */}
      <SoftBox display="flex" justifyContent="space-between" alignItems="center" mb={1}>
        <SoftBox display="flex" alignItems="center" gap={1.5}>
          <SoftBox
            display="flex"
            alignItems="center"
            justifyContent="center"
            sx={{
              width: 38,
              height: 38,
              borderRadius: "0.75rem",
              bgcolor: "rgba(2, 132, 199, 0.1)",
              color: "#0284c7",
            }}
          >
            <EventNoteIcon fontSize="small" />
          </SoftBox>
          <SoftBox>
            <SoftTypography variant="h6" fontWeight="bold" color="dark">
              {t("Reservations")}
            </SoftTypography>
            <SoftTypography variant="caption" color="text" fontWeight="regular">
              {reservations.length} {t("total records")}
            </SoftTypography>
          </SoftBox>
        </SoftBox>
      </SoftBox>

      <Divider sx={{ my: 2 }} />

      {/* Reservation Items Stack */}
      <SoftBox
        sx={{
          flexGrow: 1,
          maxHeight: "560px",
          overflowY: "auto",
          pr: 0.5,
          "&::-webkit-scrollbar": { width: "4px" },
          "&::-webkit-scrollbar-thumb": {
            bgcolor: "#cbd5e1",
            borderRadius: "4px",
          },
        }}
      >
        {sortedReservations.length === 0 ? (
          <SoftBox textAlign="center" py={5}>
            <SoftTypography variant="button" color="text" fontWeight="regular">
              {t("No reservations found for this listing.")}
            </SoftTypography>
          </SoftBox>
        ) : (
          <Stack spacing={1.5}>
            {sortedReservations.map((res, index) => {
              const statusKey = res.status?.toLowerCase() || "pending";
              const statusInfo = STATUS_CONFIG[statusKey] || STATUS_CONFIG.pending;
              const guestInitial = (res.name || "G").charAt(0).toUpperCase();

              return (
                <SoftBox
                  key={res.id || index}
                  sx={{
                    p: 2,
                    borderRadius: "0.75rem",
                    bgcolor: "#f8fafc",
                    border: "1px solid #f1f5f9",
                    transition: "all 0.2s ease-in-out",
                    "&:hover": {
                      bgcolor: "#ffffff",
                      boxShadow: "0 4px 12px rgba(0, 0, 0, 0.06)",
                      borderColor: "#e2e8f0",
                      transform: "translateY(-2px)",
                    },
                  }}
                >
                  {/* Top Row: Guest & Status */}
                  <SoftBox display="flex" justifyContent="space-between" alignItems="flex-start" mb={1.5}>
                    <Stack direction="row" spacing={1.5} alignItems="center">
                      <Avatar
                        sx={{
                          width: 36,
                          height: 36,
                          bgcolor: "#e2e8f0",
                          color: "#334155",
                          fontSize: "0.875rem",
                          fontWeight: "bold",
                        }}
                      >
                        {guestInitial}
                      </Avatar>
                      <SoftBox>
                        <SoftTypography variant="button" fontWeight="bold" color="dark" display="block">
                          {res.name || t("Guest")}
                        </SoftTypography>
                        {res.phone && (
                          <SoftBox display="flex" alignItems="center" gap={0.5}>
                            <PhoneOutlinedIcon sx={{ fontSize: "12px", color: "#64748b" }} />
                            <SoftTypography variant="caption" color="text">
                              {res.phone}
                            </SoftTypography>
                          </SoftBox>
                        )}
                      </SoftBox>
                    </Stack>

                    <SoftBadge
                      variant="contained"
                      badgeContent={t(statusKey.replace(/_/g, " "))}
                      color={statusInfo.color}
                      size="xs"
                      container
                    />
                  </SoftBox>

                  {/* Bottom Row: Date Range & Action */}
                  <SoftBox
                    display="flex"
                    alignItems="center"
                    justifyContent="space-between"
                    pt={1}
                    sx={{ borderTop: "1px dashed #e2e8f0" }}
                  >
                    <SoftBox display="flex" alignItems="center" gap={0.8}>
                      <CalendarTodayOutlinedIcon sx={{ fontSize: "13px", color: "#64748b" }} />
                      <SoftTypography variant="caption" fontWeight="medium" color="text">
                        {formatDateStr(res.reservationstart || res.start)} — {formatDateStr(res.reservationsend || res.end)}
                      </SoftTypography>
                    </SoftBox>

                    {res.id && (
                      <Tooltip title={t("View Details")}>
                        <IconButton
                          size="small"
                          onClick={() => navigate(`/reservation/detail-reservation/${res.id}`)}
                          sx={{
                            color: "#64748b",
                            "&:hover": { color: "#0284c7", bgcolor: "rgba(2, 132, 199, 0.08)" },
                          }}
                        >
                          <ChevronRightIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    )}
                  </SoftBox>
                </SoftBox>
              );
            })}
          </Stack>
        )}
      </SoftBox>
    </Card>
  );
}

function DetailListing() {
  const { t, i18n } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();

  // Fetch listing details and child reservations via React Query
  const { data: listingData, isLoading, error } = useQuery({
    queryKey: ["listingDetail", id],
    queryFn: () => CrudService.getDetailListing(id),
    enabled: !!id,
  });

  const data = listingData?.data?.attributes;
  // The detail endpoint has no city (needed for the rents.ma link): take it from the listings list
  const { data: allListings } = useQuery({ queryKey: ["listings"], queryFn: () => CrudService.getListings() });
  const listingCity = (allListings?.data || []).find((l) => String(l.id) === String(id))?.attributes?.city;

  // Memoize calendar events with stable theme tokens derived from full status config
  const calendarEvents = useMemo(() => {
    if (!data?.reservations) return [];

    return data.reservations.map((reservation) => {
      const statusKey = reservation.status?.toLowerCase() || "pending";
      const statusInfo = STATUS_CONFIG[statusKey] || STATUS_CONFIG.pending;

      return {
        id: String(reservation.id),
        title: `${reservation.name || "Guest"} (${reservation.phone || "N/A"})`,
        start: reservation.reservationstart || reservation.start,
        end: reservation.reservationsend || reservation.end,
        className: statusInfo.color,
        allDay: false,
      };
    });
  }, [data]);

  // Action Click Handlers
  const clickAddHandler = () => navigate("/listing/create-listing");
  const clickEditHandler = (listingId) => navigate(`/listing/edit-listing/${listingId}`);

  // Same address as the listings page (this one opened rents.ma/{category}/{url}: a 404)
  const clickOpenHandler = (cat, urlSlug) => {
    if (!urlSlug || !(data?.city || listingCity)) return;
    window.open(publicListingUrl({ category: cat, url: urlSlug, city: data?.city || listingCity, lang: i18n.language === "fr" ? "fr" : "en" }), "_blank", "noopener,noreferrer");
  };

  // Loading Shell State
  if (isLoading) {
    return (
      <SoftBox display="flex" justifyContent="center" alignItems="center" minHeight="50vh">
        <CircularProgress color="info" />
      </SoftBox>
    );
  }

  // Error State
  if (error || !data) {
    return (
      <SoftBox my={4} textAlign="center">
        <Card sx={{ p: 4, borderRadius: "1rem" }}>
          <SoftTypography variant="h6" color="error" fontWeight="medium">
            {t("Failed to load listing assets or resource was dropped.")}
          </SoftTypography>
        </Card>
      </SoftBox>
    );
  }

  const reservationCount = data.reservations?.length || 0;

  // Operational Legend Items for Calendar Header
  const legendItems = [
    { label: t("Active"), hex: STATUS_CONFIG.active.hex },
    { label: t("Today's Moves"), hex: STATUS_CONFIG.starting_today.hex },
    { label: t("Upcoming"), hex: STATUS_CONFIG.pending.hex },
    { label: t("Overdue"), hex: STATUS_CONFIG.overdue.hex },
    { label: t("Completed"), hex: STATUS_CONFIG.completed.hex },
    { label: t("Canceled"), hex: STATUS_CONFIG.canceled.hex },
  ];

  return (
    <SoftBox my={3}>
      <ListingDetailsToolbar
        backLink="/listing/all"
        listingNumber={id}
        createdAt={data?.created_at}
        status={data?.status || "pending"}
        title={data?.title || t("Untitled Listing")}
        picture={data?.picture || data?.image}
        clickAddHandler={clickAddHandler}
        clickEditHandler={() => clickEditHandler(id)}
        clickOpenHandler={() => clickOpenHandler(data?.category, data?.url)}
      />

      <Grid container spacing={3}>
        {/* 📅 Modern Main Schedule Core */}
        <Grid item xs={12} lg={8}>
          <Card
            sx={{
              p: 3,
              borderRadius: "1rem",
              boxShadow: "0 4px 20px rgba(0, 0, 0, 0.05)",
              height: "100%",
              display: "flex",
              flexDirection: "column",
            }}
          >
          

          {/* Header with Title & Interactive Legend Pills */}
          <SoftBox
            display="flex"
            flexDirection={{ xs: "column", lg: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", lg: "center" }}
            gap={2}
            mb={3}
            pb={2.5}
            sx={{ borderBottom: "1px solid #f1f5f9" }}
          >
            {/* Title & Counter Group */}
            <SoftBox display="flex" flexDirection="column">
              <SoftBox display="flex" alignItems="center" gap={1.5} mb={0.5}>
                <SoftTypography variant="h5" fontWeight="bold" color="dark" sx={{ letterSpacing: "-0.5px" }}>
                  {t("Reservation Matrix")}
                </SoftTypography>

                <SoftBox
                  sx={{
                    bgcolor: "#e0f2fe",
                    color: "#0284c7",
                    px: 1.5,
                    py: 0.4,
                    borderRadius: "20px",
                    fontSize: "0.75rem",
                    fontWeight: 700,
                    border: "1px solid rgba(2, 132, 199, 0.2)",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 0.5,
                  }}
                >
                  <Box sx={{ width: 6, height: 6, borderRadius: "50%", bgcolor: "#0284c7" }} />
                  {reservationCount} {reservationCount === 1 ? t("booking") : t("bookings")}
                </SoftBox>
              </SoftBox>

              <SoftTypography variant="caption" color="text" fontWeight="medium">
                {t("Live interactive availability and reservation schedule")}
              </SoftTypography>
            </SoftBox>

            
          </SoftBox>

            {/* Status Color Legend Bar */}
            <SoftBox
              display="flex"
              alignItems="center"
              gap={1}
              mb={3}
              flexWrap="wrap"
              sx={{
                bgcolor: "#f8fafc",
                p: 0.8,
                borderRadius: "0.85rem",
                border: "1px solid #e2e8f0",
                width: { xs: "100%", lg: "auto" },
              }}
            >
              {legendItems.map((item, index) => (
                <SoftBox
                  key={index}
                  display="flex"
                  alignItems="center"
                  gap={0.8}
                  sx={{
                    bgcolor: "#ffffff",
                    px: 1.2,
                    py: 0.5,
                    borderRadius: "0.6rem",
                    boxShadow: "0 1px 3px rgba(0, 0, 0, 0.04)",
                    border: "1px solid #f1f5f9",
                    transition: "transform 0.15s ease",
                    "&:hover": {
                      transform: "translateY(-1px)",
                      borderColor: "#cbd5e1",
                    },
                  }}
                >
                  <Box
                    sx={{
                      width: 7,
                      height: 7,
                      borderRadius: "50%",
                      bgcolor: item.hex,
                      boxShadow: `0 0 0 2px ${item.hex}33`,
                    }}
                  />
                  <SoftTypography
                    variant="caption"
                    fontWeight="bold"
                    color="dark"
                    sx={{ fontSize: "0.725rem", whiteSpace: "nowrap" }}
                  >
                    {item.label}
                  </SoftTypography>
                </SoftBox>
              ))}
            </SoftBox>

            {/* Custom Styled Calendar Box */}
            <SoftBox
              sx={{
                flexGrow: 1,
                "& .fc": {
                  fontFamily: "inherit",
                },
                "& .fc-toolbar": {
                  flexWrap: "wrap",
                  gap: 1,
                  mb: 2.5,
                },
                "& .fc-toolbar-title": {
                  fontSize: "1.125rem !important",
                  fontWeight: "700 !important",
                  color: "#344767",
                },
                "& .fc-button": {
                  borderRadius: "0.5rem !important",
                  textTransform: "capitalize",
                  fontWeight: "600 !important",
                  fontSize: "0.875rem !important",
                  boxShadow: "none !important",
                },
                "& .fc-theme-standard td, & .fc-theme-standard th": {
                  borderColor: "#f1f5f9 !important",
                },
                "& .fc-col-header-cell": {
                  bgcolor: "#f8fafc",
                  py: 1,
                },
                "& .fc-event": {
                  borderRadius: "0.375rem",
                  padding: "2px 4px",
                  fontSize: "0.75rem",
                  fontWeight: 600,
                  border: "none",
                  cursor: "pointer",
                  transition: "transform 0.15s ease-in-out",
                  "&:hover": {
                    transform: "scale(1.02)",
                  },
                },
              }}
            >
              <EventCalendar
                header={{ title: "", date: "" }}
                initialView="dayGridMonth"
                initialDate={new Date()}
                events={calendarEvents}
                // Same as the main reservations calendar: no times on the bars (rents.ma bookings
                // have none and showed "1a"), and a click opens the booking. Dragging used to move
                // a booking on screen without saving anything, so it is off.
                displayEventTime={false}
                eventClick={(info) => info.event.id && navigate(`/reservation/detail-reservation/${info.event.id}`)}
              />
            </SoftBox>
          </Card>
        </Grid>

        {/* 📋 Modern Reservation Sidebar Stack */}
        <Grid item xs={12} lg={4}>
          <ReservationListCard reservations={data.reservations || []} />
        </Grid>
      </Grid>
    </SoftBox>
  );
}

export default DetailListing;