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
            placeholder="Eg: Atlas Mountains View"
            name="titlea"
            value={highlight.titlea.value}
            onChange={onHighlightChange}
            error={highlight.titlea.error}
          />
          {highlight.titlea.error && (
            <SoftTypography variant="caption" color="error" fontWeight="light">
              {highlight.titlea.textError || "Title is required"}
            </SoftTypography>
          )}
        </Grid>

        <Grid item xs={12} sm={12}>
          <FormField
            type="text"
            label={t("Description")}
            placeholder="Eg: Stunning panoramic scenery"
            name="answera"
            value={highlight.answera.value}
            onChange={onHighlightChange}
            error={highlight.answera.error}
          />
          {highlight.answera.error && (
            <SoftTypography variant="caption" color="error" fontWeight="light">
              {highlight.answera.textError || "Description is required"}
            </SoftTypography>
          )}
        </Grid>

        {/* Expectation 2 */}
        <Grid item xs={12} sm={12}>
          <FormField
            type="text"
            label={t("What To Expect 2 (Title)")}
            placeholder="Eg: Traditional Berber Villages"
            name="titleb"
            value={highlight.titleb.value}
            onChange={onHighlightChange}
            error={highlight.titleb.error}
          />
          {highlight.titleb.error && (
            <SoftTypography variant="caption" color="error" fontWeight="light">
              {highlight.titleb.textError || "Title is required"}
            </SoftTypography>
          )}
        </Grid>

        <Grid item xs={12} sm={12}>
          <FormField
            type="text"
            label={t("Description")}
            placeholder="Eg: Learn about Berber culture and traditions"
            name="answerb"
            value={highlight.answerb.value}
            onChange={onHighlightChange}
            error={highlight.answerb.error}
          />
          {highlight.answerb.error && (
            <SoftTypography variant="caption" color="error" fontWeight="light">
              {highlight.answerb.textError || "Description is required"}
            </SoftTypography>
          )}
        </Grid>

        {/* Expectation 3 */}
        <Grid item xs={12} sm={12}>
          <FormField
            type="text"
            label={t("What To Expect 3 (Title)")}
            placeholder="Eg: Camel Ride"
            name="titlec"
            value={highlight.titlec.value}
            onChange={onHighlightChange}
            error={highlight.titlec.error}
          />
          {highlight.titlec.error && (
            <SoftTypography variant="caption" color="error" fontWeight="light">
              {highlight.titlec.textError || "Title is required"}
            </SoftTypography>
          )}
        </Grid>

        <Grid item xs={12} sm={12}>
          <FormField
            type="text"
            label={t("Description")}
            placeholder="Eg: Enjoy a peaceful camel ride through the desert"
            name="answerc"
            value={highlight.answerc.value}
            onChange={onHighlightChange}
            error={highlight.answerc.error}
          />
          {highlight.answerc.error && (
            <SoftTypography variant="caption" color="error" fontWeight="light">
              {highlight.answerc.textError || "Description is required"}
            </SoftTypography>
          )}
        </Grid>

        {/* Expectation 4 */}
        <Grid item xs={12} sm={12}>
          <FormField
            type="text"
            label={t("What To Expect 4 (Title)")}
            placeholder="Eg: Local Cuisine Experience"
            name="titled"
            value={highlight.titled.value}
            onChange={onHighlightChange}
            error={highlight.titled.error}
          />
          {highlight.titled.error && (
            <SoftTypography variant="caption" color="error" fontWeight="light">
              {highlight.titled.textError || "Title is required"}
            </SoftTypography>
          )}
        </Grid>

        <Grid item xs={12} sm={12}>
          <FormField
            type="text"
            label={t("Description")}
            placeholder="Eg: Taste authentic Moroccan dishes"
            name="answerd"
            value={highlight.answerd.value}
            onChange={onHighlightChange}
            error={highlight.answerd.error}
          />
          {highlight.answerd.error && (
            <SoftTypography variant="caption" color="error" fontWeight="light">
              {highlight.answerd.textError || "Description is required"}
            </SoftTypography>
          )}
        </Grid>

        {/* Expectation 5 */}
        <Grid item xs={12} sm={12}>
          <FormField
            type="text"
            label={t("What To Expect 5 (Title)")}
            placeholder="Eg: Sunset Viewpoint"
            name="titlee"
            value={highlight.titlee.value}
            onChange={onHighlightChange}
            error={highlight.titlee.error}
          />
          {highlight.titlee.error && (
            <SoftTypography variant="caption" color="error" fontWeight="light">
              {highlight.titlee.textError || "Title is required"}
            </SoftTypography>
          )}
        </Grid>

        <Grid item xs={12} sm={12}>
          <FormField
            type="text"
            label={t("Description")}
            placeholder="Eg: Capture breathtaking sunset moments"
            name="answere"
            value={highlight.answere.value}
            onChange={onHighlightChange}
            error={highlight.answere.error}
          />
          {highlight.answere.error && (
            <SoftTypography variant="caption" color="error" fontWeight="light">
              {highlight.answere.textError || "Description is required"}
            </SoftTypography>
          )}
        </Grid>
      </Grid>
    </SoftBox>
  </SoftBox>
);


}


export default HighLight;
