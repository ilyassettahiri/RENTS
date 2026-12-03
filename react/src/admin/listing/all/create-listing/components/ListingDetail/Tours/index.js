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
const icon10 = `${imagePath}/categoryicons/cars/more_details.svg`;

const icon11 = `${imagePath}/categoryicons/cars/more_details.svg`;
const icon12 = `${imagePath}/categoryicons/cars/more_details.svg`;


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
  { value: 'Meals Included', label: 'Meals Included' },
  { value: 'Pickup Provided', label: 'Pickup Provided' },
  { value: 'Entrance Fees Included', label: 'Entrance Fees Included' },
  { value: 'Multilingual Guide', label: 'Multilingual Guide' },
  { value: 'Equipment Provided', label: 'Equipment Provided' },
  { value: 'Custom Itinerary', label: 'Custom Itinerary' },
  { value: 'Transportation Included', label: 'Transportation Included' },
  { value: 'Hotel Pickup', label: 'Hotel Pickup' },
];




const Equipment = [
  
  { value: 'Hiking Boots', label: 'Hiking Boots' },
  { value: 'Binoculars', label: 'Binoculars' },
  { value: 'Guidebook', label: 'Guidebook' },
  { value: 'Flashlight', label: 'Flashlight' },
  { value: 'Rain Jacket', label: 'Rain Jacket' },
  { value: 'Trekking Poles', label: 'Trekking Poles' },
  { value: 'First Aid Kit', label: 'First Aid Kit' },
  { value: 'Portable Charger', label: 'Portable Charger' },
  { value: 'GPS Device', label: 'GPS Device' },
  { value: 'Insect Repellent', label: 'Insect Repellent' },
  { value: 'Sleeping Bag', label: 'Sleeping Bag' },
  
];

const toursLanguage = [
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



function Tours({ onDataChange, initialState, isOpen }) {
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
  

  return (
    // Two columns on large screens (one field per tall block made the form very long)
    <SoftBox mt={3} sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, columnGap: 2, alignItems: "start" }}>


      <CollapseList
        image={<img src={icon1} style={{ width: '40px' }} />}
        title="Type"
        open={collapse1}
        onClick={() => setCollapse1(!collapse1)}
      >
        



          <FormField
            
            type="text"
            name="type"
            placeholder={t("Eg: Desert Tours")}
            value={initiallistingsData.type}
            onChange={(e) => handleSelectChange("type", e.target.value)}
          />




      </CollapseList>


      <CollapseList
        image={<img src={icon2} style={{ width: '40px' }} />}
        title="Duration"
        open={collapse2}
        onClick={() => setCollapse2(!collapse2)}
      >
        




          <FormField
            
            type="text"
            name="duration"
            placeholder={t("Eg: 3 days 2 nights")}
            value={initiallistingsData.duration}
            onChange={(e) => handleSelectChange("duration", e.target.value)}
          />




      </CollapseList>



      <CollapseList
        image={<img src={icon3} style={{ width: '40px' }} />}
        title="Pickup"
        open={collapse3}
        onClick={() => setCollapse3(!collapse3)}
      >
        




          <FormField
            
            type="text"
            name="pickup"
            placeholder={t("Eg: 3 days 2 nights")}
            value={initiallistingsData.pickup}
            onChange={(e) => handleSelectChange("pickup", e.target.value)}
          />




      </CollapseList>



      <CollapseList
        image={<img src={icon4} style={{ width: '40px' }} />}
        title="Max Persons"
        open={collapse4}
        onClick={() => setCollapse4(!collapse4)}
      >
        




          <FormField
            
            type="text"
            name="max_persons"
            placeholder={t("Eg: 3 days 2 nights")}
            value={initiallistingsData.max_persons}
            onChange={(e) => handleSelectChange("max_persons", e.target.value)}
          />




      </CollapseList>


      <CollapseList
        image={<img src={icon5} style={{ width: '40px' }} />}
        title="Includes"
        open={collapse5}
        onClick={() => setCollapse5(!collapse5)}
      >
        

          <FormField
            
            type="text"
            name="includes"
            placeholder={t("Eg: Pickup and drop-off")}
            value={initiallistingsData.includes}
            onChange={(e) => handleSelectChange("includes", e.target.value)}
          />


      </CollapseList>


      <CollapseList
        image={<img src={icon6} style={{ width: '40px' }} />}
        title="Not Included"
        open={collapse6}
        onClick={() => setCollapse6(!collapse6)}
      >
        

          <FormField
            
            type="text"
            name="not_included"
            placeholder={t("Eg: Pickup and drop-off")}
            value={initiallistingsData.not_included}
            onChange={(e) => handleSelectChange("not_included", e.target.value)}
          />


      </CollapseList>

      <CollapseList
        image={<img src={icon7} style={{ width: '40px' }} />}
        title="What to bring"
        open={collapse7}
        onClick={() => setCollapse7(!collapse7)}
      >
        <MultSelect
          name="bring"
          options={Equipment}
          value={initiallistingsData.bring}
          onChange={(options) => handleSelectChange("bring", options)}
        />
      </CollapseList>
      

      <CollapseList
        image={<img src={icon8} style={{ width: '40px' }} />}
        title="Accessibility"
        open={collapse8}
        onClick={() => setCollapse8(!collapse8)}
      >
        <MultSelect
          name="accessibility"
          options={Accessibility}
          value={initiallistingsData.accessibility}
          onChange={(options) => handleSelectChange("accessibility", options)}
        />
      </CollapseList>


      <CollapseList
        image={<img src={icon9} style={{ width: '40px' }} />}
        title="Language"
        open={collapse9}
        onClick={() => setCollapse9(!collapse9)}
      >
        <MultSelect
          name="language"
          options={toursLanguage}
          value={initiallistingsData.language}
          onChange={(options) => handleSelectChange("language", options)}
        />
      </CollapseList>

      <CollapseList
        image={<img src={icon10} style={{ width: '40px' }} />}
        title="Cancellation"
        open={collapse10}
        onClick={() => setCollapse10(!collapse10)}
      >
        



          

                          <OneSelect
                            name="cancellation"
                            options={Cancellation}
                            value={initiallistingsData.cancellation}
                            onChange={(option) => handleSelectChange("cancellation", option.value)}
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

Tours.propTypes = {
  onDataChange: PropTypes.func.isRequired,
  initialState: PropTypes.object,
  isOpen: PropTypes.bool,
};

Tours.defaultProps = {
  
  isOpen: false,
};

export default Tours;
