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
const icon1 = `${imagePath}/categoryicons/tours/battery.svg`;
const icon2 = `${imagePath}/categoryicons/tours/brand.svg`;
const icon3 = `${imagePath}/categoryicons/tours/camera.svg`;
const icon4 = `${imagePath}/categoryicons/tours/lcd.svg`;
const icon5 = `${imagePath}/categoryicons/tours/max_shutter_speed.svg`;
const icon6 = `${imagePath}/categoryicons/tours/maximum_webcam_image_resolution.svg`;
const icon7 = `${imagePath}/categoryicons/tours/other_equipment.svg`;
const icon8 = `${imagePath}/categoryicons/tours/photography.svg`;
const icon9 = `${imagePath}/categoryicons/tours/sensor.svg`;
const icon10 = `${imagePath}/categoryicons/tours/size.svg`;
const icon11 = `${imagePath}/categoryicons/tours/wide_angle.svg`;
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
  icon30
};



const MoreDetails = [
  { value: 'High Resolution', label: 'High Resolution' },
  { value: 'Low Light Performance', label: 'Low Light Performance' },
  { value: 'Image Stabilization', label: 'Image Stabilization' },
  { value: 'Weather Sealed', label: 'Weather Sealed' },
  { value: 'Wi-Fi Enabled', label: 'Wi-Fi Enabled' },
  { value: 'Bluetooth Enabled', label: 'Bluetooth Enabled' },
  { value: 'Interchangeable Lenses', label: 'Interchangeable Lenses' },
  { value: 'Fast Autofocus', label: 'Fast Autofocus' },
  { value: 'Continuous Shooting Mode', label: 'Continuous Shooting Mode' },
  { value: '4K Video Capability', label: '4K Video Capability' },
  { value: 'Touchscreen Functionality', label: 'Touchscreen Functionality' },
  { value: 'Built-in Flash', label: 'Built-in Flash' },
  { value: 'RAW Image Support', label: 'RAW Image Support' },
  { value: 'Face Detection', label: 'Face Detection' },
  { value: 'Panorama Mode', label: 'Panorama Mode' },
  { value: 'Remote Control Capability', label: 'Remote Control Capability' }
];




const toursEquipment = [
  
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
const toursSafetyEquipment = [
  { value: 'First Aid Kit', label: 'First Aid Kit' },
  { value: 'Life Jacket', label: 'Life Jacket' },
  { value: 'Safety Helmet', label: 'Safety Helmet' },
  { value: 'Emergency Whistle', label: 'Emergency Whistle' },
  { value: 'Flashlight', label: 'Flashlight' },
  { value: 'Reflective Vest', label: 'Reflective Vest' },
  { value: 'Emergency Blanket', label: 'Emergency Blanket' },
  { value: 'GPS Tracker', label: 'GPS Tracker' },
  { value: 'Portable Radio', label: 'Portable Radio' },
  { value: 'Personal Locator Beacon', label: 'Personal Locator Beacon' },
  { value: 'Safety Harness', label: 'Safety Harness' },
  { value: 'Fire Extinguisher', label: 'Fire Extinguisher' },
  { value: 'Protective Gloves', label: 'Protective Gloves' },
  { value: 'Safety Goggles', label: 'Safety Goggles' },
];

const toursCancellation = [
  { value: 'Full Refund Available', label: 'Full Refund Available' },
  { value: 'Partial Refund Available', label: 'Partial Refund Available' },
  { value: 'No Refund', label: 'No Refund' }
  
];



function Tours({ onDataChange, initialState, isOpen }) {

  const [initiallistingsData, setInitiallistingsData] = useState(initialState);
  
  const [collapse1, setCollapse1] = useState(isOpen);
  const [collapse2, setCollapse2] = useState(isOpen);
  const [collapse3, setCollapse3] = useState(isOpen);
  const [collapse4, setCollapse4] = useState(isOpen);
  const [collapse5, setCollapse5] = useState(isOpen);
  const [collapse6, setCollapse6] = useState(isOpen);
  const [collapse7, setCollapse7] = useState(isOpen);
  const [collapse8, setCollapse8] = useState(isOpen);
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
        image={<img src={icon2} style={{ width: '40px' }} />}
        title="Type"
        open={collapse1}
        onClick={() => setCollapse1(!collapse1)}
      >
        



          <FormField
            
            type="text"
            name="type"
            placeholder="Eg: Desert Tours"
            value={initiallistingsData.type}
            onChange={(e) => handleSelectChange("type", e.target.value)}
          />




      </CollapseList>
      <CollapseList
        image={<img src={icon10} style={{ width: '40px' }} />}
        title="Duration"
        open={collapse2}
        onClick={() => setCollapse2(!collapse2)}
      >
        




          <FormField
            
            type="text"
            name="duration"
            placeholder="Eg: 3 days 2 nights"
            value={initiallistingsData.duration}
            onChange={(e) => handleSelectChange("duration", e.target.value)}
          />




      </CollapseList>
      <CollapseList
        image={<img src={icon3} style={{ width: '40px' }} />}
        title="Equipment"
        open={collapse3}
        onClick={() => setCollapse3(!collapse3)}
      >
        <MultSelect
          name="equipment"
          options={toursEquipment}
          value={initiallistingsData.equipment}
          onChange={(options) => handleSelectChange("equipment", options)}
        />
      </CollapseList>
      <CollapseList
        image={<img src={icon9} style={{ width: '40px' }} />}
        title="Language"
        open={collapse4}
        onClick={() => setCollapse4(!collapse4)}
      >
        <MultSelect
          name="language"
          options={toursLanguage}
          value={initiallistingsData.language}
          onChange={(options) => handleSelectChange("language", options)}
        />
      </CollapseList>
      <CollapseList
        image={<img src={icon11} style={{ width: '40px' }} />}
        title="Safety Equipment"
        open={collapse5}
        onClick={() => setCollapse5(!collapse5)}
      >
        <MultSelect
          name="safetyEquipment"
          options={toursSafetyEquipment}
          value={initiallistingsData.safetyEquipment}
          onChange={(options) => handleSelectChange("safetyEquipment", options)}
        />
      </CollapseList>
      
      <CollapseList
        image={<img src={icon1} style={{ width: '40px' }} />}
        title="Cancellation"
        open={collapse8}
        onClick={() => setCollapse8(!collapse8)}
      >
        



          

                          <OneSelect
                            name="cancellation"
                            options={toursCancellation}
                            value={initiallistingsData.cancellation}
                            onChange={(option) => handleSelectChange("cancellation", option.value)}
                          />



      </CollapseList>
      

      <CollapseList
        image={<img src={icon1} style={{ width: '40px' }} />}
        title="Age Requirement"
        open={collapse7}
        onClick={() => setCollapse7(!collapse7)}
      >
        



          <FormField
            
            type="text"
            name="ageRequirement"
            placeholder="Eg: 5 years "
            value={initiallistingsData.ageRequirement}
            onChange={(e) => handleSelectChange("ageRequirement", e.target.value)}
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

Tours.propTypes = {
  onDataChange: PropTypes.func.isRequired,
  initialState: PropTypes.object,
  isOpen: PropTypes.bool,
};

Tours.defaultProps = {
  
  isOpen: false,
};

export default Tours;
