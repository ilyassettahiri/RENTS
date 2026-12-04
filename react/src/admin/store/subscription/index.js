import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";

import Card from "@mui/material/Card";
import Grid from "@mui/material/Grid";
import Divider from "@mui/material/Divider";
import CircularProgress from "@mui/material/CircularProgress";

import SoftBox from "components/SoftBox";
import SoftTypography from "components/SoftTypography";
import SoftBadge from "components/SoftBadge";
import HttpService from "services/http.service";
import DeclarePayment from "./declare-payment";

// The company's own subscription (GET my-subscription): status, paid until, price, how to pay,
// and the payments recorded by rents.ma. Free stores (the owner's) only see "Free".

function day(iso, locale) {
  return iso ? new Date(iso).toLocaleDateString(locale, { day: "numeric", month: "long", year: "numeric" }) : "—";
}

const STATUS = {
  free: { color: "success", label: "Free (no subscription)" },
  trial: { color: "info", label: "Free month" },
  active: { color: "success", label: "Paid" },
  past_due: { color: "error", label: "Payment due" },
};

function StoreSubscription() {
  const { t, i18n } = useTranslation();
  const locale = i18n.language === "fr" ? "fr-FR" : "en-GB";

  const { data, isLoading, isError } = useQuery({
    queryKey: ["mySubscription"],
    queryFn: () => HttpService.get("my-subscription"),
  });
  const a = data?.data?.attributes;

  if (isLoading) {
    return (
      <SoftBox display="flex" justifyContent="center" py={6}>
        <CircularProgress size={28} />
      </SoftBox>
    );
  }
  if (isError || !a) {
    return (
      <SoftBox py={3}>
        <Card>
          <SoftBox p={3}>
            <SoftTypography variant="button" color="text">
              {t("Could not load your subscription.")}
            </SoftTypography>
          </SoftBox>
        </Card>
      </SoftBox>
    );
  }

  const free = a.subscription_status === "free";
  // A new company stays "free" until it is approved (approval starts its free month): it was told
  // "Your store is free: there is nothing to pay", as if it would never pay.
  const awaitingApproval = free && a.admin_status !== "approved";
  const status = awaitingApproval
    ? { color: "warning", label: "Waiting for approval" }
    : STATUS[a.subscription_status] || { color: "secondary", label: a.subscription_status };

  let summary = "";
  if (awaitingApproval) summary = t("Your free month starts on the day your store is approved. The price, the end date and how to pay will then appear here.");
  else if (free) summary = t("Your store is free: there is nothing to pay.");
  else if (a.stage === "hidden") summary = t("Your listings are hidden on rents.ma because the subscription is unpaid. They come back as soon as your payment is recorded.");
  else if (a.stage === "overdue") summary = t("Your subscription has ended. Your listings stay online until {{date}}; pay before then to keep them visible.", { date: day(a.hidden_from, locale) });
  else if (a.subscription_status === "trial") summary = t("You are in your free month, until {{date}}.", { date: day(a.subscription_ends_at, locale) });
  else summary = t("Your subscription is paid until {{date}}.", { date: day(a.subscription_ends_at, locale) });

  return (
    <SoftBox py={3}>
      <Grid container spacing={3}>
        <Grid item xs={12} lg={7}>
          <Card sx={{ height: "100%" }}>
            <SoftBox p={3}>
              <SoftBox display="flex" justifyContent="space-between" alignItems="flex-start" gap={2} mb={2} flexWrap="wrap">
                <SoftTypography variant="h5">{t("Subscription")}</SoftTypography>
                <SoftBadge variant="contained" size="xs" container color={status.color} badgeContent={t(status.label)} />
              </SoftBox>
              <SoftTypography variant="button" color="text" fontWeight="regular" display="block" mb={3}>
                {summary}
              </SoftTypography>

              {!free && (
                <>
                  <Divider />
                  <SoftBox display="flex" justifyContent="space-between" py={1}>
                    <SoftTypography variant="button" color="text" fontWeight="regular">{t("Price")}</SoftTypography>
                    <SoftTypography variant="button" fontWeight="medium">{t("{{price}} DH / month", { price: a.price })}</SoftTypography>
                  </SoftBox>
                  <SoftBox display="flex" justifyContent="space-between" py={1}>
                    <SoftTypography variant="button" color="text" fontWeight="regular">
                      {a.subscription_status === "trial" ? t("Free month until") : t("Paid until")}
                    </SoftTypography>
                    <SoftTypography variant="button" fontWeight="medium">{day(a.subscription_ends_at, locale)}</SoftTypography>
                  </SoftBox>
                  <SoftBox display="flex" justifyContent="space-between" py={1}>
                    <SoftTypography variant="button" color="text" fontWeight="regular">{t("Listings on rents.ma")}</SoftTypography>
                    <SoftTypography variant="button" fontWeight="medium" color={a.listings_visible ? "success" : "error"}>
                      {a.listings_visible ? t("Visible") : t("Hidden")}
                    </SoftTypography>
                  </SoftBox>
                  <SoftTypography variant="caption" color="text" display="block" mt={1}>
                    {t("You receive a reminder by email 7 days and 1 day before the end. If a payment is late, your listings stay online {{days}} more days.", { days: a.grace_days })}
                  </SoftTypography>
                </>
              )}
            </SoftBox>
          </Card>
        </Grid>

        {!free && (
          <Grid item xs={12} lg={5}>
            <Card sx={{ height: "100%" }}>
              <SoftBox p={3}>
                <SoftTypography variant="h6" mb={1}>{t("How to pay")}</SoftTypography>
                <SoftTypography variant="button" color="text" fontWeight="regular" sx={{ whiteSpace: "pre-line" }}>
                  {a.payment_instructions}
                </SoftTypography>
                <SoftTypography variant="caption" color="text" display="block" mt={2}>
                  {t("Once your payment is recorded, you receive a confirmation email and the new end date appears here.")}
                </SoftTypography>
              </SoftBox>
            </Card>
          </Grid>
        )}

        {!free && (
          <Grid item xs={12}>
            <DeclarePayment price={a.price} canPay={["approved", "suspended"].includes(a.admin_status)} />
          </Grid>
        )}

        {!free && (
          <Grid item xs={12}>
            <Card>
              <SoftBox p={3}>
                <SoftTypography variant="h6" mb={2}>{t("Payment history")}</SoftTypography>
                {a.payments.length === 0 ? (
                  <SoftTypography variant="button" color="text" fontWeight="regular">
                    {t("No payment recorded yet.")}
                  </SoftTypography>
                ) : (
                  a.payments.map((p, i) => (
                    <SoftBox key={p.id}>
                      {i > 0 && <Divider />}
                      <SoftBox display="flex" justifyContent="space-between" alignItems="center" py={1} gap={2} flexWrap="wrap">
                        <SoftBox>
                          <SoftTypography variant="button" fontWeight="medium" display="block">{day(p.date, locale)}</SoftTypography>
                          <SoftTypography variant="caption" color="text">
                            {p.method === "cash" ? t("Cash") : t("Bank transfer")}
                            {p.reference ? ` · ${p.reference}` : ""}
                          </SoftTypography>
                        </SoftBox>
                        <SoftTypography variant="button" fontWeight="bold">{`${p.amount} ${p.currency === "MAD" ? "DH" : p.currency}`}</SoftTypography>
                      </SoftBox>
                    </SoftBox>
                  ))
                )}
              </SoftBox>
            </Card>
          </Grid>
        )}
      </Grid>
    </SoftBox>
  );
}

export default StoreSubscription;
