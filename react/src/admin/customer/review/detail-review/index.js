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
import HttpService from "services/http.service";
import { toast } from "components/snackbar";
import LISTING_PLACEHOLDER from "utils/listing-placeholder";
import publicListingUrl from "utils/public-listing-url";

// reviews.status only allows these three values (the old options approved / pending / spam were
// refused by the database, and a failed save was only logged to the console).
const STATUS_VALUES = ["published", "hidden", "archived"];

export default function DetailReview() {
  const { t, i18n } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedStatus, setSelectedStatus] = useState("");
  const [initialStatus, setInitialStatus] = useState("");
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  // Public reply (shown under the review on the listing page). The endpoint existed but saved
  // invalid status values, so no reply could be posted from anywhere; the dashboard had no form.
  const [replyText, setReplyText] = useState("");
  const [postingReply, setPostingReply] = useState(false);
  const postReply = async () => {
    const a = data?.attributes || {};
    const message = replyText.trim();
    if (!message) return;
    setPostingReply(true);
    try {
      await HttpService.post(`reviews/${a.listing_category || "listing"}/${a.listing_url || "review"}/reviews/${id}/reply`, { message });
      toast.success(t("Reply posted. Customers will see it under the review on rents.ma."));
      setReplyText("");
      fetchReviewDetail();
    } catch (e) {
      toast.error(e?.message ? t(e.message) : t("The reply could not be posted."));
    } finally {
      setPostingReply(false);
    }
  };

  const fetchReviewDetail = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await CrudService.getReview(id);
      const root = response.data?.data || response.data;
      setData(root);

      const status = root?.attributes?.status || "published";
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
      toast.success(t("Review status saved."));
    } catch (error) {
      toast.error(error?.message ? t(error.message) : t("The status could not be saved. Please try again."));
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const getStatusBadgeColor = (status) => {
    switch ((status || "").toLowerCase()) {
      case "published":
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
  const statusOptions = STATUS_VALUES.map((v) => ({
    value: v,
    label: { published: t("Published"), hidden: t("Hidden"), archived: t("Archived") }[v],
  }));
  const listingImage = attrs.listing_picture
    ? `${process.env.REACT_APP_IMAGE_LISTING_SMALL || ""}${attrs.listing_picture}`
    : LISTING_PLACEHOLDER;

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
            statusOptions={statusOptions}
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

            {/* Public reply */}
            <Card sx={{ p: 3 }}>
              <SoftTypography variant="h6" fontWeight="bold">
                {t("Your public reply")}
              </SoftTypography>
              <SoftTypography variant="caption" color="text" display="block" mb={1.5}>
                {t("Shown under the review on your listing page. Thank happy customers; answer criticism calmly, it reassures future customers.")}
              </SoftTypography>
              {(attrs.replies || []).map((r) => (
                <SoftBox key={r.id} p={1.5} mb={1} borderRadius="md" sx={{ bgcolor: r.mine ? "#f0f9ff" : "#f8f9fa", border: "1px solid #eef0f3" }}>
                  <SoftTypography variant="caption" fontWeight="bold" display="block">
                    {r.mine ? t("You") : r.name}
                    {r.created_at ? ` · ${new Date(r.created_at).toLocaleDateString()}` : ""}
                  </SoftTypography>
                  <SoftTypography variant="button" fontWeight="regular">
                    {r.message}
                  </SoftTypography>
                </SoftBox>
              ))}
              <SoftBox
                component="textarea"
                value={replyText}
                onChange={(e) => setReplyText(e.target.value.slice(0, 255))}
                rows={3}
                placeholder={t("Thank you for your review! We hope to see you again soon.")}
                aria-label={t("Your public reply")}
                sx={{
                  width: "100%",
                  boxSizing: "border-box",
                  p: 1.5,
                  border: "1px solid #d2d6da",
                  borderRadius: "0.5rem",
                  fontFamily: "inherit",
                  fontSize: "0.875rem",
                  resize: "vertical",
                }}
              />
              <SoftBox display="flex" justifyContent="space-between" alignItems="center" mt={1}>
                <SoftTypography variant="caption" color="text">
                  {replyText.length}/255
                </SoftTypography>
                <SoftButton variant="gradient" color="info" size="small" onClick={postReply} disabled={postingReply || !replyText.trim()}>
                  {postingReply ? t("Posting...") : t("Post reply")}
                </SoftButton>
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
                            {t("Listing ID")}: <strong>#{attrs.listing_id}</strong>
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
                      {/* the review as customers see it, under the listing on rents.ma */}
                      {attrs.listing_url && attrs.listing_city && (
                        <SoftTypography
                          component="a"
                          href={publicListingUrl({ category: attrs.listing_category, url: attrs.listing_url, city: attrs.listing_city, lang: i18n.language === "fr" ? "fr" : "en" })}
                          target="_blank"
                          rel="noopener noreferrer"
                          variant="caption"
                          color="info"
                          fontWeight="bold"
                          mt={1}
                        >
                          {t("View on rents.ma")} ↗
                        </SoftTypography>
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
              <SoftTypography variant="h6" fontWeight="bold">
                {t("Visibility on rents.ma")}
              </SoftTypography>
              <SoftTypography variant="caption" color="text" display="block" mb={1}>
                {t("Published reviews show on your listing page and count in its rating. Hidden and archived reviews are only visible to you.")}
              </SoftTypography>

              <SoftBox mt={1}>
                <SoftSelect
                  value={{
                    value: selectedStatus,
                    label: statusOptions.find((o) => o.value === selectedStatus)?.label || selectedStatus,
                  }}
                  options={statusOptions}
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