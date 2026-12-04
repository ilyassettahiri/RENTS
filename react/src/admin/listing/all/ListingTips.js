/* eslint-disable react/prop-types */
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";

import Card from "@mui/material/Card";

import SoftBox from "components/SoftBox";
import SoftButton from "components/SoftButton";
import SoftTypography from "components/SoftTypography";
import { Iconify } from "components/iconify";

import HttpService from "services/http.service";

// "Improve your listings": above the listings table, what to fix on each listing so it gets
// more bookings (from GET seller-listings/tips). Worst listings first; hidden when nothing
// needs fixing. The seller can fold it away (remembered on this device).

const ISSUE_TEXT = {
  no_photos: "No photos",
  few_photos: "Add more photos (3 or more)",
  short_description: "Description too short",
  no_address: "No address",
  no_price: "No price",
  short_title: "Title too short",
  copy_title: 'Still titled "(copy)"',
  // The backend flags listings older than 30 days, so "in 90 days" could be untrue
  no_bookings_90d: "No recent bookings",
  long_stay_in_text: "Weekly or monthly rates not set",
};

const HINTS = {
  no_photos: "Listings without photos almost never get booked.",
  few_photos: "Show the vehicle from several angles: front, side, dashboard.",
  short_description: "Describe the model, condition, what is included (helmet, insurance...).",
  copy_title: "This copy still has the original's title. Rename it before activating it.",
  no_bookings_90d: "Try better photos or a lower price.",
  long_stay_in_text: "Your text mentions weekly or monthly rates. Edit the listing and enter them below the price, so bookings get the right total. The price itself should be your 1-day price.",
};

const FOLD_KEY = "rents.listingTips.folded";
const readFolded = () => {
  try {
    return localStorage.getItem(FOLD_KEY) === "1";
  } catch (e) {
    return false;
  }
};

const scoreColor = (s) => (s < 50 ? "#dc2626" : s < 75 ? "#ea580c" : "#16a34a");

export default function ListingTips() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [folded, setFolded] = useState(readFolded);
  const [showAll, setShowAll] = useState(false);

  const { data } = useQuery({
    queryKey: ["listing-tips"],
    queryFn: () => HttpService.get("seller-listings/tips"),
    staleTime: 60 * 1000,
  });

  const rows = data?.data || [];
  if (!rows.length) return null;

  const toggle = () => {
    const next = !folded;
    setFolded(next);
    try {
      localStorage.setItem(FOLD_KEY, next ? "1" : "0");
    } catch (e) {
      // private mode: just not remembered
    }
  };

  const visible = showAll ? rows : rows.slice(0, 3);

  return (
    <Card sx={{ mb: 3 }}>
      <SoftBox p={2} display="flex" alignItems="center" justifyContent="space-between" gap={1} sx={{ cursor: "pointer" }} onClick={toggle}>
        <SoftBox display="flex" alignItems="center" gap={1} minWidth={0}>
          <Iconify icon="solar:info-circle-bold" width={22} style={{ color: "#0ea5e9", flexShrink: 0 }} />
          <SoftBox minWidth={0}>
            <SoftTypography variant="h6">{t("Improve your listings")}</SoftTypography>
            <SoftTypography variant="caption" color="text">
              {t("{{count}} of {{total}} listings could get more bookings", { count: rows.length, total: data?.meta?.listings ?? rows.length })}
            </SoftTypography>
          </SoftBox>
        </SoftBox>
        <Iconify icon={folded ? "eva:arrow-ios-downward-fill" : "eva:arrow-ios-upward-fill"} width={20} />
      </SoftBox>

      {!folded && (
        <SoftBox px={2} pb={2}>
          {visible.map((r) => (
            <SoftBox key={r.id} display="flex" alignItems="flex-start" gap={1.5} py={1.5} sx={{ borderTop: "1px solid #f0f2f5" }}>
              <SoftBox
                component="img"
                src={r.picture ? `${process.env.REACT_APP_IMAGE_LISTING_SMALL}${r.picture}` : undefined}
                alt=""
                width={48}
                height={48}
                borderRadius="md"
                flexShrink={0}
                sx={{ objectFit: "cover", bgcolor: "#f0f2f5" }}
              />
              <SoftBox flexGrow={1} minWidth={0}>
                <SoftBox display="flex" alignItems="center" gap={1}>
                  <SoftTypography variant="button" fontWeight="medium" noWrap>
                    {r.title}
                  </SoftTypography>
                  <SoftTypography variant="caption" fontWeight="bold" sx={{ color: scoreColor(r.score), flexShrink: 0 }} title={t("Listing quality")}>
                    {r.score}/100
                  </SoftTypography>
                </SoftBox>
                <SoftBox display="flex" flexWrap="wrap" gap={0.5} mt={0.5}>
                  {r.issues.map((i) => (
                    <SoftBox
                      key={i}
                      component="span"
                      px={1}
                      py={0.25}
                      borderRadius="md"
                      title={HINTS[i] ? t(HINTS[i]) : undefined}
                      sx={{ fontSize: "0.75rem", bgcolor: "#fff7ed", color: "#9a3412" }}
                    >
                      {t(ISSUE_TEXT[i] || i)}
                      {/* "(2)" read like a second note: it is the photos there are now, out of 3 */}
                      {i === "few_photos" ? ` · ${r.photos}/3` : ""}
                    </SoftBox>
                  ))}
                </SoftBox>
                {r.issues.filter((i) => HINTS[i]).slice(0, 1).map((i) => (
                  <SoftTypography key={i} variant="caption" color="text" display="block" mt={0.5}>
                    {t(HINTS[i])}
                  </SoftTypography>
                ))}
              </SoftBox>
              <SoftButton
                size="small"
                variant="outlined"
                color="info"
                // Phones: icon only, so the tips get the full width (they were squeezed into a
                // narrow column next to the button)
                aria-label={t("Edit")}
                sx={{
                  flexShrink: 0,
                  minWidth: { xs: 40, sm: 64 },
                  px: { xs: 1, sm: 2 },
                  "& .MuiButton-startIcon": { mr: { xs: 0, sm: 1 }, ml: { xs: 0, sm: -0.5 } },
                }}
                onClick={() => navigate(`/listing/edit-listing/${r.id}`)}
                startIcon={<Iconify icon="solar:pen-bold" />}
              >
                <SoftBox component="span" sx={{ display: { xs: "none", sm: "inline" } }}>
                  {t("Edit")}
                </SoftBox>
              </SoftButton>
            </SoftBox>
          ))}
          {rows.length > 3 && (
            <SoftButton size="small" variant="text" color="info" onClick={() => setShowAll((v) => !v)}>
              {showAll ? t("Show less") : t("Show all ({{count}})", { count: rows.length })}
            </SoftButton>
          )}
        </SoftBox>
      )}
    </Card>
  );
}
