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
            name="desca"
            value={highlight.desca.value}
            onChange={onHighlightChange}
            error={highlight.desca.error}
          />
          {highlight.desca.error && (
            <SoftTypography variant="caption" color="error" fontWeight="light">
              {highlight.desca.textError || "Description is required"}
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
            name="descb"
            value={highlight.descb.value}
            onChange={onHighlightChange}
            error={highlight.descb.error}
          />
          {highlight.descb.error && (
            <SoftTypography variant="caption" color="error" fontWeight="light">
              {highlight.descb.textError || "Description is required"}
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
            name="descc"
            value={highlight.descc.value}
            onChange={onHighlightChange}
            error={highlight.descc.error}
          />
          {highlight.descc.error && (
            <SoftTypography variant="caption" color="error" fontWeight="light">
              {highlight.descc.textError || "Description is required"}
            </SoftTypography>
          )}
        </Grid>

        

        
      </Grid>
    </SoftBox>
  </SoftBox>
);


}


export default HighLight;
