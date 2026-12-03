import React, { useState, useEffect } from "react";
import PropTypes from "prop-types";

// @mui material components
import CollapseList from "admin/components/CollapseList";
import SoftBox from "components/SoftBox";
import { useTranslation } from 'react-i18next';
import OneSelect from "admin/components/OneSelect";
import { Incrementer } from 'admin/components/Quantity/Incrementer';
import FormField from "admin/components/FormFieldCollap";


import MultSelect from "admin/components/MultSelect";

const imagePath = process.env.REACT_APP_IMAGE_BASE_URL || '';

// Define the dynamic paths for each image
const icon1 = `${imagePath}/categoryicons/activities/age_requirement.svg`;
const icon2 = `${imagePath}/categoryicons/activities/duration.svg`;
const icon3 = `${imagePath}/categoryicons/activities/language.svg`;
const icon4 = `${imagePath}/categoryicons/activities/safety_equipment.svg`;
const icon5 = `${imagePath}/categoryicons/activities/type.svg`;
const icon6 = `${imagePath}/categoryicons/activities/equipment.svg`;
const icon7 = `${imagePath}/categoryicons/activities/cancellation.svg`;
const icon8 = `${imagePath}/categoryicons/activities/monitor.svg`;
const icon9 = `${imagePath}/categoryicons/cars/more_details.svg`;

const icon10 = `${imagePath}/categoryicons/activities/equipment.svg`;
const icon11 = `${imagePath}/categoryicons/activities/cancellation.svg`;
const icon12 = `${imagePath}/categoryicons/activities/monitor.svg`;


export {
  icon1,
  icon2,
  icon3,
  icon4,
  icon5,
  icon6,
  icon7,
  icon8,
  icon9,
  icon10,
  icon11,
  icon12,
};


const MoreDetails = [
  { value: 'Elevation Gain', label: 'Elevation Gain' },
  { value: 'Trail Difficulty', label: 'Trail Difficulty' },
  { value: 'Water Depth', label: 'Water Depth' },
  { value: 'Climbing Grade', label: 'Climbing Grade' },
  { value: 'Wind Speed', label: 'Wind Speed' },
  { value: 'River Rapids Class', label: 'River Rapids Class' },
  { value: 'Wave Height', label: 'Wave Height' },
  { value: 'Snow Depth', label: 'Snow Depth' },
  { value: 'Wildlife Encounters', label: 'Wildlife Encounters' },
  { value: 'Required Fitness Level', label: 'Required Fitness Level' },
  { value: 'Instructor to Participant Ratio', label: 'Instructor to Participant Ratio' },
  
];




const Equipment = [
  { value: 'Hiking Boots', label: 'Hiking Boots' },
  { value: 'Climbing Harness', label: 'Climbing Harness' },
  { value: 'Helmet', label: 'Helmet' },
  { value: 'Life Jacket', label: 'Life Jacket' },
  { value: 'Kayak/Paddle', label: 'Kayak/Paddle' },
  { value: 'Snorkel Gear', label: 'Snorkel Gear' },
  { value: 'Surfboard', label: 'Surfboard' },
  { value: 'Ski/Snowboard Equipment', label: 'Ski/Snowboard Equipment' },
  { value: 'Binoculars', label: 'Binoculars' },
  { value: 'Backpack', label: 'Backpack' },
  { value: 'Tent', label: 'Tent' },
  { value: 'Sleeping Bag', label: 'Sleeping Bag' }
];





const Language = [
  { value: 'English', label: 'English' },
  { value: 'Spanish', label: 'Spanish' },
  { value: 'French', label: 'French' },
  { value: 'German', label: 'German' },
  { value: 'Arabic', label: 'Arabic' },
  { value: 'Chinese', label: 'Chinese' },
  { value: 'Japanese', label: 'Japanese' },
  { value: 'Italian', label: 'Italian' },
  { value: 'Dutch', label: 'Dutch' },
];

const Cancellation = [
  { value: 'Full Refund Available', label: 'Full Refund Available' },
  { value: 'Partial Refund Available', label: 'Partial Refund Available' },
  { value: 'No Refund', label: 'No Refund' }
];


export const Includes = [
  { value: 'Hotel Pickup & Drop-off', label: 'Hotel Pickup & Drop-off' },
  { value: 'Professional Guide', label: 'Professional Guide' },
  { value: 'Safety Equipment Included', label: 'Safety Equipment Included' },
  { value: 'Lunch / Traditional Meal', label: 'Lunch / Traditional Meal' },
  { value: 'Bottled Water & Snacks', label: 'Bottled Water & Snacks' },
  { value: 'Entry Fees & Tickets', label: 'Entry Fees & Tickets' },
  { value: 'Driver & Fuel', label: 'Driver & Fuel' },
  { value: 'Photos & Videos', label: 'Photos & Videos' },
];

export const Notincluded = [
  { value: 'Tips & Gratuities', label: 'Tips & Gratuities' },
  { value: 'Drinks & Alcoholic Beverages', label: 'Drinks & Alcoholic Beverages' },
  { value: 'Personal Expenses', label: 'Personal Expenses' },
  { value: 'Souvenirs', label: 'Souvenirs' },
  { value: 'Travel & Medical Insurance', label: 'Travel & Medical Insurance' },
  { value: 'Optional Activities/Add-ons', label: 'Optional Activities/Add-ons' },
];

export const Accessibility = [
  { value: 'Wheelchair Accessible', label: 'Wheelchair Accessible' },
  { value: 'Stroller Accessible', label: 'Stroller Accessible' },
  { value: 'Service Animals Allowed', label: 'Service Animals Allowed' },
  { value: 'Near Public Transportation', label: 'Near Public Transportation' },
  { value: 'Infant Seats Available', label: 'Infant Seats Available' },
  { value: 'Not Recommended for Pregnant Travelers', label: 'Not Recommended for Pregnant Travelers' },
  { value: 'Suitable for All Physical Fitness Levels', label: 'Suitable for All Physical Fitness Levels' },
];


export const Insurance = [
  { value: 'Comprehensive Travel Insurance Included', label: 'Comprehensive Travel Insurance Included' },
  { value: 'Basic Public Liability Insurance Included', label: 'Basic Public Liability Insurance Included' },
  { value: 'Third-Party Liability Cover', label: 'Third-Party Liability Cover' },
  { value: 'Medical Assistance & Emergency Evacuation Cover', label: 'Medical Assistance & Emergency Evacuation Cover' },
  { value: 'Equipment Damage Insurance Included', label: 'Equipment Damage Insurance Included' },
  { value: 'Optional Add-on Insurance Available on Site', label: 'Optional Add-on Insurance Available on Site' },
  { value: 'Insurance Not Included (Personal coverage required)', label: 'Insurance Not Included (Personal coverage required)' },
];

function Activities({ onDataChange, initialState, isOpen }) {
  const { t } = useTranslation();
  
  const [initiallistingsData, setInitiallistingsData] = useState(initialState);

  const [collapse1, setCollapse1] = useState(isOpen);
  const [collapse2, setCollapse2] = useState(isOpen);
  const [collapse3, setCollapse3] = useState(isOpen);
  const [collapse4, setCollapse4] = useState(isOpen);
  const [collapse5, setCollapse5] = useState(isOpen);
  const [collapse6, setCollapse6] = useState(isOpen);
  const [collapse7, setCollapse7] = useState(isOpen);
  const [collapse8, setCollapse8] = useState(isOpen);
  const [collapse9, setCollapse9] = useState(isOpen);

  const [collapse10, setCollapse10] = useState(isOpen);
  const [collapse11, setCollapse11] = useState(isOpen);
  const [collapse12, setCollapse12] = useState(isOpen);

// Sync state only if initialState actually changes from external source (e.g. edit mode load)
  useEffect(() => {
    if (initialState && Object.keys(initialState).length > 0) {
      setInitiallistingsData((prev) => ({ ...prev, ...initialState }));
    }
  }, [initialState]);

  const handleSelectChange = (name, value) => {
    setInitiallistingsData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (onDataChange) {
      onDataChange(name, value);
    }
  };
  

  const [duration, setDuration] = useState(0);  // Default to 0 initially


  const handleIncrease = (name) => {
    const newDuration = duration + 1;
    setDuration(newDuration);
    handleSelectChange('duration', `${newDuration} ${name}`);  // Store as "X Hours"
  };
  
  const handleDecrease = (name) => {
    if (duration > 0) {
      const newDuration = duration - 1;
      setDuration(newDuration);
      handleSelectChange('duration', `${newDuration} ${name}`);  // Store as "X Hours"
    }
  };


  return (
    // Two columns on large screens (one field per tall block made the form very long)
    <SoftBox mt={3} sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, columnGap: 2, alignItems: "start" }}>


      <CollapseList
        image={<img src={icon1} style={{ width: "40px" }} />}
        title="Type"
        open={collapse1}
        onClick={() => setCollapse1(!collapse1)}
      >



       


          <FormField
            
            type="text"
            name="type"
            placeholder={t("Eg: bike tours")}
            value={initiallistingsData.type}
            onChange={(e) => handleSelectChange("type", e.target.value)}
          />





      </CollapseList>




      <CollapseList
        image={<img src={icon2} style={{ width: "40px" }} />}
        title="Duration"
        open={collapse2}
        onClick={() => setCollapse2(!collapse2)}
      >



       


          <FormField
            
            type="text"
            name="duration"
            placeholder={t("Eg: bike tours")}
            value={initiallistingsData.duration}
            onChange={(e) => handleSelectChange("duration", e.target.value)}
          />





      </CollapseList>



      <CollapseList
        image={<img src={icon3} style={{ width: "40px" }} />}
        title="Includes"
        open={collapse3}
        onClick={() => setCollapse3(!collapse3)}
      >
        <MultSelect
          name="includes"
          options={Includes}
          value={initiallistingsData.includes}
          onChange={(options) => handleSelectChange("includes", options)}
        />
      </CollapseList>




      <CollapseList
        image={<img src={icon4} style={{ width: "40px" }} />}
        title="Not Included"
        open={collapse4}
        onClick={() => setCollapse4(!collapse4)}
      >
        <MultSelect
          name="not_included"
          options={Notincluded}
          value={initiallistingsData.not_included}
          onChange={(options) => handleSelectChange("not_included", options)}
        />
      </CollapseList>





      <CollapseList
        image={<img src={icon5} style={{ width: "40px" }} />}
        title="accessibility"
        open={collapse5}
        onClick={() => setCollapse5(!collapse5)}
      >
        <MultSelect
          name="accessibility"
          options={Accessibility}
          value={initiallistingsData.accessibility}
          onChange={(options) => handleSelectChange("accessibility", options)}
        />
      </CollapseList>




      <CollapseList
        image={<img src={icon6} style={{ width: "40px" }} />}
        title="Age Requirement"
        open={collapse6}
        onClick={() => setCollapse6(!collapse6)}
      >


          <FormField
            
            type="text"
            name="age_requirement"
            placeholder={t("Eg: 5 year")}
            value={initiallistingsData.age_requirement}
            onChange={(e) => handleSelectChange("age_requirement", e.target.value)}
          />


      </CollapseList>



      <CollapseList
        image={<img src={icon7} style={{ width: "40px" }} />}
        title="Language"
        open={collapse7}
        onClick={() => setCollapse7(!collapse7)}
      >
        <MultSelect
          name="language"
          options={Language}
          value={initiallistingsData.language}
          onChange={(options) => handleSelectChange("language", options)}
        />
      </CollapseList>



      <CollapseList
        image={<img src={icon8} style={{ width: "40px" }} />}
        title="Cancellation"
        open={collapse8}
        onClick={() => setCollapse8(!collapse8)}
      >
        <MultSelect
          name="cancellation"
          options={Cancellation}
          value={initiallistingsData.cancellation}
          onChange={(options) => handleSelectChange("cancellation", options)}
        />
      </CollapseList>



      <CollapseList
        image={<img src={icon9} style={{ width: "40px" }} />}
        title="Equipment"
        open={collapse9}
        onClick={() => setCollapse9(!collapse9)}
      >



            <MultSelect
              name="equipment"
              options={Equipment}
              value={initiallistingsData.equipment}
              onChange={(options) => handleSelectChange("equipment", options)}
            />




      </CollapseList>
      


      <CollapseList
        image={<img src={icon10} style={{ width: "40px" }} />}
        title="Monitor"
        open={collapse10}
        onClick={() => setCollapse10(!collapse10)}
      >



          <FormField
            
            type="text"
            name="monitor"
            placeholder={t("Eg: 30 min")}
            value={initiallistingsData.monitor}
            onChange={(e) => handleSelectChange("monitor", e.target.value)}
          />




      </CollapseList>
      
      <CollapseList
        image={<img src={icon11} style={{ width: "40px" }} />}
        title="Insurance"
        open={collapse11}
        onClick={() => setCollapse11(!collapse11)}
      >
        

                <OneSelect
                  name="insurance"
                  options={Insurance}
                  value={initiallistingsData.insurance}
                  onChange={(option) => handleSelectChange("insurance", option.value)}
                />


      </CollapseList>
      
      
      <CollapseList
        image={<img src={icon12} style={{ width: "40px" }} />}
        title="More Details"
        open={collapse12}
        onClick={() => setCollapse12(!collapse12)}
      >
        <MultSelect
          name="more_details"
          options={MoreDetails}
          value={initiallistingsData.more_details}
          onChange={(options) => handleSelectChange("more_details", options)}
        />
      </CollapseList>
    </SoftBox>
  );
}

Activities.propTypes = {
  onDataChange: PropTypes.func.isRequired,
  initialState: PropTypes.object,
  isOpen: PropTypes.bool,
};

Activities.defaultProps = {
  
  isOpen: false,
};

export default Activities;
