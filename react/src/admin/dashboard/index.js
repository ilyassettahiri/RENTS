// react-router-dom components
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
import breakpoints from "assets/theme/base/breakpoints";

import CrudService from "services/cruds-service";

function Dashboard() {
  const { t } = useTranslation();
  const { size } = typography;

  // Use React Query to fetch dashboard data fields securely from the server
  const { data: dashboardData, isLoading, error } = useQuery({
    queryKey: ['dashboard'],
    queryFn: () => CrudService.getDashboard(),
  });

  const attributes = dashboardData?.data?.attributes;

  // Process and sanitize Top 5 Listings data rows
  const topListingsRows = useMemo(() => {
    if (!attributes?.topListingsThisMonths) return [];

    return attributes.topListingsThisMonths.map((listing) => ({
      title: [listing.picture, listing.title],
      reservations: `${listing.booking_count || 0} ${t("bookings")}`, 
      price: `${parseFloat(listing.price).toFixed(2)} ${listing.currency || 'dh'}`,
      status: listing.status || "Active",
    }));
  }, [attributes]);

  const currentMonthReservations = useMemo(() => {
    return attributes?.currentMonthReservationHistory || [];
  }, [attributes]);

  const lastMonthReservations = useMemo(() => {
    return attributes?.lastMonthReservationHistory || [];
  }, [attributes]);

  

  const chartData = useMemo(() => {
    const labels = currentMonthReservations.map((item) => {
      try {
        return format(new Date(item.date), "dd MMM");
      } catch (e) {
        return item.date;
      }
    });

    const currentData = currentMonthReservations.map((item) => item.count);
    
    // ⚡ FIX: Map lastMonthReservations to match the labels length so Chart.js doesn't crash/offset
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

  return (
    <SoftBox py={3}>
      <Grid container spacing={3}>
        
        {/* 📈 Real-time Summary Cards Section */}
        <Grid item xs={12}>
          <Grid container spacing={3}>
            <Grid item xs={12} sm={6} xl={4}>
              <MiniStatisticsCard
                title={{ text: t("Today Reservations"), fontWeight: "bold" }}
                count={attributes.totalReservationsToday}
                percentage={{ color: "success", text: "0%" }}
                icon={{ color: "info", component: "calendar_today" }}
              />
            </Grid>

            

            <Grid item xs={12} sm={6} xl={4}>
              <MiniStatisticsCard
                title={{ text: t("Today Revenue"), fontWeight: "bold" }}
                count={attributes.totalRevenueToday}
                percentage={{ color: "success", text: "0%" }}
                icon={{ color: "success", component: "paid" }}
                isPrice={true}
              />
            </Grid>

            <Grid item xs={12} sm={6} xl={4}>
              <MiniStatisticsCard
                title={{ text: t("This Month Revenue"), fontWeight: "bold" }}
                count={attributes.totalRevenueThisMonth}
                percentage={{ color: "success", text: "0%" }}
                icon={{ color: "info", component: "shopping_cart" }}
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
                <SoftBox fontSize={size.lg} color="success" mb={0.3} mr={0.5} lineHeight={0}>
                  <Icon sx={{ fontWeight: "bold" }}>arrow_upward</Icon>
                </SoftBox>
                <SoftTypography variant="button" color="text" fontWeight="medium">
                  0% {t("more")}{" "}
                  <SoftTypography variant="button" color="text" fontWeight="regular">
                    ({t("Current vs. Last Month")})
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