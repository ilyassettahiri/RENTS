/* eslint-disable react/prop-types */
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

// @mui material components
import Grid from "@mui/material/Grid";
import Card from "@mui/material/Card";
import Icon from "@mui/material/Icon";
import CircularProgress from "@mui/material/CircularProgress";

// Soft UI Dashboard PRO React components
import SoftBox from "components/SoftBox";
import SoftTypography from "components/SoftTypography";
import VerticalBarChart from "examples/Charts/BarCharts/VerticalBarChart";

import CrudService from "services/cruds-service";

// Finance overview with the seller's real figures (GET finance-overview).
// It used to show template content: "Sales $0", a "Facebook Ads / Google Ads" chart,
// "Reservation by city: Casablanca, Rabat... 0%", and the first 5 listings as "top selling".
// Revenue is counted like the dashboard home page: amount paid, or the booking total, for
// bookings that aren't canceled, by booking date.

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// "6,500 MAD" in English, "6 500 MAD" in French (same as the rest of the dashboard)
let numberLocale = "en-US";
function money(value, currency = "MAD") {
  const n = Number(value) || 0;
  return `${n.toLocaleString(numberLocale, { maximumFractionDigits: 0 })} ${currency}`;
}

// "+12%" vs a previous value; null when there is nothing to compare with.
function change(current, previous) {
  if (!previous) return null;
  return Math.round(((current - previous) / previous) * 100);
}

function StatCard({ title, value, icon, compare, compareLabel }) {
  const { t } = useTranslation();
  return (
    <Card sx={{ height: "100%" }}>
      <SoftBox p={2} display="flex" justifyContent="space-between" alignItems="flex-start" gap={1}>
        <SoftBox minWidth={0}>
          <SoftTypography variant="button" color="text" fontWeight="medium" display="block">
            {t(title)}
          </SoftTypography>
          <SoftTypography variant="h5" fontWeight="bold" mt={0.5}>
            {value}
          </SoftTypography>
          {compare !== null && compare !== undefined && (
            <SoftTypography variant="caption" fontWeight="bold" color={compare >= 0 ? "success" : "error"}>
              {compare >= 0 ? "+" : ""}
              {compare}%{" "}
              <SoftTypography component="span" variant="caption" color="text" fontWeight="regular">
                {t(compareLabel)}
              </SoftTypography>
            </SoftTypography>
          )}
        </SoftBox>
        <SoftBox
          variant="gradient"
          bgColor="info"
          color="white"
          width="2.75rem"
          height="2.75rem"
          borderRadius="md"
          // Hidden on a phone: two cards per row leave no room beside the amount
          display={{ xs: "none", sm: "flex" }}
          justifyContent="center"
          alignItems="center"
          flexShrink={0}
        >
          <Icon>{icon}</Icon>
        </SoftBox>
      </SoftBox>
    </Card>
  );
}

function bookingsLabel(t, n) {
  return n === 1 ? t("1 booking") : t("{{count}} bookings", { count: n });
}

function Overview() {
  const { t, i18n } = useTranslation();
  numberLocale = i18n.language === "fr" ? "fr-FR" : "en-US";
  const { data, isLoading, isError } = useQuery({
    queryKey: ["financeOverview"],
    queryFn: () => CrudService.getFinanceOverview(),
  });
  const f = data?.data;
  const cur = f?.currency || "MAD";
  const navigate = useNavigate();

  // Money still owed by customers (revenue above counts a booking's total even when nothing was
  // paid yet): same rule as the bookings list's "Unpaid" filter, with a link to it.
  const { data: bookingsData } = useQuery({ queryKey: ["reservations"], queryFn: () => CrudService.getReservations() });
  const unpaid = (bookingsData?.data || [])
    .map((r) => r.attributes || {})
    .filter((a) => !["canceled", "cancelled", "rejected"].includes(a.status))
    .map((a) => Math.max(0, (Number(a.total) || 0) - (Number(a.total_paid) || 0)))
    .filter((due) => due > 0);
  const unpaidTotal = unpaid.reduce((sum, d) => sum + d, 0);

  if (isLoading) {
    return (
      <SoftBox display="flex" justifyContent="center" py={10}>
        <CircularProgress size={32} />
      </SoftBox>
    );
  }
  if (isError || !f) {
    return (
      <SoftBox py={6} textAlign="center">
        <SoftTypography variant="button" color="text">
          {t("The figures could not be loaded. Please try again later.")}
        </SoftTypography>
      </SoftBox>
    );
  }

  const chart = {
    labels: MONTHS.map((m) => t(m)),
    datasets: [{ label: t("Revenue"), color: "info", data: f.monthly.map((m) => m.revenue) }],
  };
  const maxCity = Math.max(1, ...f.by_city.map((c) => c.revenue));

  return (
    <SoftBox py={3}>
      {/* Title (the page had none) */}
      <SoftBox mb={2}>
        <SoftTypography variant="h4" fontWeight="bold" lineHeight={1.2}>
          {t("Finances")}
        </SoftTypography>
        <SoftTypography variant="button" color="text" fontWeight="regular">
          {t("What your bookings bring in, by period, city and listing.")}
        </SoftTypography>
      </SoftBox>

      {unpaidTotal > 0 && (
        <Card sx={{ mb: 3, border: "1px solid #fed7aa", bgcolor: "#fff7ed", boxShadow: "none" }}>
          <SoftBox p={2} display="flex" flexWrap="wrap" alignItems="center" justifyContent="space-between" gap={1.5}>
            <SoftBox display="flex" alignItems="center" gap={1.5}>
              <Icon sx={{ color: "#c2410c" }}>payments</Icon>
              <SoftBox>
                <SoftTypography variant="h6" fontWeight="bold" sx={{ color: "#9a3412" }}>
                  {t("Still to collect: {{amount}}", { amount: money(unpaidTotal, cur) })}
                </SoftTypography>
                <SoftTypography variant="caption" sx={{ color: "#9a3412" }}>
                  {t("Customers still owe this on {{count}} bookings (included in the revenue below).", { count: unpaid.length })}
                </SoftTypography>
              </SoftBox>
            </SoftBox>
            <SoftBox
              component="button"
              type="button"
              onClick={() => navigate("/reservation/all?status=unpaid")}
              px={2}
              py={0.75}
              borderRadius="lg"
              sx={{ border: "1px solid #c2410c", bgcolor: "#fff", color: "#c2410c", fontWeight: 700, fontSize: "0.8rem", cursor: "pointer", fontFamily: "inherit" }}
            >
              {t("See unpaid bookings")}
            </SoftBox>
          </SoftBox>
        </Card>
      )}

      {/* Two figures per row on a phone (four full-width cards took a whole screen) */}
      <Grid container spacing={{ xs: 2, sm: 3 }}>
        <Grid item xs={6} lg={3}>
          <StatCard
            title="Today"
            icon="today"
            value={money(f.today, cur)}
            // No comparison until today has revenue: "-100% vs yesterday" every morning otherwise
            compare={Number(f.today) > 0 ? change(f.today, f.yesterday) : null}
            compareLabel="vs yesterday"
          />
        </Grid>
        <Grid item xs={6} lg={3}>
          <StatCard
            title="This month"
            icon="calendar_month"
            value={money(f.this_month, cur)}
            // Compared with the same days of last month when the API sends them; never with the
            // whole of last month ("-99%" at the start of every month)
            compare={f.last_month_same_days != null ? change(f.this_month, f.last_month_same_days) : null}
            compareLabel="vs same days last month"
          />
        </Grid>
        <Grid item xs={6} lg={3}>
          <StatCard title="This year" icon="trending_up" value={money(f.this_year, cur)} />
        </Grid>
        <Grid item xs={6} lg={3}>
          <StatCard title="Average per booking" icon="receipt_long" value={money(f.average_booking, cur)} />
        </Grid>

        <Grid item xs={12}>
          <VerticalBarChart
            title={t("Revenue by month")}
            description={`${new Date().getFullYear()} · ${bookingsLabel(t, f.bookings_this_month)} ${t("this month")}`}
            chart={chart}
            height="16rem"
          />
        </Grid>

        <Grid item xs={12} lg={5}>
          <Card sx={{ height: "100%" }}>
            <SoftBox p={2}>
              <SoftTypography variant="h6">{t("Revenue by city")}</SoftTypography>
              {f.by_city.length === 0 && (
                <SoftTypography variant="button" color="text" display="block" mt={2}>
                  {t("No bookings yet")}
                </SoftTypography>
              )}
              {f.by_city.map((c) => (
                <SoftBox key={c.city} mt={2}>
                  <SoftBox display="flex" justifyContent="space-between" gap={1}>
                    <SoftTypography variant="button" fontWeight="medium">
                      {c.city}
                    </SoftTypography>
                    <SoftTypography variant="button" fontWeight="bold">
                      {money(c.revenue, cur)}
                    </SoftTypography>
                  </SoftBox>
                  <SoftBox mt={0.5} height="6px" borderRadius="lg" sx={{ bgcolor: "#e9ecef", overflow: "hidden" }}>
                    <SoftBox height="100%" width={`${(c.revenue / maxCity) * 100}%`} variant="gradient" bgColor="info" />
                  </SoftBox>
                  <SoftTypography variant="caption" color="text">
                    {bookingsLabel(t, c.bookings)}
                  </SoftTypography>
                </SoftBox>
              ))}
            </SoftBox>
          </Card>
        </Grid>

        <Grid item xs={12} lg={7}>
          <Card sx={{ height: "100%" }}>
            <SoftBox p={2}>
              <SoftTypography variant="h6">{t("Top earning listings this year")}</SoftTypography>
              {f.top_listings.length === 0 && (
                <SoftTypography variant="button" color="text" display="block" mt={2}>
                  {t("No bookings yet")}
                </SoftTypography>
              )}
              {f.top_listings.map((l, i) => (
                <SoftBox key={l.id} display="flex" alignItems="center" gap={1.5} mt={2}>
                  <SoftTypography variant="button" color="text" fontWeight="bold" width="1.5rem" flexShrink={0}>
                    #{i + 1}
                  </SoftTypography>
                  <SoftBox
                    component="img"
                    src={`${process.env.REACT_APP_IMAGE_LISTING_SMALL}${l.picture}`}
                    alt=""
                    width="48px"
                    height="48px"
                    borderRadius="md"
                    flexShrink={0}
                    sx={{ objectFit: "cover", bgcolor: "#f0f2f5" }}
                  />
                  <SoftBox flex={1} minWidth={0}>
                    <SoftTypography variant="button" fontWeight="medium" display="block" noWrap title={l.title}>
                      {l.title}
                    </SoftTypography>
                    <SoftTypography variant="caption" color="text">
                      {bookingsLabel(t, l.bookings)}
                      {l.city ? ` · ${l.city.charAt(0).toUpperCase()}${l.city.slice(1)}` : ""}
                    </SoftTypography>
                  </SoftBox>
                  <SoftTypography variant="button" fontWeight="bold" flexShrink={0}>
                    {money(l.revenue, cur)}
                  </SoftTypography>
                </SoftBox>
              ))}
            </SoftBox>
          </Card>
        </Grid>
      </Grid>

      <SoftTypography variant="caption" color="text" display="block" mt={2}>
        {t("Revenue = amount paid, or the booking total if nothing was paid online, for bookings that are not canceled, by booking date.")}
      </SoftTypography>
    </SoftBox>
  );
}

export default Overview;
