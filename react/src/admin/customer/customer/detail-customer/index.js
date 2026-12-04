/* eslint-disable react/prop-types */
import { useState, useEffect, useMemo, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useTranslation } from 'react-i18next';
import { formatMAD } from 'admin/listing/all/product-price-sample';
import { format } from 'date-fns';

// @mui material components
import Grid from "@mui/material/Grid";
import Card from "@mui/material/Card";
import Icon from "@mui/material/Icon";
import CircularProgress from "@mui/material/CircularProgress";
import Tooltip from "@mui/material/Tooltip";
import IconButton from "@mui/material/IconButton";
import Divider from "@mui/material/Divider";
import Box from "@mui/material/Box";
import AddIcon from "@mui/icons-material/Add";

// Soft UI Dashboard PRO React components
import SoftBox from "components/SoftBox";
import SoftTypography from "components/SoftTypography";
import SoftButton from "components/SoftButton";
import SoftBadge from "components/SoftBadge";
import SoftSelect from "components/SoftSelect";

// Example / Shared components
import EditCustomerDialog from "admin/components/EditCustomerDialog";
import { CustomerDetailsToolbar } from "admin/components/CustomerDetailsToolbar/CustomerDetailsToolbar";

import CrudService from "services/cruds-service";
import { whatsappNumber } from "admin/reservation/all/detail-reservation/components/RenterInfoCard";
import LISTING_PLACEHOLDER from "utils/listing-placeholder";

