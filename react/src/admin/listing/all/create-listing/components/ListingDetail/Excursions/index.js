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
const icon1 = `${imagePath}/categoryicons/excursions/assembly_required.svg`;
const icon2 = `${imagePath}/categoryicons/excursions/battery_life.svg`;
const icon3 = `${imagePath}/categoryicons/excursions/condition.svg`;
const icon4 = `${imagePath}/categoryicons/excursions/dimensions.svg`;
const icon5 = `${imagePath}/categoryicons/excursions/height.svg`;
const icon6 = `${imagePath}/categoryicons/excursions/instructions.svg`;
const icon7 = `${imagePath}/categoryicons/excursions/load_capacity.svg`;
const icon8 = `${imagePath}/categoryicons/excursions/material.svg`;
const icon9 = `${imagePath}/categoryicons/excursions/number_of_steps.svg`;
const icon10 = `${imagePath}/categoryicons/excursions/power_source.svg`;
const icon11 = `${imagePath}/categoryicons/excursions/style.svg`;
const icon12 = `${imagePath}/categoryicons/excursions/weight.svg`;
const icon13 = `${imagePath}/categoryicons/excursions/wheel_size.svg`;
const icon14 = `${imagePath}/categoryicons/excursions/tool_type.svg`;
const icon30 = `${imagePath}/categoryicons/cars/more_details.svg`;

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
  icon14,
  icon30
};






const LaddersandScaffoldingToolType = [
  { value: 'Step Ladders', label: 'Step Ladders' },
  { value: 'Extension Ladders', label: 'Extension Ladders' },
  { value: 'Platform Ladders', label: 'Platform Ladders' },
  { value: 'Telescopic Ladders', label: 'Telescopic Ladders' },
  { value: 'Folding Ladders', label: 'Folding Ladders' },
  { value: 'Multi-Position Ladders', label: 'Multi-Position Ladders' },
  { value: 'Attic Ladders', label: 'Attic Ladders' },
  { value: 'A-Frame Ladders', label: 'A-Frame Ladders' },
  { value: 'Single Section Ladders', label: 'Single Section Ladders' },
  { value: 'Combination Ladders', label: 'Combination Ladders' },
  { value: 'Mobile Scaffolding', label: 'Mobile Scaffolding' },
  { value: 'Modular Scaffolding', label: 'Modular Scaffolding' },
  { value: 'Tube and Coupler Scaffolding', label: 'Tube and Coupler Scaffolding' },
  { value: 'Systems Scaffolding', label: 'Systems Scaffolding' },
  { value: 'Suspended Scaffolding', label: 'Suspended Scaffolding' },
  { value: 'Cantilever Scaffolding', label: 'Cantilever Scaffolding' },
  { value: 'Trestle Scaffolding', label: 'Trestle Scaffolding' },
  { value: 'Frame Scaffolding', label: 'Frame Scaffolding' },
  { value: 'Access Towers', label: 'Access Towers' },
  { value: 'Staircase Towers', label: 'Staircase Towers' }
];

const LaddersandScaffoldingCondition = [
  { value: 'New', label: 'New' },
  { value: 'Like New', label: 'Like New' },
  { value: 'Used', label: 'Used' },
  { value: 'Good', label: 'Good' },
  { value: 'Excellent', label: 'Excellent' }
];

const LaddersandScaffoldingPowersource = [
  { value: 'Electric', label: 'Electric' },
  { value: 'Diesel', label: 'Diesel' },
  { value: 'Petrol', label: 'Petrol' },
  { value: 'Battery-powered', label: 'Battery-powered' },
  { value: 'Hydraulic', label: 'Hydraulic' },
  { value: 'Pneumatic', label: 'Pneumatic' }
];

const LaddersandScaffoldingMaterial = [
  { value: 'Aluminum', label: 'Aluminum' },
  { value: 'Fiberglass', label: 'Fiberglass' },
  { value: 'Steel', label: 'Steel' },
  { value: 'Wood', label: 'Wood' },
  { value: 'Stainless Steel', label: 'Stainless Steel' },
  { value: 'Carbon Fiber', label: 'Carbon Fiber' },
  { value: 'Composite Materials', label: 'Composite Materials' }
];

const LaddersandScaffoldingHeight = [
  { value: '1.2 meters', label: '1.2 meters' },
  { value: '1.8 meters', label: '1.8 meters' },
  { value: '2.4 meters', label: '2.4 meters' },
  { value: '3 meters', label: '3 meters' },
  { value: '3.7 meters', label: '3.7 meters' },
  { value: '4.9 meters', label: '4.9 meters' },
  { value: '6.1 meters', label: '6.1 meters' },
  { value: '9.1 meters', label: '9.1 meters' },
  { value: '12.2 meters', label: '12.2 meters' },
  { value: '15.2 meters', label: '15.2 meters' }
];

const LaddersandScaffoldingWeight = [
  { value: 'Up to 5 kg', label: 'Up to 5 kg' },
  { value: '5 kg to 20 kg', label: '5 kg to 20 kg' },
  { value: 'Over 20 kg', label: 'Over 20 kg' }
];

const LaddersandScaffoldingNumberofsteps = [
  { value: '2 steps', label: '2 steps' },
  { value: '3 steps', label: '3 steps' },
  { value: '4 steps', label: '4 steps' },
  { value: '5 steps', label: '5 steps' },
  { value: '6 steps', label: '6 steps' },
  { value: '7 steps', label: '7 steps' },
  { value: '8 steps', label: '8 steps' },
  { value: '10 steps', label: '10 steps' },
  { value: '12 steps', label: '12 steps' },
  { value: '14 steps', label: '14 steps' }
];

const LaddersandScaffoldingLoadCapacity = [
  { value: '80 kg', label: '80 kg' },
  { value: '150 kg', label: '150 kg' },
  { value: '300 kg', label: '300 kg' }
];

const LaddersandScaffoldingBatteryLife = [
  { value: '1 hour or less', label: '1 hour or less' },
  { value: '1-3 hours', label: '1-3 hours' },
  { value: '3-6 hours', label: '3-6 hours' },
  { value: '6-10 hours', label: '6-10 hours' },
  { value: '10 hours or more', label: '10 hours or more' }
];

const LaddersandScaffoldingStyle = [
  { value: 'A-frame', label: 'A-frame' },
  { value: 'Extension', label: 'Extension' },
  { value: 'Step', label: 'Step' },
  { value: 'Telescopic', label: 'Telescopic' },
  { value: 'Platform', label: 'Platform' },
  { value: 'Multi-position', label: 'Multi-position' },
  { value: 'Attic', label: 'Attic' },
  { value: 'Single section', label: 'Single section' },
  { value: 'Folding', label: 'Folding' },
  { value: 'Combination', label: 'Combination' },
  { value: 'Modular', label: 'Modular' },
  { value: 'Tube and coupler', label: 'Tube and coupler' },
  { value: 'Systems (such as Ringlock or Cuplock)', label: 'Systems (such as Ringlock or Cuplock)' },
  { value: 'Frame', label: 'Frame' },
  { value: 'Mobile', label: 'Mobile' },
  { value: 'Suspended', label: 'Suspended' },
  { value: 'Cantilever', label: 'Cantilever' },
  { value: 'Trestle', label: 'Trestle' },
  { value: 'Access towers', label: 'Access towers' },
  { value: 'Staircase towers', label: 'Staircase towers' }
];

const LaddersandScaffoldingWheelSize = [
  { value: '3 inches', label: '3 inches' },
  { value: '6 inches', label: '6 inches' },
  { value: '8 inches', label: '8 inches' },
  { value: '10 inches', label: '10 inches' },
  { value: '12 inches', label: '12 inches' }
];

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
  const [collapse30, setCollapse30] = useState(isOpen);


  useEffect(() => {
    setInitiallistingsData(initialState);
  }, [initialState]);

  const handleSelectChange = (name, value) => {
    const updatedData = { ...initiallistingsData, [name]: value };
    setInitiallistingsData(updatedData);
    onDataChange(name, value);
  };

  return (
    <SoftBox mt={3}>
      <CollapseList
        image={<img src={icon14} style={{ width: '40px' }} />}
        title="Excursion Type"
        open={collapse1}
        onClick={() => setCollapse1(!collapse1)}
      >
        


          <FormField
            
            type="text"
            name="excursionType"
            placeholder="Eg: Desert Safari, City Tour"
            value={initiallistingsData.excursionType}
            onChange={(e) => handleSelectChange("excursionType", e.target.value)}
          />





      </CollapseList>
      <CollapseList
        image={<img src={icon3} style={{ width: '40px' }} />}
        title="Duration"
        open={collapse2}
        onClick={() => setCollapse2(!collapse2)}
      >
        


          <FormField
            
            type="text"
            name="condition"
            placeholder="Eg: 4 hours, 1 day"
            value={initiallistingsData.condition}
            onChange={(e) => handleSelectChange("condition", e.target.value)}
          />





      </CollapseList>
      <CollapseList
        image={<img src={icon10} style={{ width: '40px' }} />}
        title="Meeting Point"
        open={collapse3}
        onClick={() => setCollapse3(!collapse3)}
      >
        



            <FormField
              type="text"
              name="meetingPoint"
              placeholder="Eg: Marrakech City Center"
              value={initiallistingsData.meetingPoint}
              onChange={(e) => handleSelectChange("meetingPoint", e.target.value)}
            />



      </CollapseList>
      <CollapseList
        image={<img src={icon8} style={{ width: '40px' }} />}
        title="Includes"
        open={collapse4}
        onClick={() => setCollapse4(!collapse4)}
      >
        



          <MultSelect
            name="includes"
            options={ExcursionsIncludes} // e.g. Transport, Meals, Guide, Tickets
            value={initiallistingsData.includes}
            onChange={(options) => handleSelectChange("includes", options)}
          />




      </CollapseList>
      <CollapseList
        image={<img src={icon5} style={{ width: '40px' }} />}
        title="Not Included"
        open={collapse5}
        onClick={() => setCollapse5(!collapse5)}
      >
        



          <MultSelect
            name="notIncluded"
            options={ExcursionsNotIncluded} // e.g. Drinks, Tips, Personal Expenses
            value={initiallistingsData.notIncluded}
            onChange={(options) => handleSelectChange("notIncluded", options)}
          />



      </CollapseList>
      <CollapseList
        image={<img src={icon12} style={{ width: '40px' }} />}
        title="Group Size"
        open={collapse6}
        onClick={() => setCollapse6(!collapse6)}
      >
        



          <FormField
            type="text"
            name="groupSize"
            placeholder="Eg: Max 15 people"
            value={initiallistingsData.groupSize}
            onChange={(e) => handleSelectChange("groupSize", e.target.value)}
          />


      </CollapseList>
      <CollapseList
        image={<img src={icon9} style={{ width: '40px' }} />}
        title="Languages"
        open={collapse7}
        onClick={() => setCollapse7(!collapse7)}
      >
        


          <MultSelect
            name="languages"
            options={ExcursionsLanguages} // e.g. English, French, Arabic, Spanish
            value={initiallistingsData.languages}
            onChange={(options) => handleSelectChange("languages", options)}
          />





      </CollapseList>
      <CollapseList
        image={<img src={icon7} style={{ width: '40px' }} />}
        title="Accessibility"

        open={collapse8}
        onClick={() => setCollapse8(!collapse8)}
      >
        




          <OneSelect
            name="accessibility"
            options={ExcursionsAccessibility} // e.g. Wheelchair Accessible: Yes/No
            value={initiallistingsData.accessibility}
            onChange={(option) => handleSelectChange("accessibility", option.value)}
          />





      </CollapseList>
      
      <CollapseList
        image={<img src={icon30} style={{ width: "40px" }} />}
        title="More Details"
        open={collapse30}
        onClick={() => setCollapse30(!collapse30)}
      >
        <MultSelect
          name="moreDetails"
          options={MoreDetails}
          value={initiallistingsData.moreDetails}
          onChange={(options) => handleSelectChange("moreDetails", options)}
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
