/* eslint-disable react/prop-types */
import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";

// @mui material components
import Grid from "@mui/material/Grid";
import Card from "@mui/material/Card";
import Rating from "@mui/material/Rating";
import CircularProgress from "@mui/material/CircularProgress";
import LinearProgress from "@mui/material/LinearProgress";

// Soft UI Dashboard PRO React components
import SoftBox from "components/SoftBox";
import SoftTypography from "components/SoftTypography";

// Soft UI Dashboard PRO React example components
import MiniStatisticsCard from "examples/Cards/StatisticsCards/MiniStatisticsCard";
import DefaultLineChart from "examples/Charts/LineCharts/DefaultLineChart";

import CrudService from "services/cruds-service";
import OccupancyCard from "admin/analytics/components/OccupancyCard";
import countryName from "utils/country-name";

export default function Analytics() {
  const { t, i18n } = useTranslation();
  const [analytics, setAnalytics] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchAnalyticsData() {
      try {
        setIsLoading(true);
        const response = await CrudService.getAnalytics();
        const root = response.data?.data || response.data;
        setAnalytics(root?.attributes || null);
      } catch (error) {
        console.error("Failed to load seller analytics:", error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchAnalyticsData();
  }, []);

  if (isLoading) {
    return (
      <SoftBox display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress color="info" />
      </SoftBox>
    );
  }

  const financials = analytics?.financials || { total_earned: 0, currency: "MAD" };
  const reservations = analytics?.reservations || { total: 0, active: 0, completed: 0, pending: 0, cancelled: 0 };
  const listings = analytics?.listings || { total: 0, active: 0 };
  const reviews = analytics?.reviews || { total: 0, average_rating: 0, approved: 0 };
  const nationalities = analytics?.demographics?.nationalities || [];
  const rawChart = analytics?.charts?.revenue || {
    labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    datasets: [{ label: "Monthly Revenue (MAD)", data: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] }],
  };
  // Months of this year up to now: the current month is marked "so far" (on 2 December the line
  // fell to almost 0 and looked like a crash), later months are left out instead of shown as 0
  const monthNow = new Date().getMonth();
  const chartData =
    Array.isArray(rawChart.labels) && rawChart.labels.length === 12
      ? {
          ...rawChart,
          labels: rawChart.labels.slice(0, monthNow + 1).map((l, i) => (i === monthNow ? `${t(l)} (${t("so far")})` : t(l))),
          datasets: (rawChart.datasets || []).map((d) => ({ ...d, data: (d.data || []).slice(0, monthNow + 1) })),
        }
      : rawChart;

  return (
    <SoftBox my={3}>
      {/* 📊 Top Overview KPI Cards */}
      <SoftBox mb={3}>
        {/* Two cards per row on phones (the four filled the whole first screen), as on Finances */}
        <Grid container spacing={{ xs: 2, sm: 3 }}>
          <Grid item xs={6} lg={3}>
            <MiniStatisticsCard
              title={{ text: t("Total Earned"), fontWeight: "medium" }}
              count={`${Number(financials.total_earned || 0).toLocaleString(i18n.language === "fr" ? "fr-FR" : "en-US", { maximumFractionDigits: 2 })} ${financials.currency}`}
              // Finances also counts upcoming bookings; this one only rentals that have started
              percentage={{ color: "text", text: t("From rentals that started or ended") }}
              icon={{ color: "success", component: "paid" }}
            />
          </Grid>

          <Grid item xs={6} lg={3}>
            <MiniStatisticsCard
              title={{ text: t("Total Reservations"), fontWeight: "medium" }}
              count={reservations.total.toString()}
              percentage={{ color: "info", text: t("{{count}} out right now", { count: reservations.active }) }}
              icon={{ color: "info", component: "date_range" }}
            />
          </Grid>

          <Grid item xs={6} lg={3}>
            <MiniStatisticsCard
              title={{ text: t("Active Listings"), fontWeight: "medium" }}
              count={`${listings.active} / ${listings.total}`}
              percentage={{ color: "text", text: t("Visible on rents.ma") }}
              icon={{ color: "warning", component: "directions_car" }}
            />
          </Grid>

          <Grid item xs={6} lg={3}>
            <MiniStatisticsCard
              title={{ text: t("Average Rating"), fontWeight: "medium" }}
              // With no reviews it said "0 / 5.0", which reads like a terrible score
              count={reviews.total > 0 ? `${reviews.average_rating} / 5.0` : t("No reviews yet")}
              percentage={reviews.total > 0 ? { color: "success", text: `${reviews.total} ${t("Reviews")}` } : undefined}
              icon={{ color: "error", component: "star" }}
            />
          </Grid>
        </Grid>
      </SoftBox>

      {/* 📈 Revenue Chart */}
      <SoftBox mb={3}>
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <DefaultLineChart
              title={t("Monthly Revenue Analytics")}
              description={
                <SoftBox display="flex" alignItems="center" gap={1}>
                  <SoftTypography variant="button" color="text">
                    {t("Earnings Overview for")} {new Date().getFullYear()}
                  </SoftTypography>
                </SoftBox>
              }
              chart={chartData}
            />
          </Grid>
        </Grid>
      </SoftBox>

      {/* Which vehicles earn and which sit idle */}
      <SoftBox mb={3}>
        <OccupancyCard />
      </SoftBox>

      {/* 🌐 Breakdown & Demographics Grid */}
      <Grid container spacing={3}>
        {/* Reservation Status Distribution */}
        <Grid item xs={12} md={6}>
          <Card sx={{ p: 3, height: "100%" }}>
            <SoftTypography variant="h6" fontWeight="bold" mb={2}>
              {t("Reservation Breakdown")}
            </SoftTypography>

            <SoftBox display="flex" flexDirection="column" gap={2}>
              <SoftBox>
                <SoftBox display="flex" justifyContent="space-between" mb={0.5}>
                  <SoftTypography variant="button" fontWeight="medium">{t("Active Rentals")}</SoftTypography>
                  <SoftTypography variant="button" fontWeight="bold" color="success">{reservations.active}</SoftTypography>
                </SoftBox>
                <LinearProgress variant="determinate" value={reservations.total ? (reservations.active / reservations.total) * 100 : 0} color="success" />
              </SoftBox>

              <SoftBox>
                <SoftBox display="flex" justifyContent="space-between" mb={0.5}>
                  <SoftTypography variant="button" fontWeight="medium">{t("Completed Trips")}</SoftTypography>
                  <SoftTypography variant="button" fontWeight="bold" color="info">{reservations.completed}</SoftTypography>
                </SoftBox>
                <LinearProgress variant="determinate" value={reservations.total ? (reservations.completed / reservations.total) * 100 : 0} color="info" />
              </SoftBox>

              <SoftBox>
                <SoftBox display="flex" justifyContent="space-between" mb={0.5}>
                  <SoftTypography variant="button" fontWeight="medium">{t("Pending Confirmation")}</SoftTypography>
                  <SoftTypography variant="button" fontWeight="bold" color="warning">{reservations.pending}</SoftTypography>
                </SoftBox>
                <LinearProgress variant="determinate" value={reservations.total ? (reservations.pending / reservations.total) * 100 : 0} color="warning" />
              </SoftBox>

              <SoftBox>
                <SoftBox display="flex" justifyContent="space-between" mb={0.5}>
                  <SoftTypography variant="button" fontWeight="medium">{t("Cancelled Bookings")}</SoftTypography>
                  <SoftTypography variant="button" fontWeight="bold" color="error">{reservations.cancelled}</SoftTypography>
                </SoftBox>
                <LinearProgress variant="determinate" value={reservations.total ? (reservations.cancelled / reservations.total) * 100 : 0} color="error" />
              </SoftBox>
            </SoftBox>
          </Card>
        </Grid>

        {/* Top Renter Nationalities */}
        <Grid item xs={12} md={6}>
          <Card sx={{ p: 3, height: "100%" }}>
            <SoftTypography variant="h6" fontWeight="bold" mb={2}>
              {t("Customers by nationality")}
            </SoftTypography>

            {nationalities.length === 0 ? (
              <SoftBox textAlign="center" py={4}>
                <SoftTypography variant="button" color="text">
                  {t("No demographic data recorded yet.")}
                </SoftTypography>
              </SoftBox>
            ) : (
              <SoftBox display="flex" flexDirection="column" gap={2}>
                {nationalities.map((item, index) => (
                  <SoftBox key={index} display="flex" justifyContent="space-between" alignItems="center" p={1.5} bgColor="grey-100" borderRadius="md">
                    <SoftTypography variant="button" fontWeight="bold">
                      🌐 {countryName(item.nationality, i18n.language)}
                    </SoftTypography>
                    <SoftTypography variant="button" fontWeight="bold" color="info">
                      {item.count} {item.count === 1 ? t("customer") : t("customers")}
                    </SoftTypography>
                  </SoftBox>
                ))}
              </SoftBox>
            )}

            {/* Quick Star Rating Summary */}
            <SoftBox mt={3} pt={2} sx={{ borderTop: (theme) => `1px solid ${theme.palette.divider}` }}>
              <SoftBox display="flex" justifyContent="space-between" alignItems="center">
                <SoftTypography variant="button" fontWeight="medium">
                  {t("Overall Rating Score")}:
                </SoftTypography>
                {reviews.total > 0 ? (
                  <SoftBox display="flex" alignItems="center" gap={1}>
                    <Rating value={reviews.average_rating} precision={0.1} readOnly size="small" />
                    <SoftTypography variant="button" fontWeight="bold">
                      ({reviews.average_rating})
                    </SoftTypography>
                  </SoftBox>
                ) : (
                  <SoftTypography variant="button" color="text">
                    {t("No reviews yet")}
                  </SoftTypography>
                )}
              </SoftBox>
            </SoftBox>
          </Card>
        </Grid>
      </Grid>
    </SoftBox>
  );
}