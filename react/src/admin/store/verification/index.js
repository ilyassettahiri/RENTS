import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import PropTypes from "prop-types";

import Card from "@mui/material/Card";
import Grid from "@mui/material/Grid";
import Divider from "@mui/material/Divider";
import Checkbox from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";
import MenuItem from "@mui/material/MenuItem";
import TextField from "@mui/material/TextField";
import CircularProgress from "@mui/material/CircularProgress";

import SoftBox from "components/SoftBox";
import SoftTypography from "components/SoftTypography";
import SoftBadge from "components/SoftBadge";
import SoftButton from "components/SoftButton";
import { toast } from "components/snackbar";
import HttpService from "services/http.service";

// Verified businesses only (GET/PUT my-verification, POST my-verification/documents|submit):
// the company enters its legal identity, uploads its documents (private: only the company and
// rents.ma can open them) and sends the application. Its store is approved once rents.ma has
// checked the documents.

const STATE = {
  verified: { color: "success", label: "Verified business" },
  submitted: { color: "info", label: "Sent: rents.ma is checking your documents" },
  ready: { color: "warning", label: "Complete: send it to rents.ma" },
  changes_requested: { color: "error", label: "A document needs to be replaced" },
  incomplete: { color: "secondary", label: "Incomplete" },
};
const DOC_COLOR = { approved: "success", rejected: "error", pending: "info" };
const DOC_LABEL = { approved: "Approved", rejected: "Refused", pending: "Waiting for review" };
const FORMS = { SARL: "SARL", SARL_AU: "SARL AU", SA: "SA", SNC: "SNC", SCS: "SCS", BRANCH: "Branch of a company" };
const EMPTY = { legal_name: "", legal_form: "", rc_number: "", rc_city: "", ice: "", tp_number: "", manager_name: "", manager_id_number: "" };

function errorText(e, t) {
  const first = e?.errors && Object.values(e.errors)[0]?.[0];
  return t(first || e?.message || "Something went wrong. Please try again.");
}

function DocumentRow({ doc, onDone }) {
  const { t } = useTranslation();
  const [busy, setBusy] = useState(false);
  const file = doc.file;

  const upload = async (f) => {
    if (!f) return;
    if (f.size > 10 * 1024 * 1024) {
      toast.error(t("The file is larger than 10 MB."));
      return;
    }
    const form = new FormData();
    form.append("type", doc.type);
    form.append("file", f);
    setBusy(true);
    try {
      await HttpService.post("my-verification/documents", form);
      toast.success(t("Document uploaded."));
      onDone();
    } catch (e) {
      toast.error(errorText(e, t));
    } finally {
      setBusy(false);
    }
  };

  const view = async () => {
    const tab = window.open("", "_blank");
    try {
      const res = await HttpService._axios.get(`store-documents/${file.id}/file`, { responseType: "blob" });
      const url = URL.createObjectURL(res.data);
      if (tab) tab.location.href = url;
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch (e) {
      if (tab) tab.close();
      toast.error(t("Could not open the document."));
    }
  };

  return (
    <SoftBox display="flex" flexWrap="wrap" alignItems="center" justifyContent="space-between" gap={1.5} py={1.5}>
      <SoftBox minWidth={0} flex="1 1 260px">
        <SoftTypography variant="button" fontWeight="medium" display="block">
          {doc.label} {!doc.required && <SoftTypography component="span" variant="caption" color="text">({t("optional")})</SoftTypography>}
        </SoftTypography>
        {file ? (
          <SoftTypography variant="caption" color="text" display="block">
            {file.name}
            {file.status === "rejected" && file.rejection_reason ? ` · ${t("Reason:")} ${file.rejection_reason}` : ""}
          </SoftTypography>
        ) : (
          <SoftTypography variant="caption" color={doc.required ? "error" : "text"} display="block">{t("Not uploaded yet")}</SoftTypography>
        )}
      </SoftBox>
      <SoftBox display="flex" alignItems="center" gap={1}>
        {file && <SoftBadge variant="contained" size="xs" container color={DOC_COLOR[file.status] || "secondary"} badgeContent={t(DOC_LABEL[file.status] || file.status)} />}
        {file && <SoftButton size="small" variant="outlined" color="dark" onClick={view}>{t("View")}</SoftButton>}
        {(!file || file.status !== "approved") && (
          <SoftButton component="label" size="small" variant="gradient" color="info" disabled={busy}>
            {busy ? <CircularProgress size={14} color="inherit" /> : file ? t("Replace") : t("Upload")}
            <input hidden type="file" accept="application/pdf,image/jpeg,image/png,image/webp" onChange={(e) => { upload(e.target.files?.[0]); e.target.value = ""; }} />
          </SoftButton>
        )}
      </SoftBox>
    </SoftBox>
  );
}

DocumentRow.propTypes = {
  doc: PropTypes.shape({
    type: PropTypes.string,
    label: PropTypes.string,
    required: PropTypes.bool,
    file: PropTypes.shape({ id: PropTypes.string, name: PropTypes.string, status: PropTypes.string, rejection_reason: PropTypes.string }),
  }).isRequired,
  onDone: PropTypes.func.isRequired,
};

function StoreVerification() {
  const { t, i18n } = useTranslation();
  const queryClient = useQueryClient();
  const { data, isLoading, isError } = useQuery({ queryKey: ["myVerification"], queryFn: () => HttpService.get("my-verification") });
  const { data: termsData } = useQuery({ queryKey: ["myTerms"], queryFn: () => HttpService.get("my-terms") });
  const terms = termsData?.data;
  const termsNeeded = Boolean(terms?.required && !terms?.accepted_at);
  const [agree, setAgree] = useState(false);
  const [accepting, setAccepting] = useState(false);
  const v = data?.data;
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (v?.details) setForm({ ...EMPTY, ...Object.fromEntries(Object.entries(v.details).map(([k, val]) => [k, val || ""])) });
  }, [v?.details]);

  const reload = () => {
    queryClient.invalidateQueries({ queryKey: ["myVerification"] });
  };

  const saveDetails = async () => {
    setSaving(true);
    try {
      await HttpService.put("my-verification", { ...form, ice: form.ice.replace(/\s/g, "") });
      toast.success(t("Company details saved."));
      reload();
    } catch (e) {
      toast.error(errorText(e, t));
    } finally {
      setSaving(false);
    }
  };

  const acceptTerms = async () => {
    setAccepting(true);
    try {
      await HttpService.post("my-terms/accept", { version: terms.version });
      toast.success(t("Thank you: the partner terms are accepted."));
      queryClient.invalidateQueries({ queryKey: ["myTerms"] });
    } catch (e) {
      toast.error(errorText(e, t));
    } finally {
      setAccepting(false);
    }
  };

  const submit = async () => {
    setSending(true);
    try {
      await HttpService.post("my-verification/submit", {});
      toast.success(t("Sent. rents.ma will check your documents, usually within 24 hours."));
      reload();
    } catch (e) {
      toast.error(errorText(e, t));
    } finally {
      setSending(false);
    }
  };

  if (isLoading) {
    return (
      <SoftBox display="flex" justifyContent="center" py={6}>
        <CircularProgress size={28} />
      </SoftBox>
    );
  }
  if (isError || !v) {
    return (
      <SoftBox py={3}>
        <Card>
          <SoftBox p={3}>
            <SoftTypography variant="button" color="text">{t("Create your store first, then come back to verify your company.")}</SoftTypography>
          </SoftBox>
        </Card>
      </SoftBox>
    );
  }
  if (v.exempt) {
    return (
      <SoftBox py={3}>
        <Card>
          <SoftBox p={3}>
            <SoftTypography variant="button" color="text">{t("Your store does not need verification.")}</SoftTypography>
          </SoftBox>
        </Card>
      </SoftBox>
    );
  }

  const state = STATE[v.state] || STATE.incomplete;
  const field = (key, label, props = {}) => (
    <Grid item xs={12} md={6}>
      <TextField fullWidth size="small" label={t(label)} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} {...props} />
    </Grid>
  );

  return (
    <SoftBox py={3}>
      <Card sx={{ mb: 3 }}>
        <SoftBox p={3}>
          <SoftBox display="flex" justifyContent="space-between" alignItems="flex-start" gap={2} mb={1} flexWrap="wrap">
            <SoftTypography variant="h5">{t("Company verification")}</SoftTypography>
            <SoftBadge variant="contained" size="xs" container color={state.color} badgeContent={t(state.label)} />
          </SoftBox>
          <SoftTypography variant="button" color="text" fontWeight="regular" display="block">
            {t("RENTS.ma only works with registered rental companies, so travellers can book with confidence. Enter your company details and upload your documents: we check them, then approve your store. Your documents are private: only you and the rents.ma team can see them.")}
          </SoftTypography>
        </SoftBox>
      </Card>

      <Card sx={{ mb: 3 }}>
        <SoftBox p={3}>
          <SoftTypography variant="h6" mb={2}>{t("1. Company details")}</SoftTypography>
          <Grid container spacing={2}>
            {field("legal_name", "Legal company name", { placeholder: "Atlas Rent SARL" })}
            <Grid item xs={12} md={6}>
              <TextField select fullWidth size="small" label={t("Legal form")} value={form.legal_form} onChange={(e) => setForm({ ...form, legal_form: e.target.value })}>
                {(v.legal_forms || []).map((f) => (
                  <MenuItem key={f} value={f}>{t(FORMS[f] || f)}</MenuItem>
                ))}
              </TextField>
            </Grid>
            {field("rc_number", "Commercial register (RC) number")}
            {field("rc_city", "RC city (court)")}
            {field("ice", "ICE (15 digits)", { inputProps: { inputMode: "numeric", maxLength: 19 } })}
            {field("tp_number", "Taxe professionnelle number")}
            {field("manager_name", "Manager's full name")}
            {field("manager_id_number", "Manager's ID card or passport number")}
          </Grid>
          <SoftTypography variant="caption" color="text" display="block" mt={1.5}>
            {t("Individuals and auto-entrepreneurs cannot list on RENTS.ma: only registered companies.")}
          </SoftTypography>
          <SoftBox mt={2} display="flex" justifyContent="flex-end">
            <SoftButton variant="gradient" color="info" size="small" disabled={saving} onClick={saveDetails}>
              {saving ? <CircularProgress size={14} color="inherit" /> : t("Save details")}
            </SoftButton>
          </SoftBox>
        </SoftBox>
      </Card>

      <Card sx={{ mb: 3 }}>
        <SoftBox p={3}>
          <SoftTypography variant="h6" mb={0.5}>{t("2. Documents")}</SoftTypography>
          <SoftTypography variant="caption" color="text" display="block" mb={1}>{t("PDF, JPG, PNG or WebP, up to 10 MB each. A clear scan or photo of the whole document.")}</SoftTypography>
          {v.documents.map((doc, i) => (
            <SoftBox key={doc.type}>
              {i > 0 && <Divider />}
              <DocumentRow doc={doc} onDone={reload} />
            </SoftBox>
          ))}
        </SoftBox>
      </Card>

      {terms?.required && (
        <Card sx={{ mb: 3 }}>
          <SoftBox p={3}>
            <SoftTypography variant="h6" mb={0.5}>{t("Partner terms")}</SoftTypography>
            {terms.accepted_at ? (
              <SoftTypography variant="button" color="text" fontWeight="regular">
                {t("You accepted the partner terms (version {{version}}).", { version: terms.version })}{" "}
                <a href={i18n.language === "fr" ? terms.url_fr : terms.url_en} target="_blank" rel="noopener noreferrer">{t("Read them")}</a>
              </SoftTypography>
            ) : (
              <SoftBox display="flex" alignItems="center" justifyContent="space-between" gap={2} flexWrap="wrap">
                <FormControlLabel
                  control={<Checkbox checked={agree} onChange={(e) => setAgree(e.target.checked)} />}
                  label={
                    <SoftTypography variant="button" fontWeight="regular">
                      {t("I have read and I accept the")}{" "}
                      <a href={i18n.language === "fr" ? terms.url_fr : terms.url_en} target="_blank" rel="noopener noreferrer">{t("RENTS.ma partner terms")}</a>
                    </SoftTypography>
                  }
                />
                <SoftButton variant="gradient" color="info" size="small" disabled={!agree || accepting} onClick={acceptTerms}>
                  {accepting ? <CircularProgress size={14} color="inherit" /> : t("Accept")}
                </SoftButton>
              </SoftBox>
            )}
          </SoftBox>
        </Card>
      )}

      <Card>
        <SoftBox p={3} display="flex" justifyContent="space-between" alignItems="center" gap={2} flexWrap="wrap">
          <SoftBox>
            <SoftTypography variant="h6">{t("3. Send for review")}</SoftTypography>
            <SoftTypography variant="caption" color="text" display="block">
              {v.state === "verified"
                ? t("Your company is verified.")
                : v.state === "submitted"
                  ? t("Sent. We check your documents, usually within 24 hours, and email you.")
                  : v.missing_fields.length || v.missing_documents.length
                    ? t("Complete the details and upload the required documents to send your application.")
                    : t("Everything is ready: send it to rents.ma.")}
            </SoftTypography>
          </SoftBox>
          {!["verified", "submitted"].includes(v.state) && (
            <SoftButton variant="gradient" color="success" disabled={sending || v.state !== "ready" || termsNeeded} onClick={submit}>
              {sending ? <CircularProgress size={14} color="inherit" /> : t("Send to rents.ma")}
            </SoftButton>
          )}
        </SoftBox>
      </Card>
    </SoftBox>
  );
}

export default StoreVerification;
