/* eslint-disable react/prop-types */
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

import Card from "@mui/material/Card";
import Grid from "@mui/material/Grid";
import Icon from "@mui/material/Icon";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";

import SoftBox from "components/SoftBox";
import SoftTypography from "components/SoftTypography";

import HttpService from "services/http.service";
import CrudService from "services/cruds-service";
import SoftButton from "components/SoftButton";
import { toast } from "components/snackbar";
import { whatsappNumber } from "admin/reservation/all/detail-reservation/components/RenterInfoCard";
import { hasBookingTime } from "utils/booking-time";

// "Today" on the dashboard home: pickups today, returns today and pickups tomorrow
// (GET today-schedule, in Morocco time), with the amount still due at handover and
// one-tap call / WhatsApp. The home page only showed totals before.

const WA_PATH =
  "M17.5 14.4c-.3-.1-1.7-.8-2-.9-.3-.1-.5-.1-.7.1-.2.3-.8.9-.9 1.1-.2.2-.3.2-.6.1-.3-.1-1.2-.5-2.3-1.4-.9-.8-1.4-1.7-1.6-2-.2-.3 0-.5.1-.6l.4-.5c.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.4s1 2.8 1.2 3c.1.2 2 3.1 4.9 4.3.7.3 1.2.5 1.7.6.7.2 1.3.2 1.8.1.6-.1 1.7-.7 1.9-1.4.2-.7.2-1.2.2-1.4-.1-.1-.3-.2-.6-.3zM12 21.8c-1.8 0-3.5-.5-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4C2.7 15.6 2.2 13.8 2.2 12 2.2 6.6 6.6 2.2 12 2.2c2.6 0 5.1 1 6.9 2.9 1.8 1.8 2.9 4.3 2.9 6.9 0 5.4-4.4 9.8-9.8 9.8zm8.3-18.1C18.1 1.5 15.1.3 12 .3 5.5.3.3 5.5.3 12c0 2.1.5 4.1 1.6 5.9L.2 23.8l6-1.6c1.7.9 3.7 1.4 5.7 1.4 6.5 0 11.7-5.2 11.7-11.7.1-3.1-1.2-6.1-3.3-8.2z";

function time(iso, locale) {
  if (!hasBookingTime(iso)) return "";
  return new Date(iso).toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" });
}

