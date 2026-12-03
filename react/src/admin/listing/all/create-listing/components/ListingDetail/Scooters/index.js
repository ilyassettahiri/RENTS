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
const icon9 = `${imagePath}/categoryicons/cars/more_details.svg`;
const icon10 = `${imagePath}/categoryicons/cars/more_details.svg`;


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
  

];


const ScooterFuel = [
  { value: 'Gasoline', label: 'Gasoline' },
  { value: 'Diesel', label: 'Diesel' },
  { value: 'Electric', label: 'Electric' }
];

const MotorcycleTransmission = [
  { value: 'Manual', label: 'Manual' },
  { value: 'Automatic', label: 'Automatic' },
  
];


function Scooters({ onDataChange, initialState, isOpen }) {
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








      {/* Brand */}
      <CollapseList
        image={<img src={icon1} style={{ width: '40px' }} />}
        title="Brand"
        open={collapse1}
        onClick={() => setCollapse1(!collapse1)}
      >
        

         <FormField
            
            type="text"
            name="brand"
            placeholder={t("Eg: Yamaha")}
            value={initiallistingsData.brand}
            onChange={(e) => handleSelectChange("brand", e.target.value)}
          />



      </CollapseList>


      {/* Model */}
      <CollapseList
        image={<img src={icon2} style={{ width: '40px' }} />}
        title="Model"
        open={collapse2}
        onClick={() => setCollapse2(!collapse2)}
      >
        

         <FormField
            
            type="text"
            name="model"
            placeholder={t("Eg: Nmax")}
            value={initiallistingsData.model}
            onChange={(e) => handleSelectChange("model", e.target.value)}
          />



      </CollapseList>




      {/* Year */}
      <CollapseList
        image={<img src={icon3} style={{ width: '40px' }} />}
        title="Year"
        open={collapse3}
        onClick={() => setCollapse3(!collapse3)}
      >
        

         <FormField
            
            type="text"
            name="year"
            placeholder={t("Eg: 2026")}
            value={initiallistingsData.year}
            onChange={(e) => handleSelectChange("year", e.target.value)}
          />



      </CollapseList>




            {/* Autonomy */}
      <CollapseList
              image={<img src={icon4} style={{ width: '40px' }} />}
              title="Autonomy"
              open={collapse4}
              onClick={() => setCollapse4(!collapse4)}
      >
              
      
      
                <FormField
                  
                  type="text"
                  name="autonomy"
                  placeholder={t("Eg: 200km per full thank")}
                  value={initiallistingsData.autonomy}
                  onChange={(e) => handleSelectChange("autonomy", e.target.value)}
                />
      
      
      
      
      </CollapseList>
      
      



      <CollapseList
        image={<img src={icon5} style={{ width: '40px' }} />}
        title="Charging Time"
        open={collapse5}
        onClick={() => setCollapse5(!collapse5)}
      >



          <FormField
            
            type="text"
            name="charging_time"
            placeholder={t("Eg: 2")}
            value={initiallistingsData.charging_time}
            onChange={(e) => handleSelectChange("charging_time", e.target.value)}
          />



      </CollapseList>


            {/* Transmission */}
      <CollapseList
              image={<img src={icon6} style={{ width: '40px' }} />}
              title="Transmission"
              open={collapse6}
              onClick={() => setCollapse6(!collapse6)}
      >
              <OneSelect
                name="transmission"
                options={MotorcycleTransmission}
                value={initiallistingsData.transmission}
                onChange={(option) => handleSelectChange("transmission", option.value)}
              />
      </CollapseList>
      




      <CollapseList
        image={<img src={icon7} style={{ width: '40px' }} />}
        title="Fuel"
        open={collapse7}
        onClick={() => setCollapse7(!collapse7)}
      >
        <OneSelect
          name="fuel"
          options={ScooterFuel}
          value={initiallistingsData.fuel}
          onChange={(option) => handleSelectChange("fuel", option.value)}
        />
      </CollapseList>




      <CollapseList
        image={<img src={icon8} style={{ width: '40px' }} />}
        title="Speed"
        open={collapse8}
        onClick={() => setCollapse8(!collapse8)}
      >



          <FormField
            
            type="text"
            name="speed"
            placeholder={t("Eg: 120")}
            value={initiallistingsData.speed}
            onChange={(e) => handleSelectChange("speed", e.target.value)}
          />



      </CollapseList>




      <CollapseList
        image={<img src={icon10} style={{ width: "40px" }} />}
        title="More Details"
        open={collapse10}
        onClick={() => setCollapse10(!collapse10)}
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

Scooters.propTypes = {
  onDataChange: PropTypes.func.isRequired,
  initialState: PropTypes.object,
  isOpen: PropTypes.bool,
};

Scooters.defaultProps = {
  
  isOpen: false,
};

export default Scooters;
