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
const icon1 = `${imagePath}/categoryicons/scooters/battery_capacity.svg`;
const icon2 = `${imagePath}/categoryicons/scooters/box_dimensions.svg`;
const icon3 = `${imagePath}/categoryicons/scooters/car_condition.svg`;
const icon4 = `${imagePath}/categoryicons/scooters/charging_time.svg`;
const icon5 = `${imagePath}/categoryicons/scooters/electric_scooter.svg`;
const icon6 = `${imagePath}/categoryicons/scooters/foldable.svg`;
const icon7 = `${imagePath}/categoryicons/scooters/maximum_speed.svg`;
const icon8 = `${imagePath}/categoryicons/scooters/weight_capacity.svg`;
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
  { value: 'Anti-lock Braking System (ABS)', label: 'Anti-lock Braking System (ABS)' },
  { value: 'Traction Control System', label: 'Traction Control System' },
 
  { value: 'Keyless Ignition', label: 'Keyless Ignition' },
  { value: 'Bluetooth Connectivity', label: 'Bluetooth Connectivity' },
  { value: 'GPS Navigation', label: 'GPS Navigation' },
  { value: 'Heated Grips', label: 'Heated Grips' },
  { value: 'LED Headlights', label: 'LED Headlights' },
  { value: 'Adjustable Suspension', label: 'Adjustable Suspension' },
  { value: 'Integrated Dash Cam', label: 'Integrated Dash Cam' },
  
  
  { value: 'USB Charging Port', label: 'USB Charging Port' },
  { value: 'Smartphone App Integration', label: 'Smartphone App Integration' },
  { value: 'Regenerative Braking System', label: 'Regenerative Braking System' },
  { value: 'Tire Pressure Monitoring', label: 'Tire Pressure Monitoring System' }
];


const ScooterPower = [
  { value: 'Gasoline', label: 'Gasoline' },
  { value: 'Diesel', label: 'Diesel' },
  { value: 'Electric', label: 'Electric' }
];

const ElectricScooterCondition = [
  { value: 'Excellent', label: 'Excellent' },
  { value: 'Good', label: 'Good' },
  { value: 'Fair', label: 'Fair' },
  { value: 'Poor', label: 'Poor' }
];

function Scooters({ onDataChange, initialState, isOpen }) {

  const [initiallistingsData, setInitiallistingsData] = useState(initialState);
  
  const [collapse1, setCollapse1] = useState(isOpen);
  const [collapse30, setCollapse30] = useState(isOpen);
  const [collapse4, setCollapse4] = useState(isOpen);
  const [collapse5, setCollapse5] = useState(isOpen);
  const [collapse6, setCollapse6] = useState(isOpen);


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
        image={<img src={icon3} style={{ width: '40px' }} />}
        title="Brand & Model"
        open={collapse6}
        onClick={() => setCollapse6(!collapse6)}
      >



          <FormField
            
            type="text"
            name="model"
            placeholder="Eg: Vespa Primavera"
            value={initiallistingsData.model}
            onChange={(e) => handleSelectChange("model", e.target.value)}
          />



      </CollapseList>




      <CollapseList
        image={<img src={icon3} style={{ width: '40px' }} />}
        title="Power"
        open={collapse4}
        onClick={() => setCollapse4(!collapse4)}
      >
        <OneSelect
          name="power"
          options={ScooterPower}
          value={initiallistingsData.power}
          onChange={(option) => handleSelectChange("power", option.value)}
        />
      </CollapseList>




      <CollapseList
        image={<img src={icon3} style={{ width: '40px' }} />}
        title="Max Speed"
        open={collapse5}
        onClick={() => setCollapse5(!collapse5)}
      >



          <FormField
            
            type="text"
            name="speed"
            placeholder="Eg: 120km/h"
            value={initiallistingsData.speed}
            onChange={(e) => handleSelectChange("speed", e.target.value)}
          />



      </CollapseList>





      <CollapseList
        image={<img src={icon3} style={{ width: '40px' }} />}
        title="Condition"
        open={collapse1}
        onClick={() => setCollapse1(!collapse1)}
      >
        <OneSelect
          name="condition"
          options={ElectricScooterCondition}
          value={initiallistingsData.condition}
          onChange={(option) => handleSelectChange("condition", option.value)}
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

Scooters.propTypes = {
  onDataChange: PropTypes.func.isRequired,
  initialState: PropTypes.object,
  isOpen: PropTypes.bool,
};

Scooters.defaultProps = {
  
  isOpen: false,
};

export default Scooters;
