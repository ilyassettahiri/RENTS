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
const icon1 = `${imagePath}/categoryicons/motos/car_condition.svg`;
const icon2 = `${imagePath}/categoryicons/motos/clothing.svg`;
const icon3 = `${imagePath}/categoryicons/motos/helmet.svg`;
const icon4 = `${imagePath}/categoryicons/motos/insurance.svg`;
const icon5 = `${imagePath}/categoryicons/motos/intercom.svg`;
const icon6 = `${imagePath}/categoryicons/motos/maximum_speed.svg`;
const icon7 = `${imagePath}/categoryicons/motos/power_in_watts.svg`;
const icon8 = `${imagePath}/categoryicons/motos/toolkit.svg`;
const icon9 = `${imagePath}/categoryicons/motos/transmission.svg`;
const icon10 = `${imagePath}/categoryicons/cars/more_details.svg`;
const icon12 = `${imagePath}/categoryicons/mobiliers/brand.svg`;
const icon11 = `${imagePath}/categoryicons/motos/motocycle.svg`;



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
  icon12
};



const MoreDetails = [
  { value: 'Anti-lock Braking System (ABS)', label: 'Anti-lock Braking System (ABS)' },
  { value: 'Traction Control System', label: 'Traction Control System' },
  { value: 'Cruise Control', label: 'Cruise Control' },
  { value: 'Keyless Ignition', label: 'Keyless Ignition' },
  { value: 'Bluetooth Connectivity', label: 'Bluetooth Connectivity' },
  { value: 'GPS Navigation', label: 'GPS Navigation' },
  { value: 'Heated Grips', label: 'Heated Grips' },
  { value: 'LED Headlights', label: 'LED Headlights' },
  { value: 'Adjustable Suspension', label: 'Adjustable Suspension' },
  { value: 'Integrated Dash Cam', label: 'Integrated Dash Cam' },
  { value: 'Alarm System', label: 'Alarm System' },
  { value: 'Quick Shifter', label: 'Quick Shifter' },
];



const MotorcycleFuel = [
  { value: 'Gasoline', label: 'Gasoline' },
  { value: 'Diesel', label: 'Diesel' },
  { value: 'Electric', label: 'Electric' }
];




const MotorcycleClothing = [
  { value: 'No Riding Gear Included', label: 'No Riding Gear Included' },
  { value: 'Riding Gloves Included', label: 'Riding Gloves Included' },
  { value: 'Protective Mesh/Textile Jacket', label: 'Protective Mesh/Textile Jacket' },
  { value: 'Full Gear Set (Jacket- Gloves- Boots)', label: 'Full Gear Set (Jacket- Gloves- Boots)' },
  { value: 'Waterproof Rain Suit', label: 'Waterproof Rain Suit' },
  { value: 'High-Visibility Safety Vest', label: 'High-Visibility Safety Vest' },
  { value: '1 Helmet Included', label: '1 Helmet Included' },
  { value: '2 Helmets Included', label: '2 Helmets Included' },
];



const MotorcyclemotoTypes = [
  { value: 'sport', label: 'Sport' },
  { value: 'cruiser', label: 'Cruiser' },
  { value: 'touring', label: 'Touring' },
  { value: 'standard', label: 'Standard' },
  { value: 'off-road', label: 'Off-Road' },
  { value: 'dirt-bike', label: 'Dirt Bike' },
  { value: 'scooter', label: 'Scooter' },
  { value: 'moped', label: 'Moped' },
  { value: 'cafe-racer', label: 'Cafe Racer' },
  { value: 'enduro', label: 'Enduro' }
];




const MotorcycleInsurance = [
  { value: 'Liability Coverage', label: 'Liability Coverage' },
  { value: 'Collision Coverage', label: 'Collision Coverage' },
  { value: 'Comprehensive Coverage', label: 'Comprehensive Coverage' },
  { value: 'Uninsured/Underinsured Motorist Coverage', label: 'Uninsured/Underinsured Motorist Coverage' },
  { value: 'Medical Payments/PIP', label: 'Medical Payments/PIP' },
  { value: 'Accessory Coverage', label: 'Accessory Coverage' },
  { value: 'Roadside Assistance/Towing', label: 'Roadside Assistance/Towing' },
];

