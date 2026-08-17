/* eslint-disable react/prop-types */


import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { useTranslation } from "react-i18next";

// @mui material components
import Grid from "@mui/material/Grid";
import Icon from "@mui/material/Icon";
import Card from "@mui/material/Card";
import CircularProgress from "@mui/material/CircularProgress";
import Box from "@mui/material/Box";

// Soft UI Dashboard PRO React components
import SoftBox from "components/SoftBox";
import SoftTypography from "components/SoftTypography";

import SalesTable from "examples/Tables/SalesTable";
import GradientLineChart from "examples/Charts/LineCharts/GradientLineChart";

// Soft UI Dashboard PRO React base styles
import typography from "assets/theme/base/typography";

import CrudService from "services/cruds-service";

/**
 * Modern Stat Card Component
 * Replaces legacy MiniStatisticsCard with a clean, elevated layout.
 */


function ModernStatCard({ title, count, icon, percentage, isPrice = false }) {
  const formattedCount = isPrice
    ? `${parseFloat(count || 0).toLocaleString(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })} DH`
    : (count || 0).toLocaleString();

  return (
    <Card
      sx={{
        p: 2.5,
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        borderRadius: "1rem",
        boxShadow: "0 4px 20px rgba(0, 0, 0, 0.05)",
      }}
    >
      <SoftBox display="flex" justifyContent="space-between" alignItems="center" mb={1.5}>
        <SoftTypography variant="button" fontWeight="bold" color="text" textTransform="uppercase">
          {title}
        </SoftTypography>

        {/* Soft Flat Icon Badge */}
        <Box
          sx={{
            width: 44,
            height: 44,
            borderRadius: "0.75rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            bgcolor: (theme) => {
              const mainColor = theme.palette[icon.color]?.main || theme.palette.info.main;
              return theme.palette.functions?.rgba ? theme.palette.functions.rgba(mainColor, 0.12) : "rgba(2, 132, 199, 0.12)";
            },
            color: (theme) => theme.palette[icon.color]?.main || theme.palette.info.main,
          }}
        >
          <Icon sx={{ fontSize: "22px !important" }}>{icon.component}</Icon>
        </Box>
      </SoftBox>

      <SoftBox display="flex" alignItems="baseline" justifyContent="space-between">
        <SoftTypography variant="h4" fontWeight="bold" color="dark">
          {formattedCount}
        </SoftTypography>

        {percentage && (
          <SoftBox display="flex" alignItems="center" ml={1}>
            <SoftTypography
              variant="caption"
              fontWeight="bold"
              color={percentage.color}
              sx={{
                bgcolor: (theme) =>
                  percentage.color === "success" ? "rgba(45, 206, 137, 0.12)" : "rgba(245, 54, 92, 0.12)",
                px: 1,
                py: 0.3,
                borderRadius: "0.5rem",
              }}
            >
              {percentage.text}
            </SoftTypography>
          </SoftBox>
        )}
      </SoftBox>
    </Card>
  );
}


