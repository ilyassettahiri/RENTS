/* eslint-disable react/prop-types */
import { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";

import Icon from "@mui/material/Icon";

import SoftBox from "components/SoftBox";
import SoftButton from "components/SoftButton";
import SoftTypography from "components/SoftTypography";

import { AuthContext } from "context";
import HttpService from "services/http.service";
import { formatMAD } from "admin/listing/all/product-price-sample";

// Top of the dashboard home: greeting, today's date (Morocco time), what today holds in one
// line (from the same today-schedule data as the Today panel), and the two most used actions.
// The page used to start straight with cards and no title.

function greeting(t) {
  const hour = Number(new Intl.DateTimeFormat("en-GB", { hour: "numeric", hourCycle: "h23", timeZone: "Africa/Casablanca" }).format(new Date()));
  if (hour < 12) return t("Good morning");
  if (hour < 18) return t("Good afternoon");
  return t("Good evening");
}

function Pill({ icon, color, children, onClick }) {
  return (
    <SoftBox
      component={onClick ? "button" : "span"}
      type={onClick ? "button" : undefined}
      onClick={onClick}
      display="inline-flex"
      alignItems="center"
      gap={0.5}
      px={1.25}
      py={0.5}
      borderRadius="lg"
      sx={{
        bgcolor: "#fff",
        border: "1px solid #e9ecef",
        fontSize: "0.8rem",
        fontWeight: 600,
        color: "#344767",
        cursor: onClick ? "pointer" : "default",
        fontFamily: "inherit",
      }}
    >
      <Icon sx={{ fontSize: "16px !important", color }}>{icon}</Icon>
      {children}
    </SoftBox>
  );
}

export default function DashboardHeader() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const locale = i18n.language === "fr" ? "fr-FR" : "en-GB";

  const { data } = useQuery({
    queryKey: ["todaySchedule"],
    queryFn: () => HttpService.get("today-schedule"),
    refetchInterval: 5 * 60 * 1000,
  });
  const d = data?.data;

  const a = user?.attributes || {};
  const rawFirstName = (a.first_name || a.name || "").trim().split(" ")[0];
  // "ilyass" -> "Ilyass", like the emails (names are often typed in lowercase)
  const firstName = rawFirstName ? rawFirstName.charAt(0).toUpperCase() + rawFirstName.slice(1) : "";
  const todayRaw = new Date().toLocaleDateString(locale, { weekday: "long", day: "numeric", month: "long", timeZone: "Africa/Casablanca" });
  // First letter only: capitalising every word gave "Jeudi 3 Décembre" (French keeps months lowercase).
  const today = todayRaw.charAt(0).toUpperCase() + todayRaw.slice(1);

  const pickups = d?.pickups_today?.length || 0;
  const returns = d?.returns_today?.length || 0;
  const overdue = d?.overdue?.length || 0;
  // A booking that starts and ends today is in both lists: count its amount once
  const todayById = new Map([...(d?.pickups_today || []), ...(d?.returns_today || [])].map((r) => [r.id, r]));
  const toCollect = [...todayById.values()].reduce((s, r) => s + (Number(r.due) || 0), 0);

  return (
    <SoftBox display="flex" flexWrap="wrap" justifyContent="space-between" alignItems="flex-end" gap={2}>
      <SoftBox minWidth={0}>
        <SoftTypography variant="caption" color="text" fontWeight="medium" display="block">
          {today}
        </SoftTypography>
        <SoftTypography variant="h4" fontWeight="bold" lineHeight={1.2}>
          {greeting(t)}
          {firstName ? `, ${firstName}` : ""}
        </SoftTypography>
        {d && (
          <SoftBox display="flex" flexWrap="wrap" gap={0.75} mt={1}>
            {overdue > 0 && (
              <Pill icon="warning" color="#dc2626">
                {t("{{count}} not returned", { count: overdue })}
              </Pill>
            )}
            <Pill icon="key" color="#17c1e8">
              {t("{{count}} pickups today", { count: pickups })}
            </Pill>
            <Pill icon="assignment_return" color="#82d616">
              {t("{{count}} returns today", { count: returns })}
            </Pill>
            {toCollect > 0 && (
              <Pill icon="payments" color="#fbcf33">
                {t("{{amount}} to collect today", { amount: formatMAD(toCollect, i18n.language) })}
              </Pill>
            )}
          </SoftBox>
        )}
      </SoftBox>
      <SoftBox display="flex" gap={1} flexShrink={0}>
        <SoftButton variant="outlined" color="info" size="small" onClick={() => navigate("/reservation/calendar")} startIcon={<Icon>calendar_month</Icon>}>
          {t("Calendar")}
        </SoftButton>
        <SoftButton variant="gradient" color="info" size="small" onClick={() => navigate("/reservation/create-reservation")} startIcon={<Icon>add</Icon>}>
          {t("New reservation")}
        </SoftButton>
      </SoftBox>
    </SoftBox>
  );
}