const MotorcycleTransmission = [
  { value: 'Automatic', label: 'Automatic' },
  { value: 'Manual', label: 'Manual' },
  
  
];


function Motos({ onDataChange, initialState, isOpen }) {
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


      {/* Type */}
      <CollapseList
        image={<img src={icon4} style={{ width: '40px' }} />}
        title="Type"
        open={collapse4}
        onClick={() => setCollapse4(!collapse4)}
      >
        <OneSelect
          name="type"
          options={MotorcyclemotoTypes}
          value={initiallistingsData.type}
          onChange={(option) => handleSelectChange("type", option.value)}
        />
      </CollapseList>







      



      {/* Transmission */}
      <CollapseList
        image={<img src={icon5} style={{ width: '40px' }} />}
        title="Transmission"
        open={collapse5}
        onClick={() => setCollapse5(!collapse5)}
      >
        <OneSelect
          name="transmission"
          options={MotorcycleTransmission}
          value={initiallistingsData.transmission}
          onChange={(option) => handleSelectChange("transmission", option.value)}
        />
      </CollapseList>



      {/* Autonomy */}
      <CollapseList
        image={<img src={icon6} style={{ width: '40px' }} />}
        title="Autonomy"
        open={collapse6}
        onClick={() => setCollapse6(!collapse6)}
      >
        


          <FormField
            
            type="text"
            name="autonomy"
            placeholder={t("Eg: 200km per full thank")}
            value={initiallistingsData.autonomy}
            onChange={(e) => handleSelectChange("autonomy", e.target.value)}
          />




      </CollapseList>






      {/* Fuel */}
      <CollapseList
        image={<img src={icon7} style={{ width: '40px' }} />}
        title="Fuel"
        open={collapse7}
        onClick={() => setCollapse7(!collapse7)}
      >
        <OneSelect
          name="fuel"
          options={MotorcycleFuel}
          value={initiallistingsData.fuel}
          onChange={(option) => handleSelectChange("fuel", option.value)}
        />
      </CollapseList>


      {/* Speed */}
      <CollapseList
        image={<img src={icon8} style={{ width: '40px' }} />}
        title="Speed"
        open={collapse8}
        onClick={() => setCollapse8(!collapse8)}
      >
        


          <FormField
            
            type="text"
            name="speed"
            placeholder={t("Eg: 200km/h")}
            value={initiallistingsData.speed}
            onChange={(e) => handleSelectChange("speed", e.target.value)}
          />




      </CollapseList>





      {/* Clothing */}
      <CollapseList
        image={<img src={icon9} style={{ width: '40px' }} />}
        title="Clothing"
        open={collapse9}
        onClick={() => setCollapse9(!collapse9)}
      >
        

        <MultSelect
          name="clothing"
          options={MotorcycleClothing}
          value={initiallistingsData.clothing}
          onChange={(options) => handleSelectChange("clothing", options)}
        />


      </CollapseList>






      {/*  Engine */}
      <CollapseList
        image={<img src={icon10} style={{ width: '40px' }} />}
        title="Engine"
        open={collapse10}
        onClick={() => setCollapse10(!collapse10)}
      >
        


          <FormField
            
            type="text"
            name="engine"
            placeholder={t("Eg: 50cc")}
            value={initiallistingsData.engine}
            onChange={(e) => handleSelectChange("engine", e.target.value)}
          />




      </CollapseList>




      {/* Insurance */}
      <CollapseList
        image={<img src={icon11} style={{ width: '40px' }} />}
        title="Insurance"
        open={collapse11}
        onClick={() => setCollapse11(!collapse11)}
      >
        <OneSelect
          name="insurance"
          options={MotorcycleInsurance}
          value={initiallistingsData.insurance}
          onChange={(option) => handleSelectChange("insurance", option.value)}
        />
      </CollapseList>



      
      {/* More Details */}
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


Motos.propTypes = {
  onDataChange: PropTypes.func.isRequired,
  initialState: PropTypes.object,
  isOpen: PropTypes.bool,
};

Motos.defaultProps = {
  
  isOpen: false,
};



export default Motos;
