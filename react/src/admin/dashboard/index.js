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
import LinearProgress from "@mui/material/LinearProgress";

// Soft UI Dashboard PRO React components
import SoftBox from "components/SoftBox";
import SoftTypography from "components/SoftTypography";
import SoftBadge from "components/SoftBadge";
import GradientLineChart from "examples/Charts/LineCharts/GradientLineChart";

// Soft UI Dashboard PRO React base styles
import typography from "assets/theme/base/typography";

import CrudService from "services/cruds-service";
import TodayPanel from "admin/dashboard/components/TodayPanel";
import { formatMAD } from "admin/listing/all/product-price-sample";
import AvailabilityCheck from "admin/dashboard/components/AvailabilityCheck";
import DashboardHeader from "admin/dashboard/components/DashboardHeader";
import GettingStarted from "admin/dashboard/components/GettingStarted";
import LISTING_PLACEHOLDER from "utils/listing-placeholder";
import { unitLabel } from "utils/listing-labels";

/**
 * Modern Stat Card Component
 */
function ModernStatCard({ title, count, icon, percentage, isPrice = false }) {
  const { i18n } = useTranslation();
  // MAD like the rest of the dashboard (it said "DH" with decimals here)
  const formattedCount = isPrice ? formatMAD(Math.round(parseFloat(count || 0)), i18n.language) : (count || 0).toLocaleString(i18n.language === "fr" ? "fr-FR" : "en-GB");

  return (
    <Card
      sx={{
        p: 2,
        height: "100%",
        display: "flex",
        flexDirection: "column",
        borderRadius: "1rem",
        boxShadow: "0 4px 20px rgba(0, 0, 0, 0.05)",
        transition: "box-shadow .2s, transform .2s",
        "&:hover": { boxShadow: "0 10px 28px rgba(0, 0, 0, 0.08)", transform: "translateY(-1px)" },
      }}
    >
      {/* Compact so five fit in one row on large screens: icon + label, then the value */}
      <SoftBox display="flex" alignItems="center" gap={1} mb={1}>
        <Box
          sx={{
            width: 32,
            height: 32,
            flexShrink: 0,
            borderRadius: "0.6rem",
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
          <Icon sx={{ fontSize: "18px !important" }}>{icon.component}</Icon>
        </Box>
        <SoftTypography variant="caption" fontWeight="bold" color="text" lineHeight={1.25}>
          {title}
        </SoftTypography>
      </SoftBox>

      {/* The number is what sellers look for: larger (it rendered at body size) */}
      <SoftTypography
        variant="h4"
        fontWeight="bold"
        color="dark"
        lineHeight={1.15}
        sx={{ whiteSpace: "nowrap", fontSize: { xs: "1.5rem", lg: "1.75rem" }, letterSpacing: "-0.02em", mt: "auto" }}
      >
        {formattedCount}
      </SoftTypography>

      {percentage && (
        <SoftBox display="flex" alignItems="center" flexWrap="wrap" gap={0.5} mt={0.75}>
          <SoftTypography
            variant="caption"
            fontWeight="bold"
            color={percentage.color}
            sx={{
              bgcolor: percentage.color === "success" ? "rgba(45, 206, 137, 0.12)" : "rgba(245, 54, 92, 0.12)",
              px: 0.75,
              py: 0.2,
              borderRadius: "0.5rem",
            }}
          >
            {percentage.text}
          </SoftTypography>
          {percentage.label && (
            <SoftTypography variant="caption" color="text">
              {percentage.label}
            </SoftTypography>
          )}
        </SoftBox>
      )}
    </Card>
  );
}

/**
 * Modern Top Listings Cards Layout
 */
function ModernTopListings({ listings: allListings, title, t }) {
  const { i18n } = useTranslation();
  // Only listings that were booked: with no bookings this month the card used to rank 5 listings
  // at "0 bookings · 0% of top demand"
  const listings = useMemo(() => (allListings || []).filter((l) => Number(l.booking_count) > 0), [allListings]);
  const maxBookings = useMemo(() => {
    if (listings.length === 0) return 1;
    return Math.max(...listings.map((l) => Number(l.booking_count) || 0)) || 1;
  }, [listings]);

  if (listings.length === 0) {
    return (
      <Card sx={{ p: 3, borderRadius: "1rem" }}>
        <SoftTypography variant="h6" fontWeight="bold" color="dark">
          {title}
        </SoftTypography>
        <SoftTypography variant="button" color="text" fontWeight="regular" display="block" mt={1}>
          {t("No bookings yet this month. Bookings from rents.ma and the ones you record here will rank your listings.")}
        </SoftTypography>
      </Card>
    );
  }

  return (
    <Card sx={{ p: 3, borderRadius: "1rem", boxShadow: "0 4px 20px rgba(0, 0, 0, 0.05)" }}>
      <SoftBox display="flex" justifyContent="space-between" alignItems="center" mb={4}>
        <SoftBox>
          <SoftTypography variant="h6" fontWeight="bold" color="dark">
            {title}
          </SoftTypography>
        </SoftBox>
      </SoftBox>

      <Grid container spacing={3}>
        {listings.map((item, index) => {
          const bookingCount = Number(item.booking_count) || 0;
          const percentageOfMax = Math.round((bookingCount / maxBookings) * 100);
          const formattedPrice = formatMAD(item.price || 0, i18n.language);

          const imageSource = item.picture
            ? `${process.env.REACT_APP_IMAGE_LISTING_SMALL || ''}${item.picture}`
            : LISTING_PLACEHOLDER;

          return (
            <Grid item xs={12} key={item.id || index}>
              <Box
                sx={{
                  p: 2,
                  borderRadius: "0.75rem",
                  border: "1px solid #f1f5f9",
                  transition: "all 0.2s ease-in-out",
                  "&:hover": {
                    bgcolor: "#ffffff",
                    borderColor: "#e2e8f0",
                    boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
                    transform: "translateY(-1px)",
                  },
                }}
              >
                <Grid container spacing={2} alignItems="center">
                  {/* Rank Badge */}
                  <Grid item xs={12} sm={1} md={0.8}>
                    <Box
                      sx={{
                        width: 28,
                        height: 28,
                        borderRadius: "50%",
                        bgcolor: "#3447670a",
                        color: "#475569",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontWeight: 700,
                        fontSize: "12px",
                      }}
                    >
                      #{index + 1}
                    </Box>
                  </Grid>

                  {/* Combined Listing Image & Details */}
                  <Grid item xs={12} sm={6} md={5.2}>
                    <SoftBox display="flex" alignItems="center" gap={2}>
                      <Box
                        component="img"
                        src={imageSource}
                        alt={item.title || "Rental Asset"}
                        loading="lazy"
                        sx={{
                          width: "60px",
                          height: "60px",
                          aspectRatio: "1/1",
                          objectFit: "cover",
                          borderRadius: "12px",
                          boxShadow: ({ boxShadows: { md } }) => md,
                          display: "block",
                          flexShrink: 0,
                        }}
                      />
                      <SoftBox overflow="hidden">
                        <SoftTypography
                          variant="button"
                          fontWeight="medium"
                          color="text"
                          noWrap
                          display="block"
                        >
                          {item.title || t("Untitled listing")}
                        </SoftTypography>
                        <SoftTypography variant="caption" color="text" fontWeight="medium">
                          {formattedPrice} / {unitLabel(t, item.per, item.category)}
                        </SoftTypography>
                      </SoftBox>
                    </SoftBox>
                  </Grid>

                  {/* Booking Volume & Demand Progress */}
                  <Grid item xs={12} sm={3} md={4}>
                    <SoftBox display="flex" flexDirection="column" gap={0.5}>
                      <SoftBox display="flex" justifyContent="space-between" alignItems="center">
                        <SoftTypography variant="caption" fontWeight="medium" color="text">
                          {bookingCount} {bookingCount === 1 ? t("booking") : t("bookings")}
                        </SoftTypography>
                        <SoftTypography variant="caption" fontWeight="medium" color="text">
                          {percentageOfMax}% {t("of top demand")}
                        </SoftTypography>
                      </SoftBox>
                      <LinearProgress
                        variant="determinate"
                        value={percentageOfMax}
                        sx={{
                          height: 6,
                          borderRadius: 3,
                          bgcolor: "#1e90ff",
                          "& .MuiLinearProgress-bar": {
                            borderRadius: 3,
                            bgcolor: "#1e90ff",
                          },
                        }}
                      />
                    </SoftBox>
                  </Grid>

                  {/* Status Badge */}
                  <Grid
                    item
                    xs={12}
                    sm={2}
                    md={2}
                    sx={{ display: "flex", justifyContent: { xs: "flex-start", md: "flex-end" } }}
                  >
                    <SoftBadge status={item.status ? item.status.toLowerCase() : "active"} />
                  </Grid>
                </Grid>
              </Box>
            </Grid>
          );
        })}
      </Grid>
    </Card>
  );
}

function Dashboard() {
  const { t } = useTranslation();

  // Fetch dashboard metrics with fresh-data cache settings
  const { data: dashboardData, isLoading, error } = useQuery({
    queryKey: ["dashboard"],
    queryFn: () => CrudService.getDashboard(),
    staleTime: 0,
    refetchOnMount: "always",
    refetchOnWindowFocus: true,
  });

  const attributes = dashboardData?.data?.attributes;

  const currentMonthReservations = useMemo(() => {
    return attributes?.currentMonthReservationHistory || [];
  }, [attributes]);

  const lastMonthReservations = useMemo(() => {
    return attributes?.lastMonthReservationHistory || [];
  }, [attributes]);

  // Aggregate reservation counts for chart header summary
  const currentMonthTotalBookings = useMemo(() => {
    return currentMonthReservations.reduce((acc, curr) => acc + (Number(curr.count) || 0), 0);
  }, [currentMonthReservations]);


  // Compute Daily & Monthly Growth Rate Calculations
  const dailyGrowth = Number(attributes?.dailyRevenueGrowthPercentage || 0);
  const isPositiveDailyGrowth = dailyGrowth >= 0;
  
  const growth = Number(attributes?.revenueGrowthPercentage || 0);
  const isPositiveGrowth = growth >= 0;

  // Compare this month so far with the SAME days of last month. It compared with the whole of
  // last month, so on 2 December it showed "95.5% less" (1 booking vs 22) every month start.
  const today = new Date();
  const dayOfMonth = today.getDate();
  const dayOf = (item) => Number(String(item?.date || "").slice(8, 10)) || 0;
  const lastMonthSamePeriod = useMemo(
    () => lastMonthReservations.filter((r) => dayOf(r) <= dayOfMonth).reduce((acc, r) => acc + (Number(r.count) || 0), 0),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [lastMonthReservations, dayOfMonth]
  );

  // Reservation Overview badge: bookings this month so far vs the same days last month
  const bookingGrowth = lastMonthSamePeriod
    ? Math.round(((currentMonthTotalBookings - lastMonthSamePeriod) / lastMonthSamePeriod) * 1000) / 10
    : 0;
  const isPositiveBookingGrowth = bookingGrowth >= 0;

  // Process Chart Data: one point per day of this month up to today, last month's bookings on the
  // same day number. The two lists only hold days that had bookings, and last month's values were
  // matched by position (its 1st booking day under this month's 1st), not by date.
  const chartData = useMemo(() => {
    const byDay = (list) => {
      const map = {};
      list.forEach((r) => {
        const d = dayOf(r);
        if (d) map[d] = (map[d] || 0) + (Number(r.count) || 0);
      });
      return map;
    };
    const cur = byDay(currentMonthReservations);
    const last = byDay(lastMonthReservations);
    const days = Array.from({ length: dayOfMonth }, (_, i) => i + 1);
    const labels = days.map((d) => format(new Date(today.getFullYear(), today.getMonth(), d), "dd MMM"));

    return {
      labels,
      datasets: [
        {
          label: t("Current Month"),
          color: "info",
          data: days.map((d) => cur[d] || 0),
        },
        {
          label: t("Same days last month"),
          color: "dark",
          data: days.map((d) => last[d] || 0),
        },
      ],
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentMonthReservations, lastMonthReservations, dayOfMonth, t]);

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
      <Grid container spacing={{ xs: 2, md: 3 }}>
        {/* Greeting, date, today in one line, main actions */}
        <Grid item xs={12}>
          <DashboardHeader />
        </Grid>

        {/* New sellers: the steps to a store that gets bookings (hidden once done or dismissed) */}
        <Grid item xs={12} sx={{ "&:empty": { display: "none" } }}>
          <GettingStarted />
        </Grid>

        {/* Today: pickups, returns, tomorrow's pickups (with amount due, call / WhatsApp) */}
        <Grid item xs={12}>
          <TodayPanel />
        </Grid>


        {/* Operational Status Cards */}
        <Grid item xs={12}>
          <Grid container spacing={{ xs: 1.5, md: 3 }}>
            <Grid item xs={6} sm={4} lg={2.4}>
              <ModernStatCard
                title={t("Active Reservations")}
                count={attributes.activeReservationsCount}
                icon={{ color: "info", component: "key" }}
              />
            </Grid>
            <Grid item xs={6} sm={4} lg={2.4}>
              <ModernStatCard
                title={t("Upcoming")}
                count={attributes.upcomingReservationsCount}
                icon={{ color: "primary", component: "calendar_month" }}
              />
            </Grid>
            <Grid item xs={6} sm={4} lg={2.4}>
              <ModernStatCard
                title={t("Ending Today")}
                count={attributes.endingTodayReservationsCount}
                icon={{ color: "warning", component: "hourglass_bottom" }}
              />
            </Grid>

        {/* 💰 Financial KPI Cards (same row as the counts on large screens) */}
            {/* Today Revenue vs. Yesterday */}
            <Grid item xs={6} sm={6} lg={2.4}>
              <ModernStatCard
                title={t("Today Revenue")}
                count={attributes.totalRevenueToday}
                // No comparison until today has revenue: it showed a red "-100% vs yesterday"
                // every morning until the first booking of the day.
                percentage={
                  Number(attributes.totalRevenueToday) > 0
                    ? {
                        color: isPositiveDailyGrowth ? "success" : "error",
                        text: `${dailyGrowth > 0 ? "+" : ""}${dailyGrowth}%`,
                        label: t("vs yesterday"),
                      }
                    : null
                }
                icon={{ color: "success", component: "paid" }}
                isPrice={true}
              />
            </Grid>

            {/* This Month Revenue */}
            <Grid item xs={12} sm={6} lg={2.4}>
              <ModernStatCard
                title={t("This Month Revenue")}
                count={attributes.totalRevenueThisMonth}
                percentage={{
                  color: isPositiveGrowth ? "success" : "error",
                  text: `${growth > 0 ? "+" : ""}${growth}%`,
                  label: t("vs same days last month"),
                }}
                icon={{ color: "success", component: "trending_up" }}
                isPrice={true}
              />
            </Grid>
          </Grid>
        </Grid>

        {/* Which listings are free for given dates, with "Book" */}
        <Grid item xs={12}>
          <AvailabilityCheck />
        </Grid>

        {/* Modern Top Booked Listings Card Section */}
        <Grid item xs={12}>
          <ModernTopListings
            title={t("Top 5 booked listings this month")}
            listings={attributes.topListingsThisMonths || []}
            t={t}
          />
        </Grid>

        {/* 📈 Modern Analytical Timeline Chart */}
        <Grid item xs={12}>
          <Card
            sx={{
              p: 3,
              borderRadius: "1rem",
              boxShadow: "0 4px 20px rgba(0, 0, 0, 0.05)",
            }}
          >
            {/* Modern Header Row */}
            <SoftBox
              display="flex"
              flexDirection={{ xs: "column", sm: "row" }}
              justifyContent="space-between"
              alignItems={{ xs: "flex-start", sm: "center" }}
              gap={2}
              mb={2}
            >
              <SoftBox>
                <SoftBox display="flex" alignItems="center" gap={1.5} mb={0.5}>
                  <SoftTypography variant="h6" fontWeight="bold" color="dark">
                    {t("Reservation Overview")}
                  </SoftTypography>
                  {/* only when there is a month to compare with (it said "0% more" for 0 vs 0) */}
                  {lastMonthSamePeriod > 0 && (
                  <SoftBox
                    display="flex"
                    alignItems="center"
                    gap={0.5}
                    sx={{
                      bgcolor: isPositiveBookingGrowth ? "rgba(45, 206, 137, 0.12)" : "rgba(245, 54, 92, 0.12)",
                      color: isPositiveBookingGrowth ? "#2dce89" : "#f5365c",
                      px: 1.2,
                      py: 0.4,
                      borderRadius: "0.5rem",
                      fontSize: "0.75rem",
                      fontWeight: 700,
                    }}
                  >
                    <Icon sx={{ fontSize: "14px !important", fontWeight: "bold" }}>
                      {isPositiveBookingGrowth ? "arrow_upward" : "arrow_downward"}
                    </Icon>
                    {Math.abs(bookingGrowth)}% {isPositiveBookingGrowth ? t("more") : t("less")}
                  </SoftBox>
                  )}
                </SoftBox>
                <SoftTypography variant="caption" color="text" fontWeight="regular">
                  {t("Bookings per day this month, compared with the same days last month")}
                </SoftTypography>
              </SoftBox>

              {/* Dataset Legend Pills */}
              <SoftBox display="flex" alignItems="center" gap={2} flexWrap="wrap">
                <SoftBox
                  display="flex"
                  alignItems="center"
                  gap={1}
                  sx={{
                    bgcolor: "#f8fafc",
                    px: 1.5,
                    py: 0.75,
                    borderRadius: "0.75rem",
                    border: "1px solid #f1f5f9",
                  }}
                >
                  <Box sx={{ width: 10, height: 10, borderRadius: "50%", bgcolor: "#1e90ff" }} />
                  <SoftBox display="flex" flexDirection="column">
                    <SoftTypography variant="caption" fontWeight="bold" color="dark" lineHeight={1}>
                      {currentMonthTotalBookings}
                    </SoftTypography>
                    <SoftTypography variant="caption" color="text" fontSize="10px" lineHeight={1} mt={0.3}>
                      {t("Current Month")}
                    </SoftTypography>
                  </SoftBox>
                </SoftBox>

                <SoftBox
                  display="flex"
                  alignItems="center"
                  gap={1}
                  sx={{
                    bgcolor: "#f8fafc",
                    px: 1.5,
                    py: 0.75,
                    borderRadius: "0.75rem",
                    border: "1px solid #f1f5f9",
                  }}
                >
                  <Box sx={{ width: 10, height: 10, borderRadius: "50%", bgcolor: "#344767" }} />
                  <SoftBox display="flex" flexDirection="column">
                    <SoftTypography variant="caption" fontWeight="bold" color="dark" lineHeight={1}>
                      {lastMonthSamePeriod}
                    </SoftTypography>
                    <SoftTypography variant="caption" color="text" fontSize="10px" lineHeight={1} mt={0.3}>
                      {t("Same days last month")}
                    </SoftTypography>
                  </SoftBox>
                </SoftBox>
              </SoftBox>
            </SoftBox>

            {/* Gradient Line Chart Container */}
           
              <GradientLineChart
                title=""
                description=""
                chart={chartData}
                height="300px"
              />
            
          </Card>
        </Grid>
      </Grid>
    </SoftBox>
  );
}

export default Dashboard;