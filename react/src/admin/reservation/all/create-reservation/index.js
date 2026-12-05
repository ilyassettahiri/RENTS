/* eslint-disable react/prop-types */
import { useMemo, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useQuery, useQueryClient } from "@tanstack/react-query";

// @mui material components
import Card from "@mui/material/Card";
import Grid from "@mui/material/Grid";
import Checkbox from "@mui/material/Checkbox";

// Soft UI Dashboard PRO React components
import SoftBox from "components/SoftBox";
import SoftButton from "components/SoftButton";
import SoftTypography from "components/SoftTypography";
import SoftAlert from "components/SoftAlert";
import FormField from "admin/components/FormField";

import showFirstError from "utils/show-first-error";
import { toast } from "components/snackbar";
import CrudService from "services/cruds-service";
import { withBookingTime } from "utils/booking-time";
import { rentalQuote } from "utils/rental-total";
import { startsOnSite } from "utils/booking-kind";
import { unitLabel } from "utils/listing-labels";

// "New Reservation": the seller records a booking themselves (walk-in, phone, WhatsApp).
// This page used to be empty. It posts to seller-reservations, which applies the same
// double-booking check as the public site and only emails the customer if asked to.

// Same look as the form's other fields (grey fill, 54px): the selects were smaller and white
const selectStyle = {
  width: "100%",
  height: "54px",
  padding: "0 12px",
  border: "1px solid #e7e7e7",
  borderRadius: "8px",
  fontSize: "0.875rem",
  color: "#495057",
  background: "#f8f9fa",
};

function Label({ children, required = true }) {
  return (
    <SoftBox mb={1} ml={0.5} lineHeight={0} display="inline-block">
      <SoftTypography component="label" variant="caption" fontWeight="bold">
        {children}
        {required && <span style={{ color: "red" }}> * </span>}
      </SoftTypography>
    </SoftBox>
  );
}

// Statuses that hold the vehicle (same list as the server's double-booking check)
const BLOCKING = ["pending", "upcoming", "starting_today", "active", "ending_today", "overdue"];

function days(start, end) {
  if (!start || !end) return 0;
  const hours = (new Date(end) - new Date(start)) / 36e5;
  return hours > 0 ? Math.max(1, Math.ceil(hours / 24)) : 0;
}

function CreateReservation() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: listingsData, isLoading: listingsLoading } = useQuery({
    queryKey: ["listings"],
    queryFn: () => CrudService.getListings(),
  });
  const listings = useMemo(
    () =>
      (listingsData?.data || [])
        .map((l) => ({
          id: l.id,
          title: l.attributes?.title,
          price: Number(l.attributes?.price) || 0,
          per: l.attributes?.per,
          weekly_price: l.attributes?.weekly_price,
          monthly_price: l.attributes?.monthly_price,
          status: l.attributes?.status,
          category: l.attributes?.category,
        }))
        .filter((l) => l.status !== "inactive"),
    [listingsData]
  );

  // "New Booking" from a customer's page passes that customer: fill in their details
  // "Book" from Check availability passes the listing and dates
  const { state: navState } = useLocation();
  const prefill = navState?.customer || {};
  const prefillBooking = navState?.booking || {};
  const [form, setForm] = useState({
    listing_id: prefillBooking.listing_id || "",
    reservationstart: prefillBooking.reservationstart || "",
    reservationsend: prefillBooking.reservationsend || "",
    first_name: prefill.first_name || "",
    last_name: prefill.last_name || "",
    phone: prefill.phone || "",
    email: prefill.email || "",
    nationality: prefill.nationality || "",
    total: "",
    total_paid: "",
    payment_method: "ondelivery",
    notify_customer: true,
    persons: "1",
  });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState(null);

  // Returning customer: search the seller's customers and fill in their details (they had to be
  // typed again for every booking)
  const [customerSearch, setCustomerSearch] = useState("");
  const { data: customersData } = useQuery({ queryKey: ["customers"], queryFn: () => CrudService.getCustomers() });
  const customerMatches = useMemo(() => {
    const q = customerSearch.trim().toLowerCase();
    if (q.length < 2) return [];
    // Moroccan numbers are saved as 06..., +2126... or 002126...: compare without the prefix
    const local = (v) => String(v || "").replace(/\D/g, "").replace(/^(00212|212|0)/, "");
    const digits = local(q);
    return (customersData?.data || [])
      .map((c) => c.attributes || {})
      .filter((a) => {
        const name = `${a.first_name || ""} ${a.last_name || ""} ${a.email || ""}`.toLowerCase();
        const phone = local(a.phone);
        return name.includes(q) || (digits.length >= 3 && phone.includes(digits));
      })
      .slice(0, 5);
  }, [customerSearch, customersData]);
  const pickCustomer = (a) => {
    setForm((f) => ({
      ...f,
      first_name: a.first_name || "",
      last_name: a.last_name || "",
      phone: a.phone || "",
      email: a.email || "",
      nationality: a.nationality || f.nationality,
    }));
    setErrors((e) => ({ ...e, first_name: undefined, last_name: undefined, phone: undefined, email: undefined }));
    setCustomerSearch("");
  };
  const [saving, setSaving] = useState(false);

  const set = (key) => (e) => {
    const value = e?.target?.type === "checkbox" ? e.target.checked : e.target.value;
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((errs) => ({ ...errs, [key]: undefined }));
  };

  const listing = listings.find((l) => String(l.id) === String(form.listing_id));
  const nbDays = days(form.reservationstart, form.reservationsend);
  // Activities, tours, services: the number of people (rentals are saved as 1, as before)
  const onSite = startsOnSite(listing?.category);

  // Live availability: warn before saving if the listing is already booked for these dates,
  // and offer the listings that are free (the server still checks on save).
  const { data: bookingsData } = useQuery({ queryKey: ["reservations"], queryFn: () => CrudService.getReservations() });
  const startDate = form.reservationstart ? new Date(form.reservationstart) : null;
  const endDate = form.reservationsend ? new Date(form.reservationsend) : null;
  const datesValid = startDate && endDate && !Number.isNaN(startDate.getTime()) && !Number.isNaN(endDate.getTime()) && endDate > startDate;
  const availability = useMemo(() => {
    if (!datesValid || !bookingsData?.data) return null;
    const active = bookingsData.data
      .map((r) => r.attributes || {})
      .filter((a) => BLOCKING.includes(a.status) && a.reservationstart && a.reservationsend)
      .filter((a) => new Date(a.reservationstart) < endDate && new Date(a.reservationsend) > startDate);
    // Activities, tours, services take several bookings per date: never "already booked"
    const onSiteIds = new Set(listings.filter((l) => startsOnSite(l.category)).map((l) => String(l.id)));
    const busyIds = new Set(active.map((a) => String(a.listing_id)).filter((id) => !onSiteIds.has(id)));
    return {
      clashes: form.listing_id && !onSite ? active.filter((a) => String(a.listing_id) === String(form.listing_id)) : [],
      free: listings.filter((l) => !busyIds.has(String(l.id)) && String(l.id) !== String(form.listing_id)),
    };
  }, [bookingsData, form.listing_id, form.reservationstart, form.reservationsend, listings]); // eslint-disable-line react-hooks/exhaustive-deps
  // In the portal's language (it used the browser's: "Sep 2, 09:00 AM" on the French page)
  const fmtDate = (iso) =>
    new Date(iso).toLocaleString(
      i18n.language === "fr" ? "fr-FR" : "en-GB",
      withBookingTime(iso, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })
    );
  // Same total the server saves when "Total" is left empty (weekly / monthly prices, per week...)
  const quote = listing && nbDays ? rentalQuote(listing, nbDays) : null;
  const suggestedTotal = quote ? quote.total : 0;

  const submit = async (e) => {
    e.preventDefault();
    const formEl = e.currentTarget; // (null after the await)
    setMessage(null);
    setSaving(true);
    try {
      const payload = {
        ...form,
        listing_id: Number(form.listing_id),
        // Local time typed by the seller -> UTC with zone (the server stores UTC; without the
        // zone, 10:00 was saved as 10:00 UTC and shown as 11:00 in Morocco)
        reservationstart: form.reservationstart ? new Date(form.reservationstart).toISOString() : "",
        reservationsend: form.reservationsend ? new Date(form.reservationsend).toISOString() : "",
        total: form.total === "" ? undefined : Number(form.total),
        total_paid: form.total_paid === "" ? 0 : Number(form.total_paid),
        nationality: form.nationality || undefined,
        email: form.email.trim() || undefined,
        notify_customer: form.notify_customer && Boolean(form.email.trim()),
        persons: onSite ? Math.min(50, Math.max(1, Number(form.persons) || 1)) : undefined,
      };
      const res = await CrudService.createSellerReservation(payload);
      toast.success(t("Reservation created"));
      queryClient.invalidateQueries();
      navigate(`/reservation/detail-reservation/${res?.data?.id}`);
    } catch (err) {
      // The HTTP helper throws the response body: { message, errors?, code? }
      if (err?.errors) {
        setErrors(Object.fromEntries(Object.entries(err.errors).map(([k, v]) => [k, [].concat(v)[0]])));
      }
      const text = err?.message ? t(err.message) : t("The reservation could not be created. Please try again.");
      setMessage(text);
      // The message is at the top and Save at the bottom: bring the problem into view.
      if (err?.errors) showFirstError(formEl, { message: text });
      else toast.error(text);
    } finally {
      setSaving(false);
    }
  };

  const fieldError = (key) =>
    errors[key] ? (
      <SoftTypography variant="caption" color="error" display="block" mt={0.5}>
        {t(errors[key])}
      </SoftTypography>
    ) : null;

  return (
    <SoftBox py={3} component="form" onSubmit={submit} noValidate>
      <Card>
        <SoftBox p={3}>
          <SoftTypography variant="h5">{t("New reservation")}</SoftTypography>
          <SoftTypography variant="button" color="text" fontWeight="regular">
            {/* Activities, tours, services take several bookings per date: nothing gets blocked */}
            {t(
              onSite
                ? "Record a booking taken in person, by phone or on WhatsApp."
                : "Record a booking taken in person, by phone or on WhatsApp. The dates are blocked on your listing."
            )}
          </SoftTypography>

          {message && (
            <SoftAlert color="error" mt={2} mb={0}>
              <SoftTypography variant="body2" color="white">
                {message}
              </SoftTypography>
            </SoftAlert>
          )}

          {/* Listing and dates */}
          <SoftTypography variant="h6" mt={3}>
            {t("Listing and dates")}
          </SoftTypography>
          <Grid container spacing={2} mt={0}>
            <Grid item xs={12}>
              <Label>{t("Listing")}</Label>
              <select style={selectStyle} value={form.listing_id} onChange={set("listing_id")} aria-label={t("Listing")}>
                <option value="">{listingsLoading ? t("Loading...") : t("Choose a listing")}</option>
                {listings.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.title} · {l.price} MAD / {unitLabel(t, l.per, l.category)}
                  </option>
                ))}
              </select>
              {fieldError("listing_id")}
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormField label={t("Start")} type="datetime-local" value={form.reservationstart} onChange={set("reservationstart")} />
              {fieldError("reservationstart")}
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormField label={t("End")} type="datetime-local" value={form.reservationsend} onChange={set("reservationsend")} />
              {fieldError("reservationsend")}
            </Grid>
            {onSite && (
              <Grid item xs={12} sm={6}>
                <FormField label={t("People")} type="number" inputProps={{ min: 1, max: 50 }} value={form.persons} onChange={set("persons")} />
                {fieldError("persons")}
              </Grid>
            )}
          </Grid>

          {form.reservationstart && form.reservationsend && !datesValid && (
            <SoftTypography variant="caption" color="error" display="block" mt={1}>
              {t("The return must be after the pickup.")}
            </SoftTypography>
          )}
          {availability && form.listing_id && availability.clashes.length === 0 && (
            <SoftTypography variant="caption" fontWeight="bold" display="block" mt={1} sx={{ color: "#16a34a" }}>
              ✓ {t("Free for these dates")}
            </SoftTypography>
          )}
          {availability && availability.clashes.length > 0 && (
            <SoftBox mt={1.5} p={1.5} borderRadius="md" sx={{ bgcolor: "#fef2f2", border: "1px solid #fecaca" }}>
              <SoftTypography variant="button" fontWeight="bold" display="block" sx={{ color: "#b91c1c" }}>
                {t("Already booked for some of these dates")}
              </SoftTypography>
              {availability.clashes.map((a) => (
                <SoftTypography
                  key={a.id}
                  variant="caption"
                  display="block"
                  sx={{ cursor: "pointer", textDecoration: "underline dotted" }}
                  onClick={() => window.open(`/reservation/detail-reservation/${a.id}`, "_blank")}
                >
                  #RES-{a.id} · {a.name || "—"} · {fmtDate(a.reservationstart)} → {fmtDate(a.reservationsend)}
                </SoftTypography>
              ))}
              {availability.free.length > 0 ? (
                <>
                  <SoftTypography variant="caption" fontWeight="bold" display="block" mt={1}>
                    {t("Free for these dates:")}
                  </SoftTypography>
                  <SoftBox display="flex" flexWrap="wrap" gap={0.75} mt={0.5}>
                    {availability.free.slice(0, 8).map((l) => (
                      <SoftButton
                        key={l.id}
                        size="small"
                        variant="outlined"
                        color="info"
                        onClick={() => setForm((f) => ({ ...f, listing_id: String(l.id) }))}
                        sx={{ textTransform: "none" }}
                      >
                        {l.title} · {l.price} MAD
                      </SoftButton>
                    ))}
                  </SoftBox>
                </>
              ) : (
                <SoftTypography variant="caption" display="block" mt={1}>
                  {t("No other listing is free for these dates.")}
                </SoftTypography>
              )}
            </SoftBox>
          )}

          {/* Customer */}
          <SoftTypography variant="h6" mt={3}>
            {t("Customer")}
          </SoftTypography>
          {(customersData?.data || []).length > 0 && (
            <SoftBox mt={1} position="relative">
              <FormField
                label={t("Returning customer?")}
                required={false}
                placeholder={t("Search by name, phone or email")}
                value={customerSearch}
                onChange={(e) => setCustomerSearch(e.target.value)}
              />
              {customerMatches.length > 0 && (
                <SoftBox mt={0.5} borderRadius="md" sx={{ border: "1px solid #e2e8f0", overflow: "hidden" }}>
                  {customerMatches.map((a, i) => (
                    <SoftBox
                      key={`${a.email || a.phone}-${i}`}
                      component="button"
                      type="button"
                      onClick={() => pickCustomer(a)}
                      sx={{ display: "block", width: "100%", textAlign: "left", px: 1.5, py: 1, border: 0, borderTop: i ? "1px solid #f0f2f5" : 0, bgcolor: "#fff", cursor: "pointer", "&:hover": { bgcolor: "#f0f9ff" } }}
                    >
                      <SoftTypography variant="button" fontWeight="medium" display="block">
                        {`${a.first_name || ""} ${a.last_name || ""}`.trim() || a.email}
                      </SoftTypography>
                      <SoftTypography variant="caption" color="text">
                        {[a.phone, a.email, a.bookings ? (a.bookings === 1 ? t("1 booking") : t("{{count}} bookings", { count: a.bookings })) : null].filter(Boolean).join(" · ")}
                      </SoftTypography>
                    </SoftBox>
                  ))}
                </SoftBox>
              )}
              {customerSearch.trim().length >= 2 && customerMatches.length === 0 && (
                <SoftTypography variant="caption" color="text" display="block" mt={0.5}>
                  {t("No customer found. Fill in the details below.")}
                </SoftTypography>
              )}
            </SoftBox>
          )}
          <Grid container spacing={2} mt={0}>
            <Grid item xs={12} sm={6}>
              <FormField label={t("First Name")} value={form.first_name} onChange={set("first_name")} />
              {fieldError("first_name")}
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormField label={t("Last Name")} value={form.last_name} onChange={set("last_name")} />
              {fieldError("last_name")}
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormField label={t("Phone Number")} type="tel" placeholder="+212 6 12 34 56 78" value={form.phone} onChange={set("phone")} />
              {fieldError("phone")}
            </Grid>
            <Grid item xs={12} sm={6}>
              {/* optional: walk-in and WhatsApp customers often have no email */}
              <FormField label={`${t("Email")} (${t("optional")})`} required={false} type="email" value={form.email} onChange={set("email")} />
              {fieldError("email") || (!form.email.trim() && (
                <SoftTypography variant="caption" color="text" display="block" mt={0.5}>
                  {t("Without an email, the customer gets no confirmation, reminder or review request.")}
                </SoftTypography>
              ))}
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormField label={t("Nationality")} required={false} value={form.nationality} onChange={set("nationality")} />
            </Grid>
          </Grid>

          {/* Payment */}
          <SoftTypography variant="h6" mt={3}>
            {t("Payment")}
          </SoftTypography>
          <Grid container spacing={2} mt={0}>
            <Grid item xs={12} sm={4}>
              <FormField
                label={t("Total (MAD)")}
                required={false}
                type="number"
                inputProps={{ min: 0 }}
                placeholder={suggestedTotal ? String(suggestedTotal) : ""}
                value={form.total}
                onChange={set("total")}
              />
              <SoftTypography variant="caption" color="text">
                {/* One price (per trip, tour, hour, or a single day): no "1 days × 300 MAD" */}
                {suggestedTotal
                  ? quote.total === Number(listing.price)
                    ? t("Leave empty for {{total}} MAD", { total: suggestedTotal })
                    : quote.total !== Math.round(nbDays * listing.price * 100) / 100
                      ? t("Leave empty for {{total}} MAD ({{days}} days)", { days: nbDays, total: suggestedTotal })
                      : t("Leave empty for {{days}} days × {{price}} MAD = {{total}} MAD", { days: nbDays, price: listing.price, total: suggestedTotal })
                  : t("Leave empty to use the listing's price")}
              </SoftTypography>
              {fieldError("total")}
            </Grid>
            <Grid item xs={12} sm={4}>
              <FormField label={t("Already paid (MAD)")} required={false} type="number" inputProps={{ min: 0 }} placeholder="0" value={form.total_paid} onChange={set("total_paid")} />
              {fieldError("total_paid")}
            </Grid>
            <Grid item xs={12} sm={4}>
              <Label required={false}>{t("Payment method")}</Label>
              <select style={selectStyle} value={form.payment_method} onChange={set("payment_method")} aria-label={t("Payment method")}>
                <option value="ondelivery">{t("Cash at pickup")}</option>
                <option value="bank_transfer">{t("Bank transfer")}</option>
              </select>
            </Grid>
          </Grid>

          {/* only with an email to send it to */}
          {Boolean(form.email.trim()) && (
          <SoftBox display="flex" alignItems="center" mt={2} ml={-1}>
            <Checkbox checked={form.notify_customer} onChange={set("notify_customer")} id="notify-customer" />
            <SoftTypography component="label" htmlFor="notify-customer" variant="button" fontWeight="regular" sx={{ cursor: "pointer" }}>
              {t("Email the customer a booking confirmation")}
            </SoftTypography>
          </SoftBox>
          )}

          <SoftBox display="flex" justifyContent="flex-end" gap={1.5} mt={3}>
            <SoftButton variant="outlined" color="dark" onClick={() => navigate(-1)} disabled={saving}>
              {t("Back")}
            </SoftButton>
            <SoftButton variant="gradient" color="info" type="submit" disabled={saving}>
              {saving ? t("Please wait...") : t("Create reservation")}
            </SoftButton>
          </SoftBox>
        </SoftBox>
      </Card>
    </SoftBox>
  );
}

export default CreateReservation;
