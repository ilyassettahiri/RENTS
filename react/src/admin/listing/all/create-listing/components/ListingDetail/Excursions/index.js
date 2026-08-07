import { useState, useEffect } from "react";

// @mui material components
import Grid from "@mui/material/Grid";
import CollapseList from "admin/components/CollapseList";
import PropTypes from "prop-types";

// Soft UI Dashboard PRO React components
import SoftBox from "components/SoftBox";
import { useTranslation } from 'react-i18next';
import SoftTypography from "components/SoftTypography";
import OneSelect from "admin/components/OneSelect";
import { Incrementer } from 'admin/components/Quantity/Incrementer';
import FormField from "admin/components/FormFieldCollap";

import MultSelect from "admin/components/MultSelect";
 


const imagePath = process.env.REACT_APP_IMAGE_BASE_URL || '';

// Define the dynamic paths for each image
const icon1 = `${imagePath}/categoryicons/excursions/excursion_type.svg`;
const icon2 = `${imagePath}/categoryicons/excursions/duration.svg`;
const icon3 = `${imagePath}/categoryicons/excursions/meeting_point.svg`;
const icon4 = `${imagePath}/categoryicons/excursions/includes.svg`;
const icon5 = `${imagePath}/categoryicons/excursions/not_included.svg`;
const icon6 = `${imagePath}/categoryicons/excursions/group_size.svg`;
const icon7 = `${imagePath}/categoryicons/excursions/language.svg`;
const icon8 = `${imagePath}/categoryicons/excursions/accessibility.svg`;

const icon9 = `${imagePath}/categoryicons/excursions/more_details.svg`;
const icon10 = `${imagePath}/categoryicons/excursions/group_size.svg`;
const icon11 = `${imagePath}/categoryicons/excursions/language.svg`;
const icon12 = `${imagePath}/categoryicons/excursions/accessibility.svg`;

const icon13 = `${imagePath}/categoryicons/excursions/more_details.svg`;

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
  icon13,
  
};





export const ExcursionsAccessibility = [
  { value: 'Wheelchair Accessible', label: 'Wheelchair Accessible' },
  { value: 'Not Wheelchair Accessible', label: 'Not Wheelchair Accessible' },
  { value: 'Stroller Accessible', label: 'Stroller Accessible' },
  { value: 'Not Recommended for Pregnant Travelers', label: 'Not Recommended for Pregnant Travelers' },
  { value: 'Not Recommended for Travelers with Medical Conditions', label: 'Not Recommended for Travelers with Medical Conditions' },
];

export const MoreDetails = [
  { value: 'Free Cancellation Available', label: 'Free Cancellation Available' },
  { value: 'Instant Confirmation', label: 'Instant Confirmation' },
  { value: 'Private Tour Available', label: 'Private Tour Available' },
  { value: 'Small Group Experience', label: 'Small Group Experience' },
  { value: 'Hotel Pickup & Drop-off', label: 'Hotel Pickup & Drop-off' },
  { value: 'Flexible Schedule', label: 'Flexible Schedule' },
  { value: 'Local Guide Included', label: 'Local Guide Included' },
];

export const ExcursionsLanguages = [
  { value: 'English', label: 'English' },
  { value: 'French', label: 'French' },
  { value: 'Arabic', label: 'Arabic' },
  { value: 'Spanish', label: 'Spanish' },
  { value: 'German', label: 'German' },
  { value: 'Italian', label: 'Italian' },
];

export const ExcursionsNotIncluded = [
  { value: 'Drinks', label: 'Drinks' },
  { value: 'Tips/Gratuities', label: 'Tips/Gratuities' },
  { value: 'Personal Expenses', label: 'Personal Expenses' },
  { value: 'Travel Insurance', label: 'Travel Insurance' },
  { value: 'Entrance Fees', label: 'Entrance Fees' },
];

