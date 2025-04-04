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
  { value: '1 Stop', label: '1 Stop' },
  { value: '2', label: '2 Stops' },
  { value: '3', label: '3 Stops' },
  { value: '4', label: '4 Stops' },
  { value: '5', label: '5 Stops' },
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
        image={<img src={icon5} style={{ width: '40px' }} />}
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
        image={<img src={icon2} style={{ width: '40px' }} />}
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
        image={<img src={icon6} style={{ width: '40px' }} />}
        title="Includes"
        open={collapse3}
        onClick={() => setCollapse3(!collapse3)}
      >
        

          <FormField
            
            type="text"
            name="includes"
            placeholder="Eg: Pickup and drop-off"
            value={initiallistingsData.includes}
            onChange={(e) => handleSelectChange("includes", e.target.value)}
          />


      </CollapseList>
      <CollapseList
        image={<img src={icon3} style={{ width: '40px' }} />}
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
        image={<img src={icon4} style={{ width: '40px' }} />}
        title="What to bring"
        open={collapse5}
        onClick={() => setCollapse5(!collapse5)}
      >
        <MultSelect
          name="bring"
          options={toursEquipment}
          value={initiallistingsData.bring}
          onChange={(options) => handleSelectChange("bring", options)}
        />
      </CollapseList>
      
      <CollapseList
        image={<img src={icon7} style={{ width: '40px' }} />}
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
        title="Departure and return"
        open={collapse7}
        onClick={() => setCollapse7(!collapse7)}
      >
        



          <FormField
            
            type="text"
            name="departure"
            placeholder="Eg: We pick up all travelers from their accommodations at 10 AM for morning tour and 4 PM for afternoon tour "
            value={initiallistingsData.departure}
            onChange={(e) => handleSelectChange("departure", e.target.value)}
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
