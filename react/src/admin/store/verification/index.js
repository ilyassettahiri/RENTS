import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import PropTypes from "prop-types";

import Card from "@mui/material/Card";
import Icon from "@mui/material/Icon";
import Grid from "@mui/material/Grid";
import Checkbox from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";
import CircularProgress from "@mui/material/CircularProgress";

import SoftBox from "components/SoftBox";
import SoftTypography from "components/SoftTypography";
import SoftBadge from "components/SoftBadge";
import SoftButton from "components/SoftButton";
import SoftInput from "components/SoftInput";
import SoftSelect from "components/SoftSelect";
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

  const status = file ? file.status : "missing";
  const tone = { approved: "#2dce89", rejected: "#ea0606", pending: "#1e90ff", missing: "#8392ab" }[status] || "#8392ab";
  const iconName = { approved: "task_alt", rejected: "error_outline", pending: "hourglass_top", missing: "upload_file" }[status] || "description";

  return (
    <SoftBox
      display="flex"
      flexWrap="wrap"
      alignItems="center"
      justifyContent="space-between"
      gap={1.5}
      p={1.75}
      sx={{
        borderRadius: "0.85rem",
        border: `1px solid ${status === "rejected" ? "rgba(234,6,6,0.3)" : "#e9ecef"}`,
        backgroundColor: status === "approved" ? "rgba(45,206,137,0.04)" : "#fff",
      }}
    >
      <SoftBox display="flex" alignItems="center" gap={1.5} minWidth={0} flex="1 1 260px">
        <SoftBox
          sx={{
            width: 40,
            height: 40,
            flexShrink: 0,
            borderRadius: "0.7rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: tone,
            backgroundColor: `${tone}1a`,
          }}
        >
          <Icon sx={{ fontSize: "22px !important" }}>{iconName}</Icon>
        </SoftBox>
        <SoftBox minWidth={0}>
          <SoftBox display="flex" alignItems="center" gap={0.75} flexWrap="wrap">
            <SoftTypography variant="button" fontWeight="bold" sx={{ lineHeight: 1.35 }}>
              {doc.label}
            </SoftTypography>
            <SoftTypography
              component="span"
              variant="caption"
              fontWeight="bold"
              sx={{
                px: 0.75,
                borderRadius: "0.4rem",
                fontSize: "0.65rem",
                textTransform: "uppercase",
                letterSpacing: "0.04em",
                color: doc.required ? "#344767" : "#8392ab",
                backgroundColor: doc.required ? "rgba(52,71,103,0.08)" : "rgba(131,146,171,0.12)",
              }}
            >
              {doc.required ? t("Required") : t("optional")}
            </SoftTypography>
          </SoftBox>
          <SoftTypography variant="caption" color="text" display="block" sx={{ lineHeight: 1.45, mt: 0.25, overflowWrap: "anywhere" }}>
            {file
              ? `${file.name}${file.status === "rejected" && file.rejection_reason ? ` · ${t("Reason:")} ${file.rejection_reason}` : ""}`
              : t("Not uploaded yet")}
          </SoftTypography>
        </SoftBox>
      </SoftBox>
      <SoftBox display="flex" alignItems="center" gap={1} flexWrap="wrap">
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
  const sent = ["submitted", "verified"].includes(v.state);
  const detailsDone = !(v.missing_fields || []).length;
  const requiredDocs = (v.documents || []).filter((d) => d.required);
  const uploadedRequired = requiredDocs.filter((d) => d.file && d.file.status !== "rejected").length;
  const docsDone = !(v.missing_documents || []).length && uploadedRequired === requiredDocs.length;
  const steps = [
    { label: t("Company details"), done: detailsDone },
    { label: t("Documents"), done: docsDone },
    { label: t("Send for review"), done: sent },
  ];
  // Numbered step title, with a check once the step is done
  const stepTitle = (n, label, done) => (
    <SoftBox display="flex" alignItems="center" gap={1.25} mb={1}>
      <SoftBox
        sx={{
          width: 28,
          height: 28,
          flexShrink: 0,
          borderRadius: "50%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "0.8rem",
          fontWeight: 700,
          color: "#fff",
          backgroundColor: done ? "#2dce89" : "#1e90ff",
        }}
      >
        {done ? <Icon sx={{ fontSize: "16px !important" }}>check</Icon> : n}
      </SoftBox>
      <SoftTypography variant="h6">{label}</SoftTypography>
    </SoftBox>
  );
  // Label above the box, like the portal's other forms: plain MUI fields looked broken in this
  // theme (on phones the label sat inside a thin box and long labels were cut off).
  const fieldLabel = (htmlFor, label) => (
    <SoftTypography component="label" htmlFor={htmlFor} variant="caption" fontWeight="bold" display="block" mb={0.5} ml={0.5}>
      {label}
    </SoftTypography>
  );
  const field = (key, label, props = {}) => (
    <Grid item xs={12} md={6}>
      {fieldLabel(`verification-${key}`, t(label))}
      <SoftInput id={`verification-${key}`} value={form[key] ?? ""} onChange={(e) => setForm({ ...form, [key]: e.target.value })} {...props} />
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

          {/* Where the application stands, in 3 steps */}
          <SoftBox display="grid" gap={1.5} mt={2.5} sx={{ gridTemplateColumns: { xs: "1fr", md: "repeat(3, 1fr)" } }}>
            {steps.map((step, i) => (
              <SoftBox
                key={step.label}
                display="flex"
                alignItems="center"
                gap={1.25}
                p={1.5}
                sx={{ borderRadius: "0.85rem", border: "1px solid #e9ecef", backgroundColor: step.done ? "rgba(45,206,137,0.06)" : "#f8f9fb" }}
              >
                <Icon sx={{ fontSize: "22px !important", color: step.done ? "#2dce89" : "#adb5bd" }}>
                  {step.done ? "check_circle" : "radio_button_unchecked"}
                </Icon>
                <SoftBox>
                  <SoftTypography variant="caption" color="text" display="block" sx={{ lineHeight: 1.2 }}>
                    {t("Step {{n}}", { n: i + 1 })}
                  </SoftTypography>
                  <SoftTypography variant="button" fontWeight="bold" sx={{ lineHeight: 1.3 }}>
                    {step.label}
                  </SoftTypography>
                </SoftBox>
              </SoftBox>
            ))}
          </SoftBox>

          <SoftBox display="flex" alignItems="center" gap={1} mt={2}>
            <Icon sx={{ fontSize: "18px !important", color: "#2dce89" }}>lock</Icon>
            <SoftTypography variant="caption" color="text" fontWeight="medium">
              {t("Private: only you and the rents.ma team can see your documents.")}
            </SoftTypography>
          </SoftBox>
        </SoftBox>
      </Card>

      <Card sx={{ mb: 3 }}>
        <SoftBox p={3}>
          {stepTitle(1, t("Company details"), detailsDone)}
          <Grid container spacing={2}>
            {field("legal_name", "Legal company name", { placeholder: "Atlas Rent SARL" })}
            <Grid item xs={12} md={6}>
              {fieldLabel(undefined, t("Legal form"))}
              <SoftSelect
                placeholder={t("Legal form")}
                aria-label={t("Legal form")}
                options={(v.legal_forms || []).map((f) => ({ value: f, label: t(FORMS[f] || f) }))}
                value={form.legal_form ? { value: form.legal_form, label: t(FORMS[form.legal_form] || form.legal_form) } : null}
                onChange={(option) => setForm({ ...form, legal_form: option ? option.value : "" })}
              />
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
          {stepTitle(2, t("Documents"), docsDone)}
          <SoftTypography variant="caption" color="text" display="block" mb={1.5}>{t("PDF, JPG, PNG or WebP, up to 10 MB each. A clear scan or photo of the whole document.")}</SoftTypography>
          {requiredDocs.length > 0 && (
            <SoftBox mb={2}>
              <SoftBox display="flex" justifyContent="space-between" mb={0.5}>
                <SoftTypography variant="caption" fontWeight="bold" color="dark">
                  {t("{{done}} of {{total}} required documents uploaded", { done: uploadedRequired, total: requiredDocs.length })}
                </SoftTypography>
              </SoftBox>
              {/* Plain bar: the theme's LinearProgress always draws full (it overrides the fill) */}
              <SoftBox sx={{ height: 6, borderRadius: 3, backgroundColor: "#e9ecef", overflow: "hidden" }}>
                <SoftBox
                  sx={{
                    height: "100%",
                    width: `${(uploadedRequired / requiredDocs.length) * 100}%`,
                    borderRadius: 3,
                    backgroundColor: docsDone ? "#2dce89" : "#1e90ff",
                    transition: "width .4s ease",
                  }}
                />
              </SoftBox>
            </SoftBox>
          )}
          <SoftBox display="flex" flexDirection="column" gap={1.25}>
            {v.documents.map((doc) => (
              <DocumentRow key={doc.type} doc={doc} onDone={reload} />
            ))}
          </SoftBox>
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
            {stepTitle(3, t("Send for review"), sent)}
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
