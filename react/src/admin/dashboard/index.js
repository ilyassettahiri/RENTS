import { useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useQuery } from '@tanstack/react-query';
import { format } from 'date-fns';
import { useTranslation } from 'react-i18next';

// @mui material components
import Grid from "@mui/material/Grid";
import Icon from "@mui/material/Icon";
import Card from "@mui/material/Card";
import CircularProgress from "@mui/material/CircularProgress";

// Soft UI Dashboard PRO React components
import SoftBox from "components/SoftBox";
import SoftTypography from "components/SoftTypography";

import MiniStatisticsCard from "examples/Cards/StatisticsCards/MiniStatisticsCard";
import SalesTable from "examples/Tables/SalesTable";
import GradientLineChart from "examples/Charts/LineCharts/GradientLineChart";

// Soft UI Dashboard PRO React base styles
import typography from "assets/theme/base/typography";

import CrudService from "services/cruds-service";

function Dashboard() {
  const { t } = useTranslation();
  const { size } = typography;

  // Fetch dashboard metrics
  const { data: dashboardData, isLoading, error } = useQuery({
    queryKey: ['dashboard'],
    queryFn: () => CrudService.getDashboard(),
  });

  const attributes = dashboardData?.data?.attributes;

  // Process Top 5 Listings
  const topListingsRows = useMemo(() => {
    if (!attributes?.topListingsThisMonths) return [];

    return attributes.topListingsThisMonths.map((listing) => ({
      title: [listing.picture, listing.title],
      reservations: `${listing.booking_count || 0} ${t("bookings")}`, 
      price: `${parseFloat(listing.price).toFixed(2)} ${listing.currency || 'dh'}`,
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
        
        {/* 📈 Operational Status & Financial KPI Cards */}
        <Grid item xs={12}>
          <Grid container spacing={3}>
            
            {/* 🟢 Active Reservations */}
            <Grid item xs={12} sm={4} md={4} xl={4}>
              <MiniStatisticsCard
                title={{ text: t("Active Reservations"), fontWeight: "bold" }}
                count={attributes.activeReservationsCount || 0}
                icon={{ color: "success", component: "directions_car" }}
              />
            </Grid>

            {/* ⏳ Upcoming Reservations */}
            <Grid item xs={12} sm={4} md={4} xl={4}>
              <MiniStatisticsCard
                title={{ text: t("Upcoming"), fontWeight: "bold" }}
                count={attributes.upcomingReservationsCount || 0}
                icon={{ color: "info", component: "event" }}
              />
            </Grid>

            {/* 🔔 Ending Today */}
            <Grid item xs={12} sm={4} md={4} xl={4}>
              <MiniStatisticsCard
                title={{ text: t("Ending Today"), fontWeight: "bold" }}
                count={attributes.endingTodayReservationsCount || 0}
                icon={{ color: "warning", component: "alarm" }}
              />
            </Grid>

            

          </Grid>
        </Grid>


        <Grid item xs={12}>
          <Grid container spacing={3}>
            

            {/* 💰 Today Revenue */}
            <Grid item xs={12} sm={6} md={4} xl={6}>
              <MiniStatisticsCard
                title={{ text: t("Today Revenue"), fontWeight: "bold" }}
                count={attributes.totalRevenueToday || 0}
                icon={{ color: "success", component: "payments" }}
                isPrice={true}
              />
            </Grid>

            {/* 📊 This Month Revenue & Growth */}
            <Grid item xs={12} sm={6} md={4} xl={6}>
              <MiniStatisticsCard
                title={{ text: t("This Month Revenue"), fontWeight: "bold" }}
                count={attributes.totalRevenueThisMonth || 0}
                percentage={{
                  color: isPositiveGrowth ? "success" : "error",
                  text: `${isPositiveGrowth ? '+' : ''}${growth}%`,
                }}
                icon={{ color: "dark", component: "account_balance_wallet" }}
                isPrice={true}
              />
            </Grid>

          </Grid>
        </Grid>


        {/* 🏆 Top Product Performances Listing Table */}
        <Grid item xs={12}>
          <Card sx={{ overflow: "hidden" }}>
            <SalesTable title={t("Top 5 booked listings")} rows={topListingsRows} />
          </Card>
        </Grid>

        {/* 📊 Overviews & Analytical Timeline Charts */}
        <Grid item xs={12}>
          <GradientLineChart
            title={t("Reservation Overview")}
            description={
              <SoftBox display="flex" alignItems="center">
                <SoftBox fontSize={size.lg} color={isPositiveGrowth ? "success" : "error"} mb={0.3} mr={0.5} lineHeight={0}>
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