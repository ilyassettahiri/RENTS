/* eslint-disable react/prop-types */
import React from "react";

// @mui material components
import Grid from "@mui/material/Grid";

// Soft UI Dashboard PRO React components
import SoftBox from "components/SoftBox";
import SoftTypography from "components/SoftTypography";
import { useTranslation } from "react-i18next";

import SoftEditor from "components/MDEditor";


// NewProduct page components
import FormField from "admin/components/FormField";

function Itinerary({ itinerary, onItineraryChange }) {
  const { t } = useTranslation();

  const days = [
    { key: "day1", label: "Day 1", placeholderTitle: "Eg: Arrival in Marrakech", placeholderDesc: "Eg: Airport pickup and hotel check-in" },
    { key: "day2", label: "Day 2", placeholderTitle: "Eg: Explore Medina", placeholderDesc: "Eg: Guided walking tour of the Medina" },
    { key: "day3", label: "Day 3", placeholderTitle: "Eg: Atlas Mountains Adventure", placeholderDesc: "Eg: Hike and lunch with local Berber family" },
    { key: "day4", label: "Day 4", placeholderTitle: "Eg: Desert Camp Experience", placeholderDesc: "Eg: Camel ride and night in desert camp" },
    { key: "day5", label: "Day 5", placeholderTitle: "Eg: Departure", placeholderDesc: "Eg: Check-out and airport transfer" },
    { key: "day6", label: "Day 6", placeholderTitle: "Eg: Coastal Excursion", placeholderDesc: "Eg: Day trip to Essaouira on the Atlantic coast" },
    { key: "day7", label: "Day 7", placeholderTitle: "Eg: Free Day & Shopping", placeholderDesc: "Eg: Explore souks or relax before departure" },
  ];

  return (
    <SoftBox>
      <SoftBox>
        <Grid container spacing={3}>
          {days.map((day) => (
            <React.Fragment key={day.key}>
              <Grid item xs={12} sm={12}>
                <FormField
                  type="text"
                  label={t(`${day.label} (Title)`)}
                  placeholder={day.placeholderTitle}
                  name={`${day.key}title`}
                  value={itinerary[`${day.key}title`]?.value || ""}
                  onChange={onItineraryChange}
                  error={itinerary[`${day.key}title`]?.error}
                  required={false}
                />
                {itinerary[`${day.key}title`]?.error && (
                  <SoftTypography variant="caption" color="error" fontWeight="light">
                    {itinerary[`${day.key}title`]?.textError || "Title is required"}
                  </SoftTypography>
                )}
              </Grid>


              <Grid item xs={12} sm={12}>
                <SoftBox mt={2}>
                  <SoftBox mb={1} ml={0.5} lineHeight={0} display="inline-block">
                    <SoftTypography
                      component="label"
                      variant="caption"
                      fontWeight="bold"
                      textTransform="capitalize"
                    >
                      {t(`${day.label} (Description)`)}
                    </SoftTypography>
                  </SoftBox>

                  <SoftEditor
                    value={itinerary[`${day.key}desc`]?.value || ""}
                    onChange={(val) =>
                      onItineraryChange({
                        target: {
                          name: `${day.key}desc`,
                          value: val,
                        },
                      })
                    }
                  />

                  {itinerary[`${day.key}desc`]?.error && (
                    <SoftTypography variant="caption" color="error" fontWeight="light">
                      {itinerary[`${day.key}desc`]?.textError || "Description is required"}
                    </SoftTypography>
                  )}
                </SoftBox>
              </Grid>


            </React.Fragment>
          ))}
        </Grid>
      </SoftBox>
    </SoftBox>
  );
}

export default Itinerary;