export default function DetailCustomer() {
  const { t, i18n } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();

  const [customer, setCustomer] = useState(null);
  const [reservations, setReservations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);

  const [selectedStatus, setSelectedStatus] = useState("");
  const [initialStatus, setInitialStatus] = useState("");
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  // Fetch Customer & Customer's Reservations
  const fetchCustomerData = useCallback(async () => {
    setIsLoading(true);
    try {
      // 1. Fetch Customer details
      const customerRes = await CrudService.getCustomer(id);
      const customerData = customerRes.data;
      setCustomer(customerData);

      const currentStatus = customerData?.attributes?.status || "active";
      setSelectedStatus(currentStatus);
      setInitialStatus(currentStatus);

      // 2. Fetch Customer's reservation history
      if (CrudService.getCustomerReservationsById) {
        const reservationsRes = await CrudService.getCustomerReservationsById(id);
        setReservations(reservationsRes.data || []);
      } else {
        // Fallback: fetch seller reservations and filter locally
        const allRes = await CrudService.getReservations();
        const rawList = allRes?.data || [];
        const customerEmail = customerData?.attributes?.email?.toLowerCase();

        // Match on the booking's customer link (sent as a relationship, not an attribute).
        // Only bookings without a link fall back to the same email. Matching on phone as
        // well counted other customers' bookings (people sharing a number) in this total.
        const linkedCustomerId = (item) =>
          item.relationships?.customer?.data?.id ?? item.attributes?.customer_id ?? null;
        const filtered = rawList.filter((item) => {
          const attrs = item.attributes || {};
          const linked = linkedCustomerId(item);
          if (linked !== null && linked !== undefined) return String(linked) === String(id);
          return Boolean(customerEmail && attrs.email?.toLowerCase() === customerEmail);
        });
        setReservations(filtered);
      }
    } catch (error) {
      console.error("Error loading customer profile:", error);
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (id) {
      fetchCustomerData();
    }
  }, [id, fetchCustomerData]);

  // Calculated Stats
  const metrics = useMemo(() => {
    if (!reservations.length) {
      return { totalBookings: 0, canceled: 0, activeRentals: 0, completedRentals: 0, totalSpent: 0 };
    }

    return reservations.reduce(
      (acc, item) => {
        const attrs = item.attributes || {};
        const status = (attrs.status || "").toLowerCase();
        const paid = parseFloat(attrs.total_paid || attrs.total || 0);

        // Same rules as the customers list: canceled / rejected bookings are not counted as
        // bookings and bring no revenue (the list said 14 bookings, this page said 16)
        if (["canceled", "cancelled", "rejected"].includes(status)) {
          acc.canceled += 1;
          return acc;
        }
        acc.totalBookings += 1;
        acc.totalSpent += paid;

        // vehicles out right now, including those due back today or late
        if (["active", "ending_today", "overdue"].includes(status)) acc.activeRentals += 1;
        if (status === "completed") acc.completedRentals += 1;

        return acc;
      },
      { totalBookings: 0, canceled: 0, activeRentals: 0, completedRentals: 0, totalSpent: 0 }
    );
  }, [reservations]);

  const handleOpenDialog = () => setDialogOpen(true);
  const handleCloseDialog = () => setDialogOpen(false);

  const handleStatusChange = (option) => {
    setSelectedStatus(option.value);
  };

  const handleSaveStatus = async () => {
    setIsUpdatingStatus(true);
    try {
      const payload = { status: selectedStatus };
      await CrudService.updateCustomerStatus(payload, id);
      setCustomer((prev) => ({
        ...prev,
        attributes: {
          ...prev.attributes,
          status: selectedStatus,
        },
      }));
      setInitialStatus(selectedStatus);
    } catch (error) {
      console.error(`Error updating customer status:`, error);
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  if (isLoading) {
    return (
      <SoftBox display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress color="info" />
      </SoftBox>
    );
  }

  const attrs = customer?.attributes || {};
  const customerName = attrs.name || `${attrs.first_name || ''} ${attrs.last_name || ''}`.trim() || t("Renter Profile");

  return (
    <SoftBox my={3}>
      {/* Top Header Navigation */}
      {customer && (
        <SoftBox mb={3}>
          <CustomerDetailsToolbar
            backLink="/customers/all-customers"
            customerNumber={id}
            createdAt={attrs.created_at}
            status={attrs.status}
            title={customerName}
            idname="Customer"
            showName
            clickAddHandler={() => navigate("/reservation/create-reservation", { state: { customer: customer?.attributes } })}
            statusOptions={[
              { value: 'active', label: t('Active') },
              { value: 'pending', label: t('Pending') },
              { value: 'inactive', label: t('Inactive') },
              { value: 'archived', label: t('Archived') },
            ]}
          />
        </SoftBox>
      )}

      {/* Renter Key Metrics Banner */}
      <Grid container spacing={{ xs: 1.5, md: 3 }} mb={{ xs: 3, md: 4 }}>
        <Grid item xs={6} md={3}>
          <Card sx={{ p: 3, textAlign: "center" }}>
            <SoftTypography variant="caption" color="text" textTransform="capitalize" fontWeight="bold" sx={{ mb:1 }}>
              {t("Total Reservations")}
            </SoftTypography>
            <SoftTypography variant="h5" fontWeight="meduim" color="info">
              {metrics.totalBookings}
            </SoftTypography>
            {metrics.canceled > 0 && (
              <SoftTypography variant="caption" color="text" display="block">
                {t("{{count}} canceled", { count: metrics.canceled })}
              </SoftTypography>
            )}
          </Card>
        </Grid>

        <Grid item xs={6} md={3}>
          <Card sx={{ p: 3, textAlign: "center" }}>
            <SoftTypography variant="caption" color="text" textTransform="capitalize" fontWeight="bold" sx={{ mb:1 }}>
              {t("Active Rentals")}
            </SoftTypography>
            <SoftTypography variant="h5" fontWeight="meduim" color="info">
              {metrics.activeRentals}
            </SoftTypography>
          </Card>
        </Grid>

        <Grid item xs={6} md={3}>
          <Card sx={{ p: 3, textAlign: "center" }}>
            <SoftTypography variant="caption" color="text" textTransform="capitalize" fontWeight="bold" sx={{ mb:1 }}>
              {t("Completed Trips")}
            </SoftTypography>
            <SoftTypography variant="h5" fontWeight="meduim" color="info">
              {metrics.completedRentals}
            </SoftTypography>
          </Card>
        </Grid>

        <Grid item xs={6} md={3}>
          <Card sx={{ p: 3, textAlign: "center" }}>
            <SoftTypography variant="caption" color="text" textTransform="capitalize" fontWeight="bold" sx={{ mb:1 }}>
              {t("Total Revenue")}
            </SoftTypography>
            <SoftTypography variant="h5" fontWeight="meduim" color="info">
              {metrics.totalSpent.toLocaleString(i18n.language === "fr" ? "fr-FR" : "en-US", { maximumFractionDigits: 2 })} MAD
            </SoftTypography>
          </Card>
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        {/* Left Column: Stacked Reservation History */}
        <Grid item xs={12} lg={8}>
          <Card sx={{ p: 2 }}>
            {/* Wraps on phones: the button ran off the right edge of the card */}
            <SoftBox display="flex" justifyContent="space-between" alignItems="center" p={1} mb={2} sx={{ flexWrap: "wrap", gap: 1 }}>
              <SoftTypography variant="h6" fontWeight="bold">
                {t("Reservation History")}
              </SoftTypography>
              <SoftButton
                variant="gradient"
                color="info"
                size="small"
                onClick={() => navigate("/reservation/create-reservation", { state: { customer: customer?.attributes } })}
                startIcon={<AddIcon />}
              >
                 {t("New Booking")}
              </SoftButton>
            </SoftBox>

            {reservations.length === 0 ? (
              <SoftBox textAlign="center" py={5} bgColor="grey-100" borderRadius="lg">
                <SoftTypography variant="button" color="text">
                  {t("No reservations recorded for this customer.")}
                </SoftTypography>
              </SoftBox>
            ) : (
            

              




              





              <Stack spacing={2}>
                {reservations.map((res) => {
                  const resAttrs = res?.attributes || res || {};
                  
                  // Safely parse Strapi relation structures (data.attributes) or flat objects
                  const listing = resAttrs.listing?.data?.attributes || resAttrs.listing || {};
                  const listingTitle = resAttrs.title || listing.title || t("Rental Item");
                  
                  const rawPicture = resAttrs.picture || listing.picture?.data?.attributes?.url || listing.picture;
                  const imageSource = rawPicture
                    ? `${process.env.REACT_APP_IMAGE_LISTING_SMALL || ''}${rawPicture}`
                    : LISTING_PLACEHOLDER;

                  // Safe date parsing to prevent date-fns crashes on invalid strings
                  const formatDateSafe = (dateString) => {
                    if (!dateString) return "-";
                    const parsedDate = new Date(dateString);
                    return isNaN(parsedDate.getTime()) ? "-" : format(parsedDate, "dd MMM yyyy");
                  };

                  const startDate = formatDateSafe(resAttrs.reservationstart);
                  const endDate = formatDateSafe(resAttrs.reservationsend);
                  const totalAmount = formatMAD(resAttrs.total || 0, i18n.language);

                  return (
                    <Card
                      key={res.id}
                      sx={{
                        p: 2,
                        bgcolor: "grey.100",
                        boxShadow: "none",
                        border: (theme) => `1px solid ${theme.palette.divider}`,
                      }}
                    >
                      {/* One clean row (the badge used to sit on top of "Rental Dates"): photo, listing,
                          status and dates, then the money (total and what is still due). Tap to open. */}
                      <SoftBox
                        display="flex"
                        alignItems="center"
                        gap={2}
                        sx={{ cursor: "pointer" }}
                        onClick={() => navigate(`/reservation/detail-reservation/${res.id}`)}
                      >
                        <Box
                          component="img"
                          src={imageSource}
                          alt=""
                          loading="lazy"
                          sx={{ width: 56, height: 56, objectFit: "cover", borderRadius: "10px", flexShrink: 0 }}
                        />
                        <SoftBox flex={1} minWidth={0}>
                          <SoftBox display="flex" alignItems="center" gap={1} flexWrap="wrap">
                            <SoftTypography variant="button" fontWeight="bold" color="dark" noWrap sx={{ maxWidth: "100%" }}>
                              {listingTitle}
                            </SoftTypography>
                            <SoftBadge booking status={resAttrs.status || "pending"} sx={{ fontSize: "11px", padding: "2px 8px" }} />
                          </SoftBox>
                          <SoftTypography variant="caption" color="text" display="block">
                            #RES-{res.id} · {startDate} → {endDate}
                          </SoftTypography>
                          <SoftBox sx={{ display: { xs: "flex", sm: "none" }, flexWrap: "wrap", "& span": { whiteSpace: "nowrap" } }} columnGap={1} alignItems="baseline" mt={0.25}>
                            <SoftTypography variant="caption" fontWeight="bold" color="dark">
                              {totalAmount}
                            </SoftTypography>
                            {!["canceled", "cancelled", "rejected"].includes(resAttrs.status) &&
                              ((Number(resAttrs.total) || 0) - (Number(resAttrs.total_paid) || 0) > 0 ? (
                                <SoftTypography variant="caption" fontWeight="bold" sx={{ color: "#c2410c" }}>
                                  {t("{{amount}} due", {
                                    amount: formatMAD((Number(resAttrs.total) || 0) - (Number(resAttrs.total_paid) || 0), i18n.language),
                                  })}
                                </SoftTypography>
                              ) : (
                                <SoftTypography variant="caption" fontWeight="bold" sx={{ color: "#16a34a" }}>
                                  {t("Paid")}
                                </SoftTypography>
                              ))}
                          </SoftBox>
                        </SoftBox>
                        {/* Amounts: on the right on wider screens, under the dates on phones */}
                        <SoftBox textAlign="right" flexShrink={0} sx={{ display: { xs: "none", sm: "block" } }}>
                          <SoftTypography variant="button" fontWeight="bold" color="dark" display="block">
                            {totalAmount}
                          </SoftTypography>
                          {(() => {
                            const due = Math.max(0, (Number(resAttrs.total) || 0) - (Number(resAttrs.total_paid) || 0));
                            if (["canceled", "cancelled", "rejected"].includes(resAttrs.status)) return null;
                            return due > 0 ? (
                              <SoftTypography variant="caption" fontWeight="bold" sx={{ color: "#c2410c" }}>
                                {t("{{amount}} due", { amount: formatMAD(due, i18n.language) })}
                              </SoftTypography>
                            ) : (
                              <SoftTypography variant="caption" fontWeight="bold" sx={{ color: "#16a34a" }}>
                                {t("Paid")}
                              </SoftTypography>
                            );
                          })()}
                        </SoftBox>
                        <Icon sx={{ color: "#8392ab", flexShrink: 0 }}>chevron_right</Icon>
                      </SoftBox>
                    </Card>
                  );
                })}
              </Stack>





            )}
          </Card>
        </Grid>

        {/* Right Column: Profile Info & Status Controls */}
        <Grid item xs={12} lg={4}>
          <Stack spacing={3}>
            {/* Customer Contact Details */}
            <Card sx={{ p: 2 }}>
              <SoftBox display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                <SoftTypography variant="h6" fontWeight="bold">
                  {t("Renter Profile")}
                </SoftTypography>
                <Tooltip title={t("Edit customer")} placement="top" onClick={handleOpenDialog}>
                  <IconButton size="small" color="secondary">
                    <Icon>edit</Icon>
                  </IconButton>
                </Tooltip>
              </SoftBox>
              <Divider sx={{ my: 1 }} />

              <SoftBox display="flex" flexDirection="column" gap={1.5} mt={1}>
                <SoftBox>
                  <SoftTypography variant="caption" color="text" textTransform="capitalize" fontWeight="bold">
                    {t("Full Name")}
                  </SoftTypography>
                  <SoftTypography variant="body2" fontWeight="meduim" color="dark">
                    {customerName}
                  </SoftTypography>
                </SoftBox>

                <SoftBox>
                  <SoftTypography variant="caption" color="text" textTransform="capitalize" fontWeight="bold">
                    {t("Phone Number")}
                  </SoftTypography>
                  <SoftTypography variant="body2" fontWeight="medium">
                    {attrs.phone ? (
                      <a href={`tel:${attrs.phone}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                         {attrs.phone}
                      </a>
                    ) : t("N/A")}
                  </SoftTypography>
                  {/* WhatsApp, like on the reservation page (local 06... numbers become 2126...) */}
                  {whatsappNumber(attrs.phone) && (
                    <SoftBox
                      component="a"
                      href={`https://wa.me/${whatsappNumber(attrs.phone)}?text=${encodeURIComponent(t("Hello {{name}}!", { name: attrs.first_name || customerName }))}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      display="inline-flex"
                      alignItems="center"
                      gap={0.75}
                      mt={0.75}
                      px={1.5}
                      py={0.6}
                      borderRadius="lg"
                      sx={{ bgcolor: "#25D366", color: "#fff !important", fontSize: 13, fontWeight: 600, textDecoration: "none" }}
                    >
                      <Icon sx={{ fontSize: "16px !important" }}>chat</Icon>
                      WhatsApp
                    </SoftBox>
                  )}
                </SoftBox>

                <SoftBox>
                  <SoftTypography variant="caption" color="text" textTransform="capitalize" fontWeight="bold">
                    {t("Email Address")}
                  </SoftTypography>
                  <SoftTypography variant="body2" fontWeight="medium">
                    {attrs.email ? (
                      <a href={`mailto:${attrs.email}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                         {attrs.email}
                      </a>
                    ) : t("N/A")}
                  </SoftTypography>
                </SoftBox>

                <Grid container spacing={1}>
                  {attrs.gender && (
                    <Grid item xs={6}>
                      <SoftTypography variant="caption" color="text" textTransform="capitalize" fontWeight="bold">
                        {t("Gender")}
                      </SoftTypography>
                      <SoftTypography variant="body2" fontWeight="medium" textTransform="capitalize">
                        {t(attrs.gender.charAt(0).toUpperCase() + attrs.gender.slice(1))}
                      </SoftTypography>
                    </Grid>
                  )}
                 
                </Grid>

                 {attrs.age && (
                    <Grid item xs={6}>
                      <SoftTypography variant="caption" color="text" textTransform="capitalize" fontWeight="bold">
                        {t("Age")}
                      </SoftTypography>
                      <SoftTypography variant="body2" fontWeight="medium">
                        {attrs.age} {t("years")}
                      </SoftTypography>
                    </Grid>
                  )}

                {attrs.nationality && (
                  <SoftBox>
                    <SoftTypography variant="caption" color="text" textTransform="capitalize" fontWeight="bold">
                      {t("Nationality")}
                    </SoftTypography>
                    <SoftTypography variant="body2" fontWeight="medium">
                     {attrs.nationality}
                    </SoftTypography>
                  </SoftBox>
                )}

                <SoftBox>
                  <SoftTypography variant="caption" color="text" textTransform="capitalize" fontWeight="bold">
                    {t("Address / City")}
                  </SoftTypography>
                  <SoftTypography variant="body2" fontWeight="medium">
                     {attrs.address || attrs.city ? `${attrs.address || ''} ${attrs.city ? `(${attrs.city})` : ''}` : t("N/A")}
                  </SoftTypography>
                </SoftBox>
              </SoftBox>
            </Card>

            {/* Lifecycle Status Management */}
            <Card sx={{ p: 2 }}>
              <SoftTypography variant="h6" fontWeight="bold" mb={1}>
                {t("Customer Account Status")}
              </SoftTypography>

              <SoftBox mt={1}>
                <SoftSelect
                  value={{ value: selectedStatus, label: selectedStatus.toUpperCase() || t("Select Status") }}
                  options={[
                    { value: "active", label: t("Active") },
                    { value: "pending", label: t("Pending") },
                    { value: "inactive", label: t("Inactive") },
                    { value: "archived", label: t("Archived") },
                  ]}
                  onChange={handleStatusChange}
                />
              </SoftBox>

              {selectedStatus !== initialStatus && (
                <SoftBox mt={2} display="flex" justifyContent="flex-end">
                  <SoftButton
                    onClick={handleSaveStatus}
                    variant="gradient"
                    color="info"
                    size="small"
                    disabled={isUpdatingStatus}
                  >
                    {isUpdatingStatus ? <CircularProgress size={16} color="white" /> : t("Save Changes")}
                  </SoftButton>
                </SoftBox>
              )}
            </Card>
          </Stack>
        </Grid>
      </Grid>

      {/* Real edit (the old dialog was a "Shipping Address" template that saved nothing) */}
      <EditCustomerDialog
        open={dialogOpen}
        onClose={handleCloseDialog}
        customerId={id}
        attributes={customer?.attributes}
        onSaved={fetchCustomerData}
      />
    </SoftBox>
  );
}

// Stack helper wrapper for clean vertical layouts
function Stack({ children, spacing = 2 }) {
  return (
    <SoftBox display="flex" flexDirection="column" gap={spacing}>
      {children}
    </SoftBox>
  );
}