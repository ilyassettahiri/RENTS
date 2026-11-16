/* eslint-disable react/prop-types */
import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { format } from "date-fns";

// @mui material components
import Grid from "@mui/material/Grid";
import Card from "@mui/material/Card";
import Icon from "@mui/material/Icon";
import Rating from "@mui/material/Rating";
import Divider from "@mui/material/Divider";
import CircularProgress from "@mui/material/CircularProgress";
import Tooltip from "@mui/material/Tooltip";
import IconButton from "@mui/material/IconButton";

// Soft UI Dashboard PRO React components
import SoftBox from "components/SoftBox";
import SoftTypography from "components/SoftTypography";
import SoftButton from "components/SoftButton";
import SoftBadge from "components/SoftBadge";
import SoftSelect from "components/SoftSelect";
import Image from "components/image";

import { CustomerDetailsToolbar } from "admin/components/CustomerDetailsToolbar/CustomerDetailsToolbar";
import CrudService from "services/cruds-service";

export default function DetailReview() {
  const { t } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedStatus, setSelectedStatus] = useState("");
  const [initialStatus, setInitialStatus] = useState("");
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  const fetchReviewDetail = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await CrudService.getReview(id);
      const root = response.data?.data || response.data;
      setData(root);

      const status = root?.attributes?.status || "pending";
      setSelectedStatus(status);
      setInitialStatus(status);
    } catch (error) {
      console.error("Error fetching review details:", error);
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (id) {
      fetchReviewDetail();
    }
  }, [id, fetchReviewDetail]);

  const handleStatusChange = (option) => {
    setSelectedStatus(option.value);
  };

  const handleSaveStatus = async () => {
    setIsUpdatingStatus(true);
    try {
      const payload = { status: selectedStatus };
      await CrudService.updateReviewStatus(payload, id);

      setData((prev) => ({
        ...prev,
        attributes: {
          ...prev.attributes,
          status: selectedStatus,
        },
      }));
      setInitialStatus(selectedStatus);
    } catch (error) {
      console.error(`Error updating review status:`, error);
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const getStatusBadgeColor = (status) => {
    switch ((status || "").toLowerCase()) {
      case "approved":
      case "active":
        return "success";
      case "pending":
        return "warning";
      case "hidden":
      case "archived":
        return "secondary";
      case "spam":
      case "cancelled":
        return "error";
      default:
        return "info";
    }
  };

  if (isLoading) {
    return (
      <SoftBox display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress color="info" />
      </SoftBox>
    );
  }

  const attrs = data?.attributes || {};
  const listingImage = attrs.listing_picture
    ? `${process.env.REACT_APP_IMAGE_LISTING_SMALL || ""}${attrs.listing_picture}`
    : "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=400&q=80";

  const ratingValue = Number(attrs.rating || 0);
  const formattedDate = attrs.created_at
    ? format(new Date(attrs.created_at), "PPP p")
    : "-";

  return (
    <SoftBox my={3}>
      {/* Top Header Navigation */}
      {data && (
        <SoftBox mb={3}>
          <CustomerDetailsToolbar
            backLink="/customers/reviews"
            customerNumber={id}
            createdAt={attrs.created_at}
            status={attrs.status}
            title={t("Customer Review")}
            idname="Review"
            clickAddHandler={() => navigate("/customers/reviews")}
            statusOptions={[
              { value: "approved", label: t("Approved") },
              { value: "pending", label: t("Pending") },
              { value: "hidden", label: t("Hidden") },
              { value: "spam", label: t("Spam") },
            ]}
          />
        </SoftBox>
      )}

      <Grid container spacing={3}>
        {/* Left Column: Review Content & Rated Listing */}
        <Grid item xs={12} lg={8}>
          <Stack spacing={3}>
            {/* Review Card */}
            <Card sx={{ p: 3 }}>
              <SoftBox display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <SoftBox display="flex" alignItems="center" gap={1.5}>
                  <Rating value={ratingValue} precision={0.5} readOnly size="large" />
                  <SoftTypography variant="h5" fontWeight="bold" color="dark">
                    {ratingValue.toFixed(1)} / 5.0
                  </SoftTypography>
                </SoftBox>

                <SoftBadge
                  badgeContent={t(attrs.status || "pending")}
                  color={getStatusBadgeColor(attrs.status)}
                  variant="gradient"
                  size="md"
                />
              </SoftBox>

              <Divider sx={{ my: 2 }} />

              <SoftBox my={2}>
                <SoftTypography variant="caption" color="text" textTransform="uppercase" fontWeight="bold" display="block" mb={1}>
                  {t("Review Description")}
                </SoftTypography>
                <SoftBox
                  bgColor="grey-100"
                  borderRadius="lg"
                  p={2.5}
                  sx={{
                    borderLeft: (theme) => `4px solid ${theme.palette.info.main}`,
                  }}
                >
                  <SoftTypography variant="body2" color="dark" sx={{ fontStyle: "italic", lineHeight: 1.6 }}>
                    &ldquo;{attrs.description || t("No detailed feedback provided.")}&rdquo;
                  </SoftTypography>
                </SoftBox>
              </SoftBox>

              <SoftBox display="flex" justifyContent="space-between" alignItems="center" mt={3}>
                <SoftTypography variant="caption" color="text">
                  📅 {t("Submitted on")}: <strong>{formattedDate}</strong>
                </SoftTypography>
                {attrs.like !== undefined && (
                  <SoftTypography variant="caption" color="text">
                    👍 {t("Recommended")}: <strong>{attrs.like ? t("Yes") : t("No")}</strong>
                  </SoftTypography>
                )}
              </SoftBox>
            </Card>

            {/* Reviewed Listing Item Card */}
            <Card sx={{ p: 3 }}>
              <SoftTypography variant="h6" fontWeight="bold" mb={2}>
                {t("Reviewed Listing")}
              </SoftTypography>

              <SoftBox bgColor="grey-100" borderRadius="xl" p={2}>
                <Grid container spacing={2} alignItems="center">
                  <Grid item xs={12} sm={3} md={2.5}>
                    <Image
                      src={listingImage}
                      alt={attrs.listing_title || "Listing Image"}
                      ratio="1/1"
                      width="100%"
                      sx={{
                        borderRadius: "12px",
                        boxShadow: ({ boxShadows: { md } }) => md,
                        objectFit: "cover",
                      }}
                    />
                  </Grid>

                  <Grid item xs={12} sm={9} md={9.5}>
                    <SoftBox display="flex" flexDirection="column">
                      <SoftTypography variant="h6" fontWeight="bold" color="dark" gutterBottom>
                        {attrs.listing_title || t("Listing Unavailable")}
                      </SoftTypography>

                      {attrs.listing_id && (
                        <SoftBox mt={1} display="flex" alignItems="center" gap={1}>
                          <SoftTypography variant="caption" color="text">
                            Listing ID: <strong>#{attrs.listing_id}</strong>
                          </SoftTypography>
                          <Tooltip title={t("View Listing")} placement="top">
                            <IconButton
                              size="small"
                              color="info"
                              onClick={() => navigate(`/listing/detail-listing/${attrs.listing_id}`)}
                            >
                              <Icon>open_in_new</Icon>
                            </IconButton>
                          </Tooltip>
                        </SoftBox>
                      )}
                    </SoftBox>
                  </Grid>
                </Grid>
              </SoftBox>
            </Card>
          </Stack>
        </Grid>

        {/* Right Column: Customer Details & Moderation Controls */}
        <Grid item xs={12} lg={4}>
          <Stack spacing={3}>
            {/* Reviewer / Customer Info Card */}
            <Card sx={{ p: 2.5 }}>
              <SoftTypography variant="h6" fontWeight="bold" mb={1}>
                {t("Reviewer Details")}
              </SoftTypography>
              <Divider sx={{ my: 1 }} />

              <SoftBox display="flex" flexDirection="column" gap={1.5} mt={1}>
                <SoftBox>
                  <SoftTypography variant="caption" color="text" textTransform="uppercase" fontWeight="bold">
                    {t("Customer Name")}
                  </SoftTypography>
                  <SoftTypography variant="body2" fontWeight="bold" color="dark">
                    {attrs.name || t("Anonymous")}
                  </SoftTypography>
                </SoftBox>

                <SoftBox>
                  <SoftTypography variant="caption" color="text" textTransform="uppercase" fontWeight="bold">
                    {t("Email Address")}
                  </SoftTypography>
                  <SoftTypography variant="body2" fontWeight="medium">
                    {attrs.email ? (
                      <a href={`mailto:${attrs.email}`} style={{ textDecoration: "none", color: "inherit" }}>
                        ✉️ {attrs.email}
                      </a>
                    ) : (
                      t("N/A")
                    )}
                  </SoftTypography>
                </SoftBox>
              </SoftBox>
            </Card>

            {/* Review Status Control Card */}
            <Card sx={{ p: 2.5 }}>
              <SoftTypography variant="h6" fontWeight="bold" mb={1}>
                {t("Moderation Status")}
              </SoftTypography>

              <SoftBox mt={1}>
                <SoftSelect
                  value={{
                    value: selectedStatus,
                    label: selectedStatus.toUpperCase() || t("Select Status"),
                  }}
                  options={[
                    { value: "approved", label: t("Approved") },
                    { value: "pending", label: t("Pending") },
                    { value: "hidden", label: t("Hidden") },
                    { value: "spam", label: t("Spam") },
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
    </SoftBox>
  );
}

// Stack layout helper component
function Stack({ children, spacing = 2 }) {
  return (
    <SoftBox display="flex" flexDirection="column" gap={spacing}>
      {children}
    </SoftBox>
  );
}