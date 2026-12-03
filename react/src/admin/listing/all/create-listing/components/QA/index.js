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

function QA({ qa, onQaChange }) {

  const { t } = useTranslation();


  
   return (
    <SoftBox>
      <SoftBox>
        <Grid container spacing={3}>
          {/* Q & A - A */}
          <Grid item xs={12} md={6}>
            <FormField
              type="text"
              label={t("Question 1")}
              placeholder={t("Eg: What is included in this tour?")}
              name="questiona"
              value={qa.questiona.value}
              onChange={onQaChange}
              error={qa.questiona.error}
              required={false}
            />
            {qa.questiona.error && (
              <SoftTypography variant="caption" color="error" fontWeight="light">
                {t(qa.questiona.textError || "Question A is required")}
              </SoftTypography>
            )}
          </Grid>
          <Grid item xs={12} md={6}>
            <FormField
              type="text"
              label={t("Answer 1")}
              placeholder={t("Eg: Transportation, guide, lunch")}
              name="answera"
              value={qa.answera.value}
              onChange={onQaChange}
              error={qa.answera.error}
              required={false}
            />
            {qa.answera.error && (
              <SoftTypography variant="caption" color="error" fontWeight="light">
                {t(qa.answera.textError || "Answer A is required")}
              </SoftTypography>
            )}
          </Grid>

          {/* Q & A - B */}
          <Grid item xs={12} md={6}>
            <FormField
              type="text"
              label={t("Question 2")}
              placeholder={t("Eg: How long does the excursion take?")}
              name="questionb"
              value={qa.questionb.value}
              onChange={onQaChange}
              error={qa.questionb.error}
              required={false}
            />
            {qa.questionb.error && (
              <SoftTypography variant="caption" color="error" fontWeight="light">
                {t(qa.questionb.textError || "Question B is required")}
              </SoftTypography>
            )}
          </Grid>
          <Grid item xs={12} md={6}>
            <FormField
              type="text"
              label={t("Answer 2")}
              placeholder={t("Eg: Around 4 hours")}
              name="answerb"
              value={qa.answerb.value}
              onChange={onQaChange}
              error={qa.answerb.error}
              required={false}
            />
            {qa.answerb.error && (
              <SoftTypography variant="caption" color="error" fontWeight="light">
                {t(qa.answerb.textError || "Answer B is required")}
              </SoftTypography>
            )}
          </Grid>

          {/* Q & A - C */}
          <Grid item xs={12} md={6}>
            <FormField
              type="text"
              label={t("Question 3")}
              placeholder={t("Eg: Do I need to bring anything?")}
              name="questionc"
              value={qa.questionc.value}
              onChange={onQaChange}
              error={qa.questionc.error}
              required={false}
            />
            {qa.questionc.error && (
              <SoftTypography variant="caption" color="error" fontWeight="light">
                {t(qa.questionc.textError || "Question C is required")}
              </SoftTypography>
            )}
          </Grid>
          <Grid item xs={12} md={6}>
            <FormField
              type="text"
              label={t("Answer 3")}
              placeholder={t("Eg: Comfortable shoes, water, sunscreen")}
              name="answerc"
              value={qa.answerc.value}
              onChange={onQaChange}
              error={qa.answerc.error}
              required={false}
            />
            {qa.answerc.error && (
              <SoftTypography variant="caption" color="error" fontWeight="light">
                {t(qa.answerc.textError || "Answer C is required")}
              </SoftTypography>
            )}
          </Grid>
        </Grid>
      </SoftBox>
    </SoftBox>
  );


}


export default QA;