function Row({ item, when, locale, whenText, whenColor, action = null }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const wa = whatsappNumber(item.phone);
  // Bookings without a time left an empty 3rem column before the name (wasted space on phones)
  const whenLabel = whenText ?? time(when, locale);

  return (
    <SoftBox display="flex" alignItems="center" gap={1.5} py={1} sx={{ borderTop: "1px solid #f0f2f5" }}>
      {whenLabel ? (
        <SoftTypography variant="button" fontWeight="bold" color={whenColor ? undefined : "info"} sx={whenColor ? { color: whenColor } : undefined} width="3rem" flexShrink={0}>
          {whenLabel}
        </SoftTypography>
      ) : null}
      <SoftBox
        flex={1}
        minWidth={0}
        sx={{ cursor: "pointer" }}
        onClick={() => navigate(`/reservation/detail-reservation/${item.id}`)}
      >
        <SoftTypography variant="button" fontWeight="medium" display="block" noWrap>
          {item.name}
        </SoftTypography>
        <SoftTypography variant="caption" color="text" display="block" noWrap title={item.listing_title}>
          {item.listing_title}
        </SoftTypography>
      </SoftBox>
      {item.due > 0 ? (
        <SoftTypography variant="caption" fontWeight="bold" color="warning" flexShrink={0} title={t("Still to collect")}>
          {Math.round(item.due).toLocaleString(locale)} MAD
        </SoftTypography>
      ) : (
        <SoftTypography variant="caption" fontWeight="bold" color="success" flexShrink={0}>
          {t("Paid")}
        </SoftTypography>
      )}
      {item.phone && (
        <Tooltip title={t("Call")}>
          <IconButton size="small" component="a" href={`tel:${item.phone}`} aria-label={t("Call")}>
            <Icon fontSize="small">call</Icon>
          </IconButton>
        </Tooltip>
      )}
      {wa && (
        <Tooltip title="WhatsApp">
          <IconButton
            size="small"
            component="a"
            href={`https://wa.me/${wa}?text=${encodeURIComponent(t("Hello {{name}}, this is about your booking on RENTS.ma.", { name: item.name || "" }))}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="WhatsApp"
            sx={{ color: "#25D366" }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d={WA_PATH} />
            </svg>
          </IconButton>
        </Tooltip>
      )}
      {action}
    </SoftBox>
  );
}

// Not returned: return date passed, seller has not marked it "Complete" yet. Shown first, in red,
// only when there are some. "Returned" completes the booking (Undo puts it back to overdue).
function OverdueCard({ items, locale }) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ["todaySchedule"] });
    queryClient.invalidateQueries({ queryKey: ["reservations"] });
  };
  const setStatus = (id, status) => CrudService.updateReservationStatus({ status }, id);
  const markReturned = async (item) => {
    try {
      await setStatus(item.id, "completed");
      refresh();
      toast.success(t("Marked as returned"), {
        action: {
          label: t("Undo"),
          onClick: async () => {
            try {
              await setStatus(item.id, "overdue");
              refresh();
            } catch (e) {
              toast.error(t("Could not undo"));
            }
          },
        },
      });
    } catch (e) {
      toast.error(t("Could not update the booking"));
    }
  };
  const lateText = (iso) => {
    const days = Math.max(1, Math.floor((Date.now() - new Date(iso).getTime()) / 864e5));
    return t("{{count}}d late", { count: days });
  };

  return (
    <Card sx={{ border: "1px solid #fecaca" }}>
      <SoftBox p={2}>
        <SoftBox display="flex" alignItems="center" gap={1} mb={0.5}>
          <Icon sx={{ color: "#dc2626" }}>warning</Icon>
          <SoftTypography variant="h6" sx={{ color: "#b91c1c" }}>
            {t("Not returned")}
          </SoftTypography>
          <SoftTypography variant="button" color="text" fontWeight="bold">
            ({items.length})
          </SoftTypography>
        </SoftBox>
        <SoftTypography variant="caption" color="text" display="block" mb={0.5}>
          {t("The return date has passed. Contact the customer, then tap Returned when the vehicle is back.")}
        </SoftTypography>
        {items.map((item) => (
          <Row
            key={item.id}
            item={item}
            locale={locale}
            whenText={lateText(item.reservationsend)}
            whenColor="#dc2626"
            action={
              <SoftButton size="small" variant="outlined" color="success" sx={{ flexShrink: 0, px: 1.5, minWidth: 0 }} onClick={() => markReturned(item)}>
                {t("Returned")}
              </SoftButton>
            }
          />
        ))}
      </SoftBox>
    </Card>
  );
}

function Column({ title, icon, items, whenKey, empty, locale }) {
  return (
    <Card sx={{ height: "100%" }}>
      <SoftBox p={2}>
        <SoftBox display="flex" alignItems="center" gap={1} mb={1}>
          <Icon color="info">{icon}</Icon>
          <SoftTypography variant="h6">{title}</SoftTypography>
          <SoftTypography variant="button" color="text" fontWeight="bold">
            ({items.length})
          </SoftTypography>
        </SoftBox>
        {items.length === 0 ? (
          <SoftTypography variant="caption" color="text">
            {empty}
          </SoftTypography>
        ) : (
          items.map((item) => <Row key={item.id} item={item} when={item[whenKey]} locale={locale} />)
        )}
      </SoftBox>
    </Card>
  );
}

export default function TodayPanel() {
  const { t, i18n } = useTranslation();
  const locale = i18n.language === "fr" ? "fr-FR" : "en-GB";
  const { data } = useQuery({
    queryKey: ["todaySchedule"],
    queryFn: () => HttpService.get("today-schedule"),
    refetchInterval: 5 * 60 * 1000,
  });
  const d = data?.data;
  if (!d) return null;

  // Nothing today or tomorrow: one slim line instead of three empty cards
  const quiet = !d.pickups_today?.length && !d.returns_today?.length && !d.pickups_tomorrow?.length;
  if (quiet) {
    return (
      <Grid container spacing={3}>
        {d.overdue?.length > 0 && (
          <Grid item xs={12}>
            <OverdueCard items={d.overdue} locale={locale} />
          </Grid>
        )}
        <Grid item xs={12}>
          <Card>
            <SoftBox px={2} py={1.5} display="flex" alignItems="center" gap={1}>
              <Icon color="success">event_available</Icon>
              <SoftTypography variant="button" fontWeight="medium">
                {t("No pickups or returns today or tomorrow.")}
              </SoftTypography>
            </SoftBox>
          </Card>
        </Grid>
      </Grid>
    );
  }

  return (
    <Grid container spacing={3}>
      {d.overdue?.length > 0 && (
        <Grid item xs={12}>
          <OverdueCard items={d.overdue} locale={locale} />
        </Grid>
      )}
      <Grid item xs={12} md={4}>
        <Column title={t("Pickups today")} icon="key" items={d.pickups_today} whenKey="reservationstart" empty={t("No pickups today")} locale={locale} />
      </Grid>
      <Grid item xs={12} md={4}>
        <Column title={t("Returns today")} icon="assignment_return" items={d.returns_today} whenKey="reservationsend" empty={t("No returns today")} locale={locale} />
      </Grid>
      <Grid item xs={12} md={4}>
        <Column title={t("Pickups tomorrow")} icon="event" items={d.pickups_tomorrow} whenKey="reservationstart" empty={t("No pickups tomorrow")} locale={locale} />
      </Grid>
    </Grid>
  );
}
