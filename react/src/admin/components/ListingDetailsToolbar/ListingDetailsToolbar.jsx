import React, { useMemo } from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { format, isValid } from "date-fns";

// @mui material components
import Stack from "@mui/material/Stack";
import Card from "@mui/material/Card";
import Tooltip from "@mui/material/Tooltip";
import IconButton from "@mui/material/IconButton";

// @mui icons
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import VisibilityIcon from "@mui/icons-material/Visibility";
import EditIcon from "@mui/icons-material/Edit";
import AddIcon from "@mui/icons-material/Add";

// Soft UI Dashboard PRO React components
import SoftBox from "components/SoftBox";
import SoftTypography from "components/SoftTypography";
import SoftButton from "components/SoftButton";
import SoftBadge from "components/SoftBadge";
import Image from "components/image";
import LISTING_PLACEHOLDER from "utils/listing-placeholder";

export function ListingDetailsToolbar({
  status,
  backLink,
  createdAt,
  listingNumber,
  title,
  picture,
  clickEditHandler,
  clickAddHandler,
  clickOpenHandler,
}) {
  const { t, i18n } = useTranslation();
  const isFr = i18n.language === "fr";

  // Safe Date Formatting
  const formattedDate = useMemo(() => {
    if (!createdAt) return "";
    const parsedDate = typeof createdAt === "string" ? new Date(createdAt) : createdAt;
    // 24-hour time in French ("11:11", not "11:11 AM")
    return isValid(parsedDate) ? format(parsedDate, isFr ? "d MMM yyyy, HH:mm" : "d MMM yyyy, h:mm a") : "";
  }, [createdAt, isFr]);

  const statusKey = status ? status.toLowerCase() : "pending";

  // Construct image source with fallback
  const imageSource = picture
    ? `${process.env.REACT_APP_IMAGE_LISTING_SMALL}${picture}`
    : LISTING_PLACEHOLDER;

  return (
    <Card
      sx={{
        p: 2.5,
        borderRadius: "1rem",
        boxShadow: "0 4px 20px rgba(0, 0, 0, 0.05)",
        mb: 3,
      }}
    >
      <Stack
        direction={{ xs: "column", md: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "flex-start", md: "center" }}
        spacing={2}
      >
        {/* Navigation & Title Group. Full width on phones: in the column layout it took the width
            of the whole title (864px) and the title / date were cut at the card edge, not with "…" */}
        <Stack direction="row" alignItems="center" spacing={2} sx={{ minWidth: 0, maxWidth: "100%", width: { xs: "100%", md: "auto" } }}>
          <Tooltip title={t("Back to list")}>
            <IconButton
              component={Link}
              to={backLink}
              sx={{
                bgcolor: "#f8fafc",
                border: "1px solid #e2e8f0",
                borderRadius: "0.75rem",
                width: 42,
                height: 42,
                transition: "all 0.2s ease-in-out",
                "&:hover": {
                  bgcolor: "#ffffff",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                  transform: "translateX(-2px)",
                },
              }}
            >
              <ArrowBackIcon sx={{ fontSize: "20px", color: "#475569" }} />
            </IconButton>
          </Tooltip>

          {/* Listing Image Thumbnail */}
          <SoftBox
            width="3.75rem"
            minWidth="3.75rem"
            height="3.75rem"
            sx={{
              borderRadius: "12px",
              overflow: "hidden",
              boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
              flexShrink: 0,
            }}
          >
            <Image
              src={imageSource}
              alt={title || "Listing Thumbnail"}
              ratio="1/1"
              width="100%"
              height="100%"
              sx={{
                objectFit: "cover",
                width: "100%",
                height: "100%",
              }}
            />
          </SoftBox>

          


          <SoftBox display="flex" flexDirection="column" minWidth={0} sx={{ flex: 1 }}>
            <SoftBox display="flex" alignItems="center" gap={1.5} minWidth={0}>
              <SoftTypography
                variant="h5"
                fontWeight="bold"
                color="dark"
                noWrap
                sx={{
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                  display: "block",
                }}
              >
                {title || `${t("Listing")} #${listingNumber}`}
              </SoftTypography>

              {/* Soft UI Badge */}
              <SoftBadge status={statusKey} />

              <Tooltip title={t("Preview Live Listing")}>
                <IconButton
                  onClick={clickOpenHandler}
                  size="small"
                  sx={{
                    bgcolor: "#f1f5f9",
                    borderRadius: "0.5rem",
                    p: 0.6,
                    transition: "all 0.2s ease-in-out",
                    "&:hover": { bgcolor: "#e2e8f0" },
                    flexShrink: 0,
                  }}
                >
                  <VisibilityIcon sx={{ fontSize: "18px", color: "#64748b" }} />
                </IconButton>
              </Tooltip>
            </SoftBox>

            <SoftBox display="flex" alignItems="center" flexWrap="wrap" columnGap={1} mt={0.5}>
              <SoftTypography variant="caption" color="text" fontWeight="medium">
                {t("Listing")} #{listingNumber}
              </SoftTypography>
              {formattedDate && (
                <>
                  <SoftTypography variant="caption" color="text">
                    •
                  </SoftTypography>
                  <SoftTypography variant="caption" color="text" fontWeight="regular">
                    {t("Created on")} {formattedDate}
                  </SoftTypography>
                </>
              )}
            </SoftBox>
          </SoftBox>



        </Stack>

        {/* Action Controls */}
        {/* Wraps on phones: "Créer une annonce" ran off the right edge next to "Éditer" */}
        <Stack direction="row" alignItems="center" spacing={1.5} useFlexGap flexWrap="wrap" width={{ xs: "100%", md: "auto" }}>
          {/* Optional: the edit page passes neither (an "Edit" button on the edit page did nothing) */}
          {clickEditHandler && (
            <SoftButton
              variant="gradient"
              color="dark"
              onClick={clickEditHandler}
              startIcon={<EditIcon />}
              sx={{ flex: { xs: "1 1 auto", md: "none" } }}
            >
              {t("Edit")}
            </SoftButton>
          )}

          {clickAddHandler && (
            <SoftButton
              variant="gradient"
              color="info"
              onClick={clickAddHandler}
              startIcon={<AddIcon />}
              sx={{ flex: { xs: "1 1 auto", md: "none" } }}
            >
              {t("Create Listing")}
            </SoftButton>
          )}
        </Stack>
      </Stack>
    </Card>
  );
}

ListingDetailsToolbar.defaultProps = {
  status: "pending",
  createdAt: null,
  title: "",
  picture: "",
};

ListingDetailsToolbar.propTypes = {
  status: PropTypes.string,
  backLink: PropTypes.string.isRequired,
  createdAt: PropTypes.oneOfType([PropTypes.string, PropTypes.instanceOf(Date)]),
  listingNumber: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  title: PropTypes.string,
  picture: PropTypes.string,
  clickAddHandler: PropTypes.func,
  clickOpenHandler: PropTypes.func.isRequired,
  clickEditHandler: PropTypes.func,
};