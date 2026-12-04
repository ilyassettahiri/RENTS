import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import PropTypes from "prop-types";

import Card from "@mui/material/Card";
import Grid from "@mui/material/Grid";
import Divider from "@mui/material/Divider";
import CircularProgress from "@mui/material/CircularProgress";

import SoftBox from "components/SoftBox";
import SoftTypography from "components/SoftTypography";
import SoftBadge from "components/SoftBadge";
import SoftButton from "components/SoftButton";
import SoftInput from "components/SoftInput";
import SoftSelect from "components/SoftSelect";
import { toast } from "components/snackbar";
import HttpService from "services/http.service";

const METHODS = ["bank_transfer", "cash"];
const METHOD_LABELS = { bank_transfer: "Bank transfer", cash: "Cash" };

// Field label shown above its box
const fieldLabel = (htmlFor, text) => (
  <SoftTypography component="label" htmlFor={htmlFor} variant="caption" fontWeight="bold" display="block" mb={0.5} ml={0.5}>
    {text}
  </SoftTypography>
);

// "I've paid": the company declares its subscription payment with the transfer receipt
// (POST my-subscription/receipts). rents.ma checks the money arrived and confirms it, which
// extends the paid month and emails a receipt; or refuses it with a reason.

const STATUS = { pending: ["info", "Waiting for confirmation"], confirmed: ["success", "Confirmed"], rejected: ["error", "Refused"] };

function DeclarePayment({ price, canPay }) {
  const { t, i18n } = useTranslation();
  const locale = i18n.language === "fr" ? "fr-FR" : "en-GB";
  const queryClient = useQueryClient();
  const { data } = useQuery({ queryKey: ["myReceipts"], queryFn: () => HttpService.get("my-subscription/receipts") });
  const receipts = data?.data || [];
  const [form, setForm] = useState({ months: "1", amount: String(price || 200), method: "bank_transfer", reference: "", paid_on: "" });
  const [file, setFile] = useState(null);
  const [sending, setSending] = useState(false);

  const setMonths = (m) => setForm({ ...form, months: m, amount: String((price || 200) * (Number(m) || 1)) });

  const send = async () => {
    const body = new FormData();
    Object.entries(form).forEach(([k, v]) => v !== "" && body.append(k, v));
    if (file) body.append("file", file);
    setSending(true);
    try {
      await HttpService.post("my-subscription/receipts", body);
      toast.success(t("Thank you. rents.ma will confirm your payment once it is received."));
      setFile(null);
      setForm({ ...form, reference: "", paid_on: "" });
      queryClient.invalidateQueries({ queryKey: ["myReceipts"] });
    } catch (e) {
      const first = e?.errors && Object.values(e.errors)[0]?.[0];
      toast.error(t(first || e?.message || "Something went wrong. Please try again."));
    } finally {
      setSending(false);
    }
  };

  return (
    <Card>
      <SoftBox p={3}>
        <SoftTypography variant="h6" mb={0.5}>{t("I've paid")}</SoftTypography>
        <SoftTypography variant="caption" color="text" display="block" mb={2}>
          {t("After your bank transfer, send us the receipt here. We confirm it once the money arrives and your paid month is extended.")}
        </SoftTypography>
        {canPay ? (
          // Labels above the boxes like the portal's other forms (plain MUI fields looked broken here)
          <Grid container spacing={2}>
            <Grid item xs={6} md={3}>
              {fieldLabel(undefined, t("Months"))}
              <SoftSelect
                aria-label={t("Months")}
                options={[1, 2, 3, 6, 12].map((m) => ({ value: String(m), label: String(m) }))}
                value={{ value: String(form.months), label: String(form.months) }}
                onChange={(option) => setMonths(option.value)}
              />
            </Grid>
            <Grid item xs={6} md={3}>
              {fieldLabel("pay-amount", t("Amount (DH)"))}
              <SoftInput id="pay-amount" type="number" inputProps={{ inputMode: "decimal" }} value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
            </Grid>
            <Grid item xs={12} md={3}>
              {fieldLabel(undefined, t("Method"))}
              <SoftSelect
                aria-label={t("Method")}
                options={METHODS.map((m) => ({ value: m, label: t(METHOD_LABELS[m]) }))}
                value={{ value: form.method, label: t(METHOD_LABELS[form.method] || form.method) }}
                onChange={(option) => setForm({ ...form, method: option.value })}
              />
            </Grid>
            <Grid item xs={12} md={3}>
              {fieldLabel("pay-date", t("Paid on"))}
              <SoftInput id="pay-date" type="date" value={form.paid_on} onChange={(e) => setForm({ ...form, paid_on: e.target.value })} />
            </Grid>
            <Grid item xs={12} md={6}>
              {fieldLabel("pay-reference", t("Transfer reference (optional)"))}
              <SoftInput id="pay-reference" value={form.reference} onChange={(e) => setForm({ ...form, reference: e.target.value })} />
            </Grid>
            <Grid item xs={12} md={6}>
              <SoftButton component="label" variant="outlined" color="dark" size="small" fullWidth>
                {file ? file.name : form.method === "bank_transfer" ? t("Attach the transfer receipt") : t("Attach a receipt (optional)")}
                <input hidden type="file" accept="application/pdf,image/jpeg,image/png,image/webp" onChange={(e) => setFile(e.target.files?.[0] || null)} />
              </SoftButton>
            </Grid>
            <Grid item xs={12} display="flex" justifyContent="flex-end">
              <SoftButton variant="gradient" color="success" disabled={sending || (form.method === "bank_transfer" && !file) || !(Number(form.amount) > 0)} onClick={send}>
                {sending ? <CircularProgress size={14} color="inherit" /> : t("Send to rents.ma")}
              </SoftButton>
            </Grid>
          </Grid>
        ) : (
          <SoftTypography variant="button" color="text" fontWeight="regular">{t("Your store must be approved before you pay the subscription.")}</SoftTypography>
        )}

        {receipts.length > 0 && (
          <SoftBox mt={3}>
            <SoftTypography variant="button" fontWeight="medium" display="block" mb={1}>{t("Your declared payments")}</SoftTypography>
            {receipts.map((r, i) => {
              const [color, label] = STATUS[r.status] || ["secondary", r.status];
              return (
                <SoftBox key={r.id}>
                  {i > 0 && <Divider />}
                  <SoftBox display="flex" justifyContent="space-between" alignItems="center" py={1} gap={2} flexWrap="wrap">
                    <SoftBox>
                      <SoftTypography variant="button" fontWeight="medium" display="block">
                        {`${r.amount} DH · ${r.months} ${t("month(s)")}`}
                      </SoftTypography>
                      <SoftTypography variant="caption" color="text">
                        {new Date(r.created_at).toLocaleDateString(locale, { day: "numeric", month: "long", year: "numeric" })}
                        {r.status === "rejected" && r.rejection_reason ? ` · ${t("Reason:")} ${r.rejection_reason}` : ""}
                      </SoftTypography>
                    </SoftBox>
                    <SoftBadge variant="contained" size="xs" container color={color} badgeContent={t(label)} />
                  </SoftBox>
                </SoftBox>
              );
            })}
          </SoftBox>
        )}
      </SoftBox>
    </Card>
  );
}

DeclarePayment.propTypes = { price: PropTypes.number, canPay: PropTypes.bool };

export default DeclarePayment;
