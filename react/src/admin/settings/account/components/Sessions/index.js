import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";

// @mui material components
import Card from "@mui/material/Card";
import Icon from "@mui/material/Icon";
import Divider from "@mui/material/Divider";
import CircularProgress from "@mui/material/CircularProgress";

// Soft UI Dashboard PRO React components
import SoftBox from "components/SoftBox";
import SoftTypography from "components/SoftTypography";
import SoftBadge from "components/SoftBadge";
import SoftButton from "components/SoftButton";

import { toast } from "components/snackbar";
import { useConfirmDelete } from "hooks/use-confirm-delete";
import HttpService from "services/http.service";

// The account's real login sessions (GET my-sessions). This section used to show fixed
// template data ("Bucharest 68.133.163.201", "Chrome on macOS", "Safari on iPhone").
// Sessions created before device names were recorded show as "Unknown device".

function deviceIcon(device) {
  if (!device) return "devices";
  return /iPhone|Android/.test(device) ? "phone_iphone" : /iPad/.test(device) ? "tablet_mac" : "desktop_windows";
}

function when(iso, locale) {
  if (!iso) return null;
  return new Date(iso).toLocaleString(locale, { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

function Sessions() {
  const { t, i18n } = useTranslation();
  const locale = i18n.language === "fr" ? "fr-FR" : "en-GB";
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["mySessions"],
    queryFn: () => HttpService.get("my-sessions"),
  });
  const sessions = data?.data || [];
  const others = sessions.filter((s) => !s.current);
  // Long lists (one row per login) made this page thousands of pixels tall: show the first 5,
  // this device first, then "Show all".
  const [showAll, setShowAll] = useState(false);
  const ordered = [...sessions].sort((a, b) => (b.current ? 1 : 0) - (a.current ? 1 : 0));
  const visible = showAll ? ordered : ordered.slice(0, 5);

  const signOutOne = useConfirmDelete({
    run: (id) => HttpService.delete(`my-sessions/${id}`),
    queryKey: ["mySessions"],
    title: "Sign out this device?",
    content: "It will have to log in again to use your account.",
    confirmLabel: "Sign out",
    successText: "Device signed out",
    errorText: "Could not sign out the device",
  });

  const signOutOthers = async () => {
    try {
      const res = await HttpService.post("my-sessions/sign-out-others");
      toast.success(t("Signed out of {{count}} other devices", { count: res?.count ?? others.length }));
    } catch (e) {
      toast.error(t("Could not sign out the other devices"));
    }
    queryClient.invalidateQueries({ queryKey: ["mySessions"] });
  };

  return (
    <Card id="sessions">
      {signOutOne.dialog}
      <SoftBox p={3} lineHeight={1} display="flex" justifyContent="space-between" alignItems="flex-start" gap={2} flexWrap="wrap">
        <SoftBox>
          <SoftBox mb={1}>
            <SoftTypography variant="h5">{t("Sessions")}</SoftTypography>
          </SoftBox>
          <SoftTypography variant="button" color="text" fontWeight="regular">
            {t("Devices logged into your account. Sign out the ones you don't recognize.")}
          </SoftTypography>
        </SoftBox>
        {others.length > 0 && (
          <SoftButton variant="outlined" color="error" size="small" onClick={signOutOthers}>
            {t("Sign out all other devices")} ({others.length})
          </SoftButton>
        )}
      </SoftBox>

      <SoftBox pb={3} px={3}>
        {isLoading && (
          <SoftBox display="flex" justifyContent="center" py={2}>
            <CircularProgress size={24} />
          </SoftBox>
        )}
        {visible.map((s, i) => (
          <SoftBox key={s.id}>
            {i > 0 && <Divider />}
            {/* Phone: the action goes under the dates, beside them they wrapped into 4 lines */}
            <SoftBox
              display="flex"
              flexDirection={{ xs: "column", sm: "row" }}
              justifyContent="space-between"
              alignItems={{ xs: "flex-start", sm: "center" }}
              gap={{ xs: 1, sm: 2 }}
            >
              <SoftBox display="flex" alignItems="center" minWidth={0}>
                <SoftBox color="text" px={{ xs: 0, md: 1.5 }} opacity={0.6} display="flex">
                  <Icon fontSize="default">{deviceIcon(s.device)}</Icon>
                </SoftBox>
                <SoftBox ml={2} minWidth={0}>
                  <SoftTypography variant="button" fontWeight="medium" display="block">
                    {s.device ? t(s.device) : t("Unknown device")}
                  </SoftTypography>
                  <SoftTypography variant="caption" color="text" display="block">
                    {t("Signed in")} {when(s.created_at, locale)}
                  </SoftTypography>
                  {/* Own line: next to "Sign out" on a phone the two dates broke mid-phrase */}
                  {s.last_used_at && (
                    <SoftTypography variant="caption" color="text" display="block">
                      {t("Last active")} {when(s.last_used_at, locale)}
                    </SoftTypography>
                  )}
                </SoftBox>
              </SoftBox>
              {/* Lined up with the text above on a phone (icon + gap) */}
              <SoftBox flexShrink={0} pl={{ xs: 5, sm: 0 }}>
                {s.current ? (
                  <SoftBadge variant="contained" size="xs" badgeContent={t("This device")} color="success" container />
                ) : (
                  <SoftButton variant="text" color="error" size="small" sx={{ ml: { xs: -1, sm: 0 } }} onClick={() => signOutOne.ask(s.id)}>
                    {t("Sign out")}
                  </SoftButton>
                )}
              </SoftBox>
            </SoftBox>
          </SoftBox>
        ))}
        {sessions.length > 5 && (
          <SoftBox mt={1.5}>
            <SoftButton variant="text" color="info" size="small" onClick={() => setShowAll((v) => !v)}>
              {showAll ? t("Show less") : t("Show all ({{count}})", { count: sessions.length })}
            </SoftButton>
          </SoftBox>
        )}
      </SoftBox>
    </Card>
  );
}

export default Sessions;
