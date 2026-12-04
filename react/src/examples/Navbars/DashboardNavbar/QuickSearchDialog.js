/* eslint-disable react/prop-types */
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";

import Dialog from "@mui/material/Dialog";
import Icon from "@mui/material/Icon";
import InputBase from "@mui/material/InputBase";

import SoftBox from "components/SoftBox";
import SoftTypography from "components/SoftTypography";
import SoftBadge from "components/SoftBadge";

import CrudService from "services/cruds-service";

// Quick search dialog (loaded on first use by QuickSearch.js): find a booking or customer by name, phone, email or booking
// number ("RES-17" or "17"), then jump to it. Press "/" to open it. Data loads only when opened.

// Phone numbers compared on their last 9 digits: "+212 6 12 34 56 78" = "0612345678"
const digits = (v) => String(v || "").replace(/\D/g, "");
const phoneKey = (v) => digits(v).slice(-9);

export default function QuickSearchDialog({ open, onClose }) {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const setOpen = (v) => { if (!v) onClose(); };


  const { data: resData } = useQuery({ queryKey: ["reservations"], queryFn: () => CrudService.getReservations(), enabled: open });
  const { data: custData } = useQuery({ queryKey: ["customers"], queryFn: () => CrudService.getCustomers(), enabled: open });
  // Listings too (by title or city): "where is my NMAX listing?"
  const { data: listData } = useQuery({ queryKey: ["listings"], queryFn: () => CrudService.getListings(), enabled: open });

  const locale = i18n.language === "fr" ? "fr-FR" : "en-GB";
  const term = q.trim().toLowerCase();
  const termDigits = digits(term);
  const bookingNo = (term.match(/^(?:res-?)?#?(\d+)$/) || [])[1];

  const results = useMemo(() => {
    if (term.length < 2 && !bookingNo) return { reservations: [], customers: [], listings: [] };
    const matchText = (...vals) => vals.some((v) => String(v || "").toLowerCase().includes(term));
    const matchPhone = (p) => termDigits.length >= 6 && phoneKey(p) && phoneKey(p).includes(termDigits.slice(-9));

    const reservations = (resData?.data || [])
      .filter((r) => {
        const a = r.attributes || {};
        return (bookingNo && String(r.id) === bookingNo) || matchText(a.name, a.email, a.title) || matchPhone(a.phone);
      })
      .sort((x, y) => (bookingNo && String(y.id) === bookingNo) - (bookingNo && String(x.id) === bookingNo))
      .slice(0, 8);
    const customers = (custData?.data || [])
      .filter((c) => {
        const a = c.attributes || {};
        return matchText(a.name, a.email) || matchPhone(a.phone);
      })
      .slice(0, 5);
    const listings = bookingNo
      ? []
      : (listData?.data || [])
          .filter((l) => {
            const a = l.attributes || {};
            return matchText(a.title, a.city, a.category);
          })
          .slice(0, 5);
    return { reservations, customers, listings };
  }, [resData, custData, listData, term, termDigits, bookingNo]);

  const first = results.reservations[0]
    ? `/reservation/detail-reservation/${results.reservations[0].id}`
    : results.customers[0]
      ? `/customer/detail-customer/${results.customers[0].id}`
      : results.listings[0]
        ? `/listing/edit-listing/${results.listings[0].id}`
        : null;

  const go = (path) => {
    setOpen(false);
    setQ("");
    navigate(path);
  };

  const when = (iso) => (iso ? new Date(iso).toLocaleDateString(locale, { day: "numeric", month: "short" }) : "");
  const loading = open && (!resData || !custData || !listData);

  return (
    <>

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm" PaperProps={{ sx: { alignSelf: "flex-start", mt: { xs: 2, sm: 10 } } }}>
        <SoftBox display="flex" alignItems="center" gap={1} px={2} py={1.5} sx={{ borderBottom: "1px solid #eef0f3" }}>
          <Icon color="secondary">search</Icon>
          <InputBase
            autoFocus
            fullWidth
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && first) go(first);
              if (e.key === "Escape") setOpen(false);
            }}
            placeholder={t("Name, phone, email, listing or booking number")}
            inputProps={{ "aria-label": t("Search") }}
            sx={{ fontSize: 15, border: "none !important", boxShadow: "none !important", p: "0 !important", "& input": { border: 0, p: 0 } }}
          />
        </SoftBox>

        <SoftBox px={2} py={1} maxHeight="60vh" sx={{ overflowY: "auto" }}>
          {term.length < 2 && !bookingNo && (
            <>
              <SoftTypography variant="caption" color="text" display="block" py={1}>
                {t("Type a name, phone, email, listing or booking number (e.g. 17).")}
              </SoftTypography>
              {/* Shortcuts while nothing is typed */}
              <SoftTypography variant="caption" fontWeight="bold" color="secondary" textTransform="uppercase" display="block" mt={0.5}>
                {t("Quick actions")}
              </SoftTypography>
              {[
                { icon: "event", label: t("New reservation"), path: "/reservation/create-reservation" },
                { icon: "directions_car", label: t("New listing"), path: "/listing/create-listing" },
                { icon: "calendar_month", label: t("Calendar"), path: "/reservation/calendar" },
                { icon: "payments", label: t("Unpaid bookings"), path: "/reservation/all?status=unpaid" },
                { icon: "event_available", label: t("Check availability"), path: "/dashboard" },
              ].map((a) => (
                <SoftBox
                  key={a.label}
                  display="flex"
                  alignItems="center"
                  gap={1.5}
                  py={1}
                  sx={{ cursor: "pointer", borderTop: "1px solid #f5f6f8", "&:hover": { bgcolor: "#f8f9fa" } }}
                  onClick={() => go(a.path)}
                >
                  <Icon sx={{ color: "#17c1e8" }}>{a.icon}</Icon>
                  <SoftTypography variant="button" fontWeight="medium">
                    {a.label}
                  </SoftTypography>
                </SoftBox>
              ))}
            </>
          )}
          {loading && (term.length >= 2 || bookingNo) && (
            <SoftTypography variant="caption" color="text" display="block" py={1}>
              {t("Loading...")}
            </SoftTypography>
          )}
          {!loading && (term.length >= 2 || bookingNo) && !results.reservations.length && !results.customers.length && !results.listings.length && (
            <SoftTypography variant="caption" color="text" display="block" py={1}>
              {t("Nothing found")}
            </SoftTypography>
          )}

          {results.reservations.length > 0 && (
            <SoftTypography variant="caption" fontWeight="bold" color="secondary" textTransform="uppercase" display="block" mt={1}>
              {t("Reservations")}
            </SoftTypography>
          )}
          {results.reservations.map((r) => {
            const a = r.attributes || {};
            return (
              <SoftBox
                key={`r${r.id}`}
                display="flex"
                alignItems="center"
                gap={1.5}
                py={1}
                sx={{ cursor: "pointer", borderTop: "1px solid #f5f6f8", "&:hover": { bgcolor: "#f8f9fa" } }}
                onClick={() => go(`/reservation/detail-reservation/${r.id}`)}
              >
                <SoftTypography variant="caption" fontWeight="bold" color="info" width="4.5rem" flexShrink={0}>
                  #RES-{r.id}
                </SoftTypography>
                <SoftBox flex={1} minWidth={0}>
                  <SoftTypography variant="button" fontWeight="medium" display="block" noWrap>
                    {a.name}
                  </SoftTypography>
                  <SoftTypography variant="caption" color="text" display="block" noWrap>
                    {a.title} · {when(a.reservationstart)} → {when(a.reservationsend)}
                  </SoftTypography>
                </SoftBox>
                <SoftBadge booking status={a.status} />
              </SoftBox>
            );
          })}

          {results.customers.length > 0 && (
            <SoftTypography variant="caption" fontWeight="bold" color="secondary" textTransform="uppercase" display="block" mt={1}>
              {t("Customers")}
            </SoftTypography>
          )}
          {results.customers.map((c) => {
            const a = c.attributes || {};
            return (
              <SoftBox
                key={`c${c.id}`}
                display="flex"
                alignItems="center"
                gap={1.5}
                py={1}
                sx={{ cursor: "pointer", borderTop: "1px solid #f5f6f8", "&:hover": { bgcolor: "#f8f9fa" } }}
                onClick={() => go(`/customer/detail-customer/${c.id}`)}
              >
                <Icon color="secondary">person</Icon>
                <SoftBox flex={1} minWidth={0}>
                  <SoftTypography variant="button" fontWeight="medium" display="block" noWrap>
                    {a.name}
                  </SoftTypography>
                  <SoftTypography variant="caption" color="text" display="block" noWrap>
                    {[a.phone, a.email].filter(Boolean).join(" · ")}
                  </SoftTypography>
                </SoftBox>
              </SoftBox>
            );
          })}

          {results.listings.length > 0 && (
            <SoftTypography variant="caption" fontWeight="bold" color="secondary" textTransform="uppercase" display="block" mt={1}>
              {t("Listings")}
            </SoftTypography>
          )}
          {results.listings.map((l) => {
            const a = l.attributes || {};
            return (
              <SoftBox
                key={`l${l.id}`}
                display="flex"
                alignItems="center"
                gap={1.5}
                py={1}
                sx={{ cursor: "pointer", borderTop: "1px solid #f5f6f8", "&:hover": { bgcolor: "#f8f9fa" } }}
                onClick={() => go(`/listing/edit-listing/${l.id}`)}
              >
                <Icon color="secondary">directions_car</Icon>
                <SoftBox flex={1} minWidth={0}>
                  <SoftTypography variant="button" fontWeight="medium" display="block" noWrap>
                    {a.title}
                  </SoftTypography>
                  <SoftTypography variant="caption" color="text" display="block" noWrap>
                    {[a.city, a.price ? `${Number(a.price)} MAD` : ""].filter(Boolean).join(" · ")}
                  </SoftTypography>
                </SoftBox>
                <SoftBadge status={a.status} />
              </SoftBox>
            );
          })}
        </SoftBox>
      </Dialog>
    </>
  );
}
