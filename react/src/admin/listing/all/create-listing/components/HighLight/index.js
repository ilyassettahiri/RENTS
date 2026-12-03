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

function HighLight({ highlight, onHighlightChange }) {

  const { t } = useTranslation();


  return (
  <SoftBox>
    <SoftBox>
      <Grid container spacing={3}>
        {/* Expectation 1 */}
        <Grid item xs={12} sm={12}>
          <FormField
            type="text"
            label={t("What To Expect 1 (Title)")}
            placeholder={t("Eg: Atlas Mountains View")}
            name="detaila"
            value={highlight.detaila.value}
            onChange={onHighlightChange}
            error={highlight.detaila.error}
            required={false}
          />
          {highlight.detaila.error && (
            <SoftTypography variant="caption" color="error" fontWeight="light">
              {t(highlight.detaila.textError || "Title is required")}
            </SoftTypography>
          )}
        </Grid>

        <Grid item xs={12} sm={12}>
          <FormField
            type="text"
            label={t("Description")}
            placeholder={t("Eg: Stunning panoramic scenery")}
            name="answerdetaila"
            value={highlight.answerdetaila.value}
            onChange={onHighlightChange}
            error={highlight.answerdetaila.error}
            required={false}
          />
          {highlight.answerdetaila.error && (
            <SoftTypography variant="caption" color="error" fontWeight="light">
              {t(highlight.answerdetaila.textError || "Description is required")}
            </SoftTypography>
          )}
        </Grid>

        {/* Expectation 2 */}
        <Grid item xs={12} sm={12}>
          <FormField
            type="text"
            label={t("What To Expect 2 (Title)")}
            placeholder={t("Eg: Traditional Berber Villages")}
            name="detailb"
            value={highlight.detailb.value}
            onChange={onHighlightChange}
            error={highlight.detailb.error}
            required={false}
          />
          {highlight.detailb.error && (
            <SoftTypography variant="caption" color="error" fontWeight="light">
              {t(highlight.detailb.textError || "Title is required")}
            </SoftTypography>
          )}
        </Grid>

        <Grid item xs={12} sm={12}>
          <FormField
            type="text"
            label={t("Description")}
            placeholder={t("Eg: Learn about Berber culture and traditions")}
            name="answerdetailb"
            value={highlight.answerdetailb.value}
            onChange={onHighlightChange}
            error={highlight.answerdetailb.error}
            required={false}
          />
          {highlight.answerdetailb.error && (
            <SoftTypography variant="caption" color="error" fontWeight="light">
              {t(highlight.answerdetailb.textError || "Description is required")}
            </SoftTypography>
          )}
        </Grid>

        {/* Expectation 3 */}
        <Grid item xs={12} sm={12}>
          <FormField
            type="text"
            label={t("What To Expect 3 (Title)")}
            placeholder={t("Eg: Camel Ride")}
            name="detailc"
            value={highlight.detailc.value}
            onChange={onHighlightChange}
            error={highlight.detailc.error}
            required={false}
          />
          {highlight.detailc.error && (
            <SoftTypography variant="caption" color="error" fontWeight="light">
              {t(highlight.detailc.textError || "Title is required")}
            </SoftTypography>
          )}
        </Grid>

        <Grid item xs={12} sm={12}>
          <FormField
            type="text"
            label={t("Description")}
            placeholder={t("Eg: Enjoy a peaceful camel ride through the desert")}
            name="answerdetailc"
            value={highlight.answerdetailc.value}
            onChange={onHighlightChange}
            error={highlight.answerdetailc.error}
            required={false}
          />
          {highlight.answerdetailc.error && (
            <SoftTypography variant="caption" color="error" fontWeight="light">
              {t(highlight.answerdetailc.textError || "Description is required")}
            </SoftTypography>
          )}
        </Grid>

        

        
      </Grid>
    </SoftBox>
  </SoftBox>
);


}


export default HighLight;