function Dashboard() {
  const { t } = useTranslation();
  const { size } = typography;

  // Fetch dashboard metrics
  const { data: dashboardData, isLoading, error } = useQuery({
    queryKey: ["dashboard"],
    queryFn: () => CrudService.getDashboard(),
  });

  const attributes = dashboardData?.data?.attributes;

  // Process Top 5 Listings
  const topListingsRows = useMemo(() => {
    if (!attributes?.topListingsThisMonths) return [];

    return attributes.topListingsThisMonths.map((listing) => ({
      title: [listing.picture || "", listing.title || "Untitled"],
      reservations: `${listing.booking_count || 0} ${t("bookings")}`,
      price: `${parseFloat(listing.price || 0).toFixed(2)} ${listing.currency || "dh"}`,
      status: listing.status || "Active",
    }));
  }, [attributes, t]);

  const currentMonthReservations = useMemo(() => {
    return attributes?.currentMonthReservationHistory || [];
  }, [attributes]);

  const lastMonthReservations = useMemo(() => {
    return attributes?.lastMonthReservationHistory || [];
  }, [attributes]);

  // Process Chart Data
  const chartData = useMemo(() => {
    const labels = currentMonthReservations.map((item) => {
      try {
        return format(new Date(item.date), "dd MMM");
      } catch (e) {
        return item.date;
      }
    });

    const currentData = currentMonthReservations.map((item) => item.count);
    const lastData = labels.map((_, index) => lastMonthReservations[index]?.count || 0);

    return {
      labels: labels.length ? labels : [format(new Date(), "dd MMM")],
      datasets: [
        {
          label: t("Current Month"),
          color: "info",
          data: currentData.length ? currentData : [0],
        },
        {
          label: t("Last Month"),
          color: "dark",
          data: lastData,
        },
      ],
    };
  }, [currentMonthReservations, lastMonthReservations, t]);

  if (isLoading) {
    return (
      <SoftBox display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress color="info" />
      </SoftBox>
    );
  }

  if (error || !attributes) {
    return (
      <SoftBox p={3}>
        <SoftTypography color="error" variant="h6">
          {t("Failed to load dashboard parameters. Check database connections.")}
        </SoftTypography>
      </SoftBox>
    );
  }

  const growth = attributes.revenueGrowthPercentage || 0;
  const isPositiveGrowth = growth >= 0;

  return (
    <SoftBox py={3}>
      <Grid container spacing={3}>
        {/* 📈 Operational Status Cards */}
        <Grid item xs={12}>
          <Grid container spacing={3}>
            {/* 🟢 Active Reservations */}
            <Grid item xs={12} sm={4}>
              <ModernStatCard
                title={t("Active Reservations")}
                count={attributes.activeReservationsCount}
                icon={{ color: "success", component: "key" }}
              />
            </Grid>

            {/* ⏳ Upcoming Reservations */}
            <Grid item xs={12} sm={4}>
              <ModernStatCard
                title={t("Upcoming")}
                count={attributes.upcomingReservationsCount}
                icon={{ color: "info", component: "calendar_month" }}
              />
            </Grid>

            {/* 🔔 Ending Today */}
            <Grid item xs={12} sm={4}>
              <ModernStatCard
                title={t("Ending Today")}
                count={attributes.endingTodayReservationsCount}
                icon={{ color: "warning", component: "hourglass_bottom" }}
              />
            </Grid>
          </Grid>
        </Grid>

        {/* 💰 Financial KPI Cards */}
        <Grid item xs={12}>
          <Grid container spacing={3}>
            {/* Today Revenue */}
            <Grid item xs={12} sm={6}>
              <ModernStatCard
                title={t("Today Revenue")}
                count={attributes.totalRevenueToday}
                icon={{ color: "success", component: "paid" }}
                isPrice={true}
              />
            </Grid>

            {/* This Month Revenue & Growth */}
            <Grid item xs={12} sm={6}>
              <ModernStatCard
                title={t("This Month Revenue")}
                count={attributes.totalRevenueThisMonth}
                percentage={{
                  color: isPositiveGrowth ? "success" : "error",
                  text: `${isPositiveGrowth ? "+" : ""}${growth}%`,
                }}
                icon={{ color: "dark", component: "trending_up" }}
                isPrice={true}
              />
            </Grid>
          </Grid>
        </Grid>

        {/* 🏆 Top Product Performances Listing Table */}
        <Grid item xs={12}>
          <Card sx={{ overflow: "hidden", borderRadius: "1rem" }}>
            <SalesTable title={t("Top 5 booked listings")} rows={topListingsRows} />
          </Card>
        </Grid>

        {/* 📊 Overviews & Analytical Timeline Charts */}
        <Grid item xs={12}>
          <GradientLineChart
            title={t("Reservation Overview")}
            description={
              <SoftBox display="flex" alignItems="center">
                <SoftBox
                  fontSize={size.lg}
                  color={isPositiveGrowth ? "success" : "error"}
                  mb={0.3}
                  mr={0.5}
                  lineHeight={0}
                >
                  <Icon sx={{ fontWeight: "bold" }}>
                    {isPositiveGrowth ? "arrow_upward" : "arrow_downward"}
                  </Icon>
                </SoftBox>
                <SoftTypography variant="button" color="text" fontWeight="medium">
                  {growth}% {isPositiveGrowth ? t("more") : t("less")}{" "}
                  <SoftTypography variant="button" color="text" fontWeight="regular">
                    ({t("Current vs. Last Month Revenue")})
                  </SoftTypography>
                </SoftTypography>
              </SoftBox>
            }
            chart={chartData}
          />
        </Grid>
      </Grid>
    </SoftBox>
  );
}

export default Dashboard;