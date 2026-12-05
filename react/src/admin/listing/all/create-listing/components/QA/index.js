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

// Example questions and answers that fit the listing: they all spoke of an excursion ("How long
// does the excursion take?"), also for a scooter, a car or a room. Placeholders only.
const EXAMPLES = {
  "experience": [
    "Eg: What is included in this tour?",
    "Eg: Transportation, guide, lunch",
    "Eg: How long does the excursion take?",
    "Eg: Around 4 hours",
    "Eg: Do I need to bring anything?",
    "Eg: Comfortable shoes, water, sunscreen"
  ],
  "vehicle": [
    "Eg: What is included in the price?",
    "Eg: Helmet, insurance, surf rack",
    "Eg: Can you deliver the vehicle?",
    "Eg: Yes, free delivery in Tamraght and Taghazout",
    "Eg: What do I need to bring?",
    "Eg: Driving licence and passport"
  ],
  "surf": [
    "Eg: What is included?",
    "Eg: Board, leash and wetsuit",
    "Eg: Can I change boards during the rental?",
    "Eg: Yes, at no extra cost",
    "Eg: Do you deliver?",
    "Eg: Yes, in Tamraght and Taghazout"
  ],
  "stay": [
    "Eg: What time is check-in?",
    "Eg: From 2 pm",
    "Eg: Is breakfast included?",
    "Eg: Yes, every morning",
    "Eg: Is there parking?",
    "Eg: Yes, free parking nearby"
  ],
  "transfer": [
    "Eg: How much luggage can I bring?",
    "Eg: 2 large suitcases and a surfboard",
    "Eg: What if my flight is late?",
    "Eg: We follow your flight and wait at no extra cost",
    "Eg: Where do we meet?",
    "Eg: At arrivals, with a sign with your name"
  ],
  "service": [
    "Eg: What are your opening hours?",
    "Eg: Every day, 8 am to 8 pm",
    "Eg: Is it secure?",
    "Eg: Yes, cameras and individual lockers",
    "Eg: Do I need to book in advance?",
    "Eg: No, you can come any time"
  ]
};
const GROUP = {
  tours: "experience", activities: "experience", excursions: "experience", boats: "experience",
  cars: "vehicle", motorcycles: "vehicle", scooters: "vehicle", bicycles: "vehicle", caravans: "vehicle",
  surf: "surf",
  apartments: "stay", riads: "stay", villas: "stay",
  "airport-taxis": "transfer", transportation: "transfer",
  services: "service",
};

function QA({ qa, onQaChange, category }) {

  const { t } = useTranslation();
  // No category yet: the vehicle examples (most listings are scooters and cars)
  const ex = EXAMPLES[GROUP[category]] || EXAMPLES.vehicle;


  
   return (
    <SoftBox>
      {/* Title: the card started straight with "Question 1", without saying what it is for */}
      <SoftBox mb={2}>
        <SoftTypography variant="h6" fontWeight="bold">
          {t("Frequently asked questions (optional)")}
        </SoftTypography>
        <SoftTypography variant="caption" color="text" display="block">
          {t("Shown on your listing page. Answer what customers often ask you.")}
        </SoftTypography>
      </SoftBox>
      <SoftBox>
        <Grid container spacing={3}>
          {/* Q & A - A */}
          <Grid item xs={12} md={6}>
            <FormField
              type="text"
              label={t("Question 1")}
              placeholder={t(ex[0])}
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
              placeholder={t(ex[1])}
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
              placeholder={t(ex[2])}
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
              placeholder={t(ex[3])}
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
              placeholder={t(ex[4])}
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
              placeholder={t(ex[5])}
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
