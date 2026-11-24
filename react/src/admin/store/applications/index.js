import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import PropTypes from "prop-types";

import Card from "@mui/material/Card";
import Grid from "@mui/material/Grid";
import Divider from "@mui/material/Divider";
import TextField from "@mui/material/TextField";
import CircularProgress from "@mui/material/CircularProgress";

import SoftBox from "components/SoftBox";
import SoftTypography from "components/SoftTypography";
import SoftBadge from "components/SoftBadge";
import SoftButton from "components/SoftButton";
import { ConfirmDialog } from "components/custom-dialog";
import { toast } from "components/snackbar";
import HttpService from "services/http.service";

// Super-admin: companies waiting for approval before their listings appear on rents.ma
// (GET admin/stores, POST admin/stores/{id}/approve|reject|suspend). Each decision emails the
// company. Approving a store the first time starts its free month.

const STATUS_COLOR = { pending_review: "warning", approved: "success", rejected: "error", suspended: "error" };
const STATUS_LABEL = {
  pending_review: "Waiting for review",
  approved: "Approved",
  rejected: "Rejected",
  suspended: "Suspended",
};
const FILTERS = ["pending_review", "approved", "rejected", "suspended", ""];

function day(iso, locale) {
  return iso ? new Date(iso).toLocaleDateString(locale, { day: "numeric", month: "short", year: "numeric" }) : "—";
}

function Row({ label, value }) {
  return (
    <SoftBox display="flex" gap={1} mb={0.5}>
      <SoftTypography variant="caption" color="text" sx={{ minWidth: 120 }}>
        {label}
      </SoftTypography>
      <SoftTypography variant="caption" fontWeight="medium" sx={{ wordBreak: "break-word" }}>
        {value || "—"}
      </SoftTypography>
    </SoftBox>
  );
}

Row.propTypes = {
  label: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
};

Row.defaultProps = { value: null };

function StoreApplications() {
  const { t, i18n } = useTranslation();
  const locale = i18n.language === "fr" ? "fr-FR" : "en-GB";
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState("pending_review");
  const [busyId, setBusyId] = useState(null);
  // { store, action: "reject" | "suspend" } while the reason dialog is open
  const [reasonFor, setReasonFor] = useState(null);
  const [reason, setReason] = useState("");

  const { data, isLoading, isError } = useQuery({
    queryKey: ["adminStores", filter],
    queryFn: () => HttpService.get(`admin/stores${filter ? `?status=${filter}` : ""}`),
  });
  const stores = data?.data || [];
  const pending = data?.meta?.pending ?? 0;

  const act = async (store, action, body) => {
    setBusyId(store.id);
    try {
      await HttpService.post(`admin/stores/${store.id}/${action}`, body);
      const done = {
        approve: "{{name}} is approved. The company was emailed.",
        reject: "{{name}} was rejected. The company was emailed.",
        suspend: "{{name}} is suspended. The company was emailed.",
      }[action];
      toast.success(t(done, { name: store.attributes.name }));
      setReasonFor(null);
      setReason("");
    } catch (e) {
      toast.error(e?.errors?.reason?.[0] ? t("Write a reason of at least 5 characters.") : t("Could not save the decision."));
    }
    setBusyId(null);
    queryClient.invalidateQueries({ queryKey: ["adminStores"] });
  };

  return (
    <SoftBox py={3}>
      <ConfirmDialog
        open={Boolean(reasonFor)}
        onClose={() => setReasonFor(null)}
        cancelLabel={t("Cancel")}
        title={reasonFor?.action === "suspend" ? t("Suspend {{name}}?", { name: reasonFor?.store.attributes.name }) : t("Reject {{name}}?", { name: reasonFor?.store.attributes.name })}
        content={
          <SoftBox>
            <SoftTypography variant="button" color="text" fontWeight="regular" display="block" mb={1.5}>
              {reasonFor?.action === "suspend"
                ? t("Its listings disappear from rents.ma. Bookings already made are kept. The company receives this reason by email.")
                : t("Its listings stay hidden. The company receives this reason by email and can update its details to apply again.")}
            </SoftTypography>
            <TextField
              fullWidth
              multiline
              minRows={3}
              autoFocus
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder={t("e.g. The patente number is missing.")}
            />
          </SoftBox>
        }
        action={
          <SoftButton
            variant="gradient"
            color="error"
            size="small"
            disabled={busyId === reasonFor?.store.id || reason.trim().length < 5}
            onClick={() => act(reasonFor.store, reasonFor.action, { reason: reason.trim() })}
          >
            {reasonFor?.action === "suspend" ? t("Suspend") : t("Reject")}
          </SoftButton>
        }
      />

      <Card sx={{ mb: 3 }}>
        <SoftBox p={3} display="flex" justifyContent="space-between" alignItems="flex-start" flexWrap="wrap" gap={2}>
          <SoftBox>
            <SoftTypography variant="h5">{t("Store applications")}</SoftTypography>
            <SoftTypography variant="button" color="text" fontWeight="regular">
              {t("A company's listings appear on rents.ma only once you approve its store.")}
            </SoftTypography>
          </SoftBox>
          <SoftBox display="flex" gap={1} flexWrap="wrap">
            {FILTERS.map((f) => (
              <SoftButton key={f || "all"} size="small" variant={filter === f ? "gradient" : "outlined"} color="info" onClick={() => setFilter(f)}>
                {f ? t(STATUS_LABEL[f]) : t("All")}
                {f === "pending_review" && pending > 0 ? ` (${pending})` : ""}
              </SoftButton>
            ))}
          </SoftBox>
        </SoftBox>
      </Card>

      {isLoading && (
        <SoftBox display="flex" justifyContent="center" py={4}>
          <CircularProgress size={28} />
        </SoftBox>
      )}
      {isError && (
        <SoftTypography variant="button" color="error">
          {t("Could not load the stores.")}
        </SoftTypography>
      )}
      {!isLoading && !isError && stores.length === 0 && (
        <Card>
          <SoftBox p={3}>
            <SoftTypography variant="button" color="text">
              {filter === "pending_review" ? t("No store is waiting for review.") : t("No store here.")}
            </SoftTypography>
          </SoftBox>
        </Card>
      )}

      <Grid container spacing={3}>
        {stores.map((store) => {
          const a = store.attributes;
          const busy = busyId === store.id;
          return (
            <Grid item xs={12} lg={6} key={store.id}>
              <Card sx={{ height: "100%" }}>
                <SoftBox p={3}>
                  <SoftBox display="flex" justifyContent="space-between" alignItems="flex-start" gap={1} mb={2}>
                    <SoftBox minWidth={0}>
                      <SoftTypography variant="h6" sx={{ wordBreak: "break-word" }}>
                        {a.name || t("Unnamed store")}
                      </SoftTypography>
                      <SoftTypography variant="caption" color="text">
                        {t("Applied")} {day(a.created_at, locale)} · {t("{{count}} listings", { count: a.listings_count })}
                      </SoftTypography>
                    </SoftBox>
                    <SoftBadge variant="contained" size="xs" container color={STATUS_COLOR[a.admin_status] || "secondary"} badgeContent={t(STATUS_LABEL[a.admin_status] || a.admin_status)} />
                  </SoftBox>

                  <Row label={t("Owner")} value={a.owner ? `${a.owner.name} · ${a.owner.email}` : null} />
                  <Row label={t("Phone")} value={a.phone || a.owner?.phone} />
                  <Row label={t("Email")} value={a.email} />
                  <Row label={t("City")} value={a.city} />
                  <Row label={t("Category")} value={a.category} />
                  <Divider />
                  <Row label={t("Patente / ICE")} value={[a.patente_number, a.legal_document].filter(Boolean).join(" · ")} />
                  <Row label={t("CIN / passport")} value={a.cin_passport} />
                  {a.admin_status === "approved" && (
                    <Row
                      label={t("Subscription")}
                      value={a.subscription_status === "free" ? t("Free (no subscription)") : `${t(a.subscription_status === "trial" ? "Free month" : "Paid")} ${t("until")} ${day(a.subscription_ends_at, locale)}`}
                    />
                  )}
                  {a.rejection_reason && a.admin_status !== "approved" && <Row label={t("Reason given")} value={a.rejection_reason} />}

                  <SoftBox display="flex" gap={1} mt={2} flexWrap="wrap">
                    {a.url && a.admin_status === "approved" && (
                      <SoftButton component="a" href={`https://rents.ma/fr/store/${a.url}`} target="_blank" rel="noopener noreferrer" size="small" variant="outlined" color="dark">
                        {t("View store page")}
                      </SoftButton>
                    )}
                    {a.admin_status !== "approved" && (
                      <SoftButton size="small" variant="gradient" color="success" disabled={busy} onClick={() => act(store, "approve")}>
                        {a.admin_status === "suspended" ? t("Reinstate") : t("Approve")}
                      </SoftButton>
                    )}
                    {a.admin_status === "pending_review" && (
                      <SoftButton size="small" variant="outlined" color="error" disabled={busy} onClick={() => { setReason(""); setReasonFor({ store, action: "reject" }); }}>
                        {t("Reject")}
                      </SoftButton>
                    )}
                    {a.admin_status === "approved" && a.subscription_status !== "free" && (
                      <SoftButton size="small" variant="outlined" color="error" disabled={busy} onClick={() => { setReason(""); setReasonFor({ store, action: "suspend" }); }}>
                        {t("Suspend")}
                      </SoftButton>
                    )}
                  </SoftBox>
                </SoftBox>
              </Card>
            </Grid>
          );
        })}
      </Grid>
    </SoftBox>
  );
}

export default StoreApplications;