export const ExcursionsIncludes = [
  { value: 'Transportation', label: 'Transportation' },
  { value: 'Meals Included', label: 'Meals Included' },
  { value: 'Professional Guide', label: 'Professional Guide' },
  { value: 'Attraction Tickets', label: 'Attraction Tickets' },
  { value: 'Equipment Provided', label: 'Equipment Provided' },
  { value: 'Snacks', label: 'Snacks' },
  { value: 'Bottled Water', label: 'Bottled Water' },
];

const Insurance = [
  { value: 'Liability Coverage', label: 'Liability Coverage' },
  { value: 'Collision Coverage', label: 'Collision Coverage' },
  { value: 'Comprehensive Coverage', label: 'Comprehensive Coverage' },
  { value: 'Uninsured/Underinsured Motorist Coverage', label: 'Uninsured/Underinsured Motorist Coverage' },
  { value: 'Medical Payments/PIP', label: 'Medical Payments/PIP' },
  { value: 'Accessory Coverage', label: 'Accessory Coverage' },
  { value: 'Roadside Assistance/Towing', label: 'Roadside Assistance/Towing' },
  { value: 'Rental Reimbursement', label: 'Rental Reimbursement' }
];

export const Equipment = [
  { value: 'Helmet', label: 'Helmet' },
  { value: 'Life Jacket', label: 'Life Jacket' },
  { value: 'Wetsuit', label: 'Wetsuit' },
  { value: 'Surfboard', label: 'Surfboard' },
  { value: 'Snorkeling Gear', label: 'Snorkeling Gear' },
  { value: 'Safety Harness', label: 'Safety Harness' },
  { value: 'Trekking Poles', label: 'Trekking Poles' },
  { value: 'Flashlight/Headlamp', label: 'Flashlight/Headlamp' },
  { value: 'First Aid Kit', label: 'First Aid Kit' },
  { value: 'Waterproof Bag', label: 'Waterproof Bag' },

];

export const Cancellation = [
  { value: 'Free cancellation up to 24 hours before', label: 'Free cancellation up to 24 hours before' },
  { value: 'Free cancellation up to 48 hours before', label: 'Free cancellation up to 48 hours before' },
  { value: 'Free cancellation up to 7 days before', label: 'Free cancellation up to 7 days before' },
  { value: 'Non-refundable / No cancellation', label: 'Non-refundable / No cancellation' },
  { value: 'Partial refund (50%) up to 24 hours before', label: 'Partial refund (50%) up to 24 hours before' },
  { value: 'Flexible (Free cancellation due to bad weather)', label: 'Flexible (Free cancellation due to bad weather)' },
];

function Excursions({ onDataChange, initialState, isOpen }) {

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
  const [collapse13, setCollapse13] = useState(isOpen);
  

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
    <SoftBox mt={3}>


      <CollapseList
        image={<img src={icon1} style={{ width: '40px' }} />}
        title="Type"
        open={collapse1}
        onClick={() => setCollapse1(!collapse1)}
      >
        


          <FormField
            
            type="text"
            name="type"
            placeholder="Eg: Desert Safari, City Tour"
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
            placeholder="Eg: 4 hours, 1 day"
            value={initiallistingsData.duration}
            onChange={(e) => handleSelectChange("duration", e.target.value)}
          />





      </CollapseList>



      <CollapseList
        image={<img src={icon3} style={{ width: '40px' }} />}
        title="Pick up"
        open={collapse3}
        onClick={() => setCollapse3(!collapse3)}
      >
        



            <FormField
              type="text"
              name="pickup"
              placeholder="Eg: Marrakech City Center"
              value={initiallistingsData.pickup}
              onChange={(e) => handleSelectChange("pickup", e.target.value)}
            />



      </CollapseList>



      <CollapseList
        image={<img src={icon4} style={{ width: '40px' }} />}
        title="Equipment"
        open={collapse4}
        onClick={() => setCollapse4(!collapse4)}
      >
        



          <MultSelect
            name="equipment"
            options={Equipment} // e.g. Transport, Meals, Guide, Tickets
            value={initiallistingsData.equipment}
            onChange={(options) => handleSelectChange("equipment", options)}
          />




      </CollapseList>


      <CollapseList
        image={<img src={icon5} style={{ width: "40px" }} />}
        title="Insurance"
        open={collapse5}
        onClick={() => setCollapse5(!collapse5)}
      >
        <OneSelect
          name="insurance"
          options={Insurance}
          value={initiallistingsData.insurance}
          onChange={(option) => handleSelectChange("insurance", option.value)}
        />
      </CollapseList>





      <CollapseList
        image={<img src={icon6} style={{ width: '40px' }} />}
        title="Age Requirement"
        open={collapse6}
        onClick={() => setCollapse6(!collapse6)}
      >
        



            <FormField
              type="text"
              name="age_requirement"
              placeholder="Eg: Marrakech City Center"
              value={initiallistingsData.age_requirement}
              onChange={(e) => handleSelectChange("age_requirement", e.target.value)}
            />



      </CollapseList>



      <CollapseList
        image={<img src={icon7} style={{ width: '40px' }} />}
        title="Accessibility"

        open={collapse7}
        onClick={() => setCollapse7(!collapse7)}
      >
        




          <OneSelect
            name="accessibility"
            options={ExcursionsAccessibility} // e.g. Wheelchair Accessible: Yes/No
            value={initiallistingsData.accessibility}
            onChange={(option) => handleSelectChange("accessibility", option.value)}
          />





      </CollapseList>
      


      <CollapseList
        image={<img src={icon8} style={{ width: '40px' }} />}
        title="Language"
        open={collapse8}
        onClick={() => setCollapse8(!collapse8)}
      >
        


          <MultSelect
            name="language"
            options={ExcursionsLanguages} // e.g. English, French, Arabic, Spanish
            value={initiallistingsData.language}
            onChange={(options) => handleSelectChange("language", options)}
          />





      </CollapseList>





      <CollapseList
        image={<img src={icon9} style={{ width: '40px' }} />}
        title="Cancellation"
        open={collapse9}
        onClick={() => setCollapse9(!collapse9)}
      >
        



          <MultSelect
            name="cancellation"
            options={Cancellation} // e.g. Transport, Meals, Guide, Tickets
            value={initiallistingsData.cancellation}
            onChange={(options) => handleSelectChange("cancellation", options)}
          />




      </CollapseList>



      <CollapseList
        image={<img src={icon10} style={{ width: '40px' }} />}
        title="Max Persons"
        open={collapse10}
        onClick={() => setCollapse10(!collapse10)}
      >
        



          <FormField
            type="text"
            name="max_persons"
            placeholder="Eg: Max 15 people"
            value={initiallistingsData.max_persons}
            onChange={(e) => handleSelectChange("max_persons", e.target.value)}
          />


      </CollapseList>



      <CollapseList
        image={<img src={icon11} style={{ width: '40px' }} />}
        title="Includes"
        open={collapse11}
        onClick={() => setCollapse11(!collapse11)}
      >
        



          <MultSelect
            name="includes"
            options={ExcursionsIncludes} // e.g. Transport, Meals, Guide, Tickets
            value={initiallistingsData.includes}
            onChange={(options) => handleSelectChange("includes", options)}
          />




      </CollapseList>


      <CollapseList
        image={<img src={icon12} style={{ width: '40px' }} />}
        title="Not Included"
        open={collapse12}
        onClick={() => setCollapse12(!collapse12)}
      >
        



          <MultSelect
            name="not_included"
            options={ExcursionsNotIncluded} // e.g. Drinks, Tips, Personal Expenses
            value={initiallistingsData.not_included}
            onChange={(options) => handleSelectChange("not_included", options)}
          />



      </CollapseList>

      <CollapseList
        image={<img src={icon13} style={{ width: "40px" }} />}
        title="More Details"
        open={collapse13}
        onClick={() => setCollapse13(!collapse13)}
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

Excursions.propTypes = {
  onDataChange: PropTypes.func.isRequired,
  initialState: PropTypes.object,
  isOpen: PropTypes.bool,
};

Excursions.defaultProps = {
  
  isOpen: false,
};



export default Excursions;
