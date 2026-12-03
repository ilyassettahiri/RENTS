/* eslint-disable react/prop-types */
import { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";

import Card from "@mui/material/Card";
import Icon from "@mui/material/Icon";

import SoftBox from "components/SoftBox";
import SoftButton from "components/SoftButton";
import SoftTypography from "components/SoftTypography";

import { AuthContext } from "context";
import CrudService from "services/cruds-service";
import HttpService from "services/http.service";

// "Getting started" on the dashboard home, for new sellers: the steps to a store that gets
// bookings, ticked automatically from their data. Hidden once all are done, or when dismissed
// (remembered on this device). A new seller used to land on an empty dashboard.

const DISMISS_KEY = "rents.gettingStarted.dismissed";
const readDismissed = () => {
  try {
    return localStorage.getItem(DISMISS_KEY) === "1";
  } catch (e) {
    return false;
  }
};

export default function GettingStarted() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [dismissed, setDismissed] = useState(readDismissed);
  // Verified businesses only: where the company's verification and approval stand (from /me;
  // null for rents.ma's own stores, which need neither)
  const me = useContext(AuthContext)?.user?.attributes || {};
  const verification = me.store_verification;
  const storeStatus = me.store_status;

  const enabled = !dismissed;
  const { data: storeData, isSuccess: storeOk } = useQuery({ queryKey: ["onlinestores"], queryFn: () => CrudService.getOnlinestores(), enabled });
  const { data: listingsData, isSuccess: listingsOk } = useQuery({ queryKey: ["listings"], queryFn: () => CrudService.getListings(), enabled });
  const { data: bookingsData, isSuccess: bookingsOk } = useQuery({ queryKey: ["reservations"], queryFn: () => CrudService.getReservations(), enabled });
  const { data: tipsData, isSuccess: tipsOk } = useQuery({
    queryKey: ["listing-tips"],
    queryFn: () => HttpService.get("seller-listings/tips"),
    enabled,
    retry: false,
  });

  if (dismissed || !storeOk || !listingsOk || !bookingsOk) return null;

  const store = (Array.isArray(storeData?.data) ? storeData.data[0] : storeData?.data)?.attributes || {};
  // A new company has no store yet: the first step creates it (it opened the store page, which
  // failed with "This page could not be loaded"). The verification step appears once it exists.
  const hasStore = Boolean((Array.isArray(storeData?.data) ? storeData.data[0] : storeData?.data)?.id);
  const listings = listingsData?.data || [];
  const bookings = bookingsData?.data || [];
  // listings that still need photos (from the tips); without tips data, this step is skipped
  const needPhotos = new Set(
    (tipsData?.data || []).filter((r) => r.issues?.some((i) => i === "no_photos" || i === "few_photos")).map((r) => String(r.id))
  );
  // the first live listing that needs photos: the step opens its edit page (it sent sellers to the
  // whole list to find it)
  const photoTarget = listings.find((l) => needPhotos.has(String(l.id)) && ["active", "rented"].includes(l.attributes?.status))
    || listings.find((l) => needPhotos.has(String(l.id)));

  const steps = [
    {
      key: "store",
      done: hasStore && Boolean(store.phone && (store.address || store.city)),
      title: hasStore ? t("Complete your store details") : t("Create your store"),
      hint: hasStore
        ? t("Phone and address appear on your store page, rental slips and WhatsApp messages.")
        : t("Your company name, phone and address. Then you send your company documents for verification."),
      action: hasStore ? t("Open my store") : t("Create my store"),
      to: hasStore ? "/store/detail-store" : "/store/create-store",
    },
    ...(verification
      ? [
          {
            key: "verify",
            done: ["submitted", "verified"].includes(verification),
            title: t("Verify your company"),
            hint:
              verification === "changes_requested"
                ? t("One of your documents was refused: upload a new one.")
                : t("Company details and 4 documents (commercial register, ICE, taxe professionnelle, manager's ID). Required to go live."),
            action: t("Verify my company"),
            to: "/store/verification",
          },
          {
            key: "approved",
            done: storeStatus === "approved" && verification === "verified",
            title: t("Get approved by rents.ma"),
            hint: verification === "submitted" ? t("We are checking your documents, usually within 24 hours.") : t("Send your documents first: we check them, then approve your store."),
            action: t("See my verification"),
            to: "/store/verification",
          },
        ]
      : []),
    {
      key: "listing",
      done: listings.length > 0,
      title: t("Create your first listing"),
      hint: t("A vehicle or activity, with its price per day."),
      action: t("Create listing"),
      to: "/listing/create-listing",
    },
    {
      key: "live",
      done: listings.some((l) => ["active", "rented"].includes(l.attributes?.status)),
      title: t("Put a listing live on rents.ma"),
      hint: t("Active listings can be found and booked by customers."),
      action: t("Open my listings"),
      to: "/listing/all",
    },
    ...(tipsOk
      ? [
          {
            key: "photos",
            done: listings.length > 0 && listings.some((l) => !needPhotos.has(String(l.id))),
            title: t("Add 3 or more photos to a listing"),
            hint: photoTarget?.attributes?.title
              ? t("Start with “{{title}}”: listings with several photos get far more bookings.", { title: photoTarget.attributes.title })
              : t("Listings with several photos get far more bookings."),
            action: photoTarget ? t("Add photos") : t("Open my listings"),
            to: photoTarget ? `/listing/edit-listing/${photoTarget.id}` : "/listing/all",
          },
        ]
      : []),
    {
      key: "booking",
      done: bookings.length > 0,
      title: t("Record your first booking"),
      hint: t("Bookings from rents.ma arrive here; add the ones you take by phone or WhatsApp too."),
      action: t("New reservation"),
      to: "/reservation/create-reservation",
    },
  ];

  const doneCount = steps.filter((s) => s.done).length;
  if (doneCount === steps.length) return null;
  const next = steps.find((s) => !s.done);

  const dismiss = () => {
    setDismissed(true);
    try {
      localStorage.setItem(DISMISS_KEY, "1");
    } catch (e) {
      // private mode: hidden until the page is reloaded
    }
  };

  return (
    <Card sx={{ p: 2.5, border: "1px solid #bae6fd" }}>
      <SoftBox display="flex" justifyContent="space-between" alignItems="flex-start" gap={1}>
        <SoftBox>
          <SoftTypography variant="h6" fontWeight="bold">
            {t("Getting started")}
          </SoftTypography>
          <SoftTypography variant="caption" color="text">
            {t("{{done}} of {{total}} done", { done: doneCount, total: steps.length })}
          </SoftTypography>
        </SoftBox>
        <SoftButton variant="text" color="secondary" size="small" onClick={dismiss} sx={{ minWidth: 0, px: 1 }}>
          {t("Hide")}
        </SoftButton>
      </SoftBox>

      <SoftBox height="6px" borderRadius="lg" mt={1} mb={1.5} sx={{ bgcolor: "#e0f2fe", overflow: "hidden" }}>
        <SoftBox height="100%" sx={{ width: `${(doneCount / steps.length) * 100}%`, bgcolor: "#0ea5e9", transition: "width .3s" }} />
      </SoftBox>

      {steps.map((s) => {
        const isNext = s.key === next?.key;
        return (
          // wraps on phones: the button goes under the text instead of squeezing it into a narrow column
          <SoftBox key={s.key} display="flex" alignItems="center" flexWrap="wrap" columnGap={1.5} rowGap={1} py={1} sx={{ borderTop: "1px solid #f0f2f5" }}>
            <Icon sx={{ color: s.done ? "#16a34a" : isNext ? "#0ea5e9" : "#cbd5e1", flexShrink: 0 }}>
              {s.done ? "check_circle" : "radio_button_unchecked"}
            </Icon>
            <SoftBox flex="1 1 180px" minWidth={0}>
              <SoftTypography
                variant="button"
                fontWeight={isNext ? "bold" : "medium"}
                display="block"
                sx={{ textDecoration: s.done ? "line-through" : "none", color: s.done ? "#8392ab" : undefined }}
              >
                {s.title}
              </SoftTypography>
              {!s.done && (
                <SoftTypography variant="caption" color="text" display="block">
                  {s.hint}
                </SoftTypography>
              )}
            </SoftBox>
            {!s.done && (
              <SoftButton
                size="small"
                variant={isNext ? "gradient" : "outlined"}
                color="info"
                sx={{ flexShrink: 0, px: 1.5, ml: { xs: 4.5, sm: 0 } }}
                onClick={() => navigate(s.to)}
              >
                {s.action}
              </SoftButton>
            )}
          </SoftBox>
        );
      })}
    </Card>
  );
}
