/* eslint-disable react/prop-types */

// @mui material components
import Grid from "@mui/material/Grid";

// Soft UI Dashboard PRO React components
import SoftBox from "components/SoftBox";
import SoftTypography from "components/SoftTypography";
import SoftSelect from "components/SoftSelect";
import { useTranslation } from 'react-i18next';

// NewProduct page components
import FormField from "admin/components/FormField";

function Pricing({ pricing, onPricingChange }) {

  const { t } = useTranslation();
  // Weekly / monthly prices only make sense for prices per day or per night
  const longStay = ["day", "night", ""].includes(String(pricing.per?.value || "").toLowerCase());


  return (
    <SoftBox>
      <SoftBox>







        <Grid container spacing={3}>




          {/* Phone Number Field */}
          <Grid item xs={12} sm={12}>
            <FormField
              type="text"
              label={t("Phone Number")}

              placeholder={t("Eg: +212673044836")}
              name="phone"
              value={pricing.phone.value}
              onChange={onPricingChange}
              error={pricing.phone.error}
            />

            {pricing.phone.error && (
              <SoftTypography variant="caption" color="error" fontWeight="light">
                {t(pricing.phone.textError || "Phone number is required")}
              </SoftTypography>
            )}
          </Grid>




          {/* Price Field */}
          <Grid item xs={12} sm={4}>
            <FormField
              type="text"
              label={t("Price")}
              placeholder={t("Eg: 99.00")}
              name="price"
              value={pricing.price.value}
              onChange={onPricingChange}
              error={pricing.price.error}
            />

            {pricing.price.error ? (
              <SoftTypography variant="caption" color="error" fontWeight="light">
                {t(pricing.price.textError || "Price is required.")}
              </SoftTypography>
            ) : longStay && (
              <SoftTypography variant="caption" color="text" fontWeight="regular" display="block" lineHeight={1.3}>
                {t("Price for 1 day. Put cheaper weekly or monthly rates below, not here.")}
              </SoftTypography>
            )}
          </Grid>

          {/* Per Field */}
          <Grid item xs={12} sm={4}>
            <SoftBox mb={1} ml={0.5} lineHeight={0} display="inline-block">
              <SoftTypography component="label" variant="caption" fontWeight="bold" textTransform="capitalize">
              {t("Per")}
                <span style={{ color: "red" }}> *</span>
              </SoftTypography>
            </SoftBox>
            <SoftSelect
              value={{ value: pricing.per.value, label: t(pricing.per.value) }}
              options={[
                { value: "Hour", label: t("Hour") },
                { value: "Day", label: t("Day") },
                { value: "Half Day", label: t("Half Day") },
                { value: "Night", label: t("Night") },
                { value: "Week", label: t("Week") },
                { value: "Month", label: t("Month") },
                { value: "Year", label: t("Year") },
                { value: "Meal", label: t("Meal") },
                { value: "Trip", label: t("Trip") },
                { value: "Tour", label: t("Tour") },
                { value: "Excursion", label: t("Excursion") },
              ]}
              onChange={(option) => onPricingChange(null, "per", option.value)}
            />
          </Grid>

          {/* Currency Field */}
          <Grid item xs={12} sm={4}>
            <SoftBox mb={1} ml={0.5} lineHeight={0} display="inline-block">
              <SoftTypography component="label" variant="caption" fontWeight="bold" textTransform="capitalize">
              {t("Currency")}
                <span style={{ color: "red" }}> *</span>
              </SoftTypography>
            </SoftBox>
            <SoftSelect
              value={{ value: pricing.currency.value, label: pricing.currency.value }}
              options={[
                { value: "MAD", label: "MAD" },
                { value: "EUR", label: "EUR" },
                { value: "USD", label: "USD" },
              ]}
              onChange={(option) => onPricingChange(null, "currency", option.value)}
            />
          </Grid>

          {/* Weekly / monthly prices (2026-12-03): optional lower prices per day for long rentals,
              used in the booking total from 7 / 30 days. Only for prices per day or per night. */}
          {longStay && ["weeklyPrice", "monthlyPrice"].map((key) => (
            <Grid item xs={12} sm={6} key={key}>
              <FormField
                type="text"
                inputMode="decimal"
                label={key === "weeklyPrice" ? t("Weekly price (per day)") : t("Monthly price (per day)")}
                required={false}
                placeholder={t("Optional")}
                name={key}
                value={pricing[key]?.value ?? ""}
                onChange={onPricingChange}
                error={Boolean(pricing[key]?.error)}
              />
              <SoftTypography variant="caption" color={pricing[key]?.error ? "error" : "text"} fontWeight="regular" display="block" lineHeight={1.3}>
                {pricing[key]?.error
                  ? t(pricing[key].textError)
                  : key === "weeklyPrice"
                  ? t("Used for rentals of 7 days or more. Leave empty if you have no weekly rate.")
                  : t("Used for rentals of 30 days or more. Leave empty if you have no monthly rate.")}
              </SoftTypography>
            </Grid>
          ))}

          
        </Grid>




      </SoftBox>
    </SoftBox>
  );
}


export default Pricing;
