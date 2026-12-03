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
const icon1 = `${imagePath}/categoryicons/cars/car_air_conditioner.svg`;
const icon2 = `${imagePath}/categoryicons/cars/car_condition.svg`;
const icon3 = `${imagePath}/categoryicons/cars/car_fuel_type.svg`;
const icon4 = `${imagePath}/categoryicons/cars/car_number_of_doors.svg`;
const icon5 = `${imagePath}/categoryicons/cars/car_seat.svg`;
const icon6 = `${imagePath}/categoryicons/cars/car_transmission.svg`;
const icon7 = `${imagePath}/categoryicons/cars/more_details.svg`;
const icon8 = `${imagePath}/categoryicons/cars/model.svg`;

const icon9 = `${imagePath}/categoryicons/motos/insurance.svg`;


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
};


const CarTransmission = [
  { value: 'Manual', label: 'Manual' },
  { value: 'Automatic', label: 'Automatic' }
];

const CarFuel = [
  { value: 'Gasoline', label: 'Gasoline' },
  { value: 'Diesel', label: 'Diesel' },
  { value: 'Electric', label: 'Electric' },
  { value: 'Hybrid', label: 'Hybrid' }
];



const CarSeats = [
  { value: '1', label: '1' },
  { value: '2', label: '2' },
  { value: '3', label: '3' },
  { value: '4', label: '4' },
  { value: '5', label: '5' },
  { value: '6', label: '6' },
  { value: '7', label: '7' },

];



const MoreDetails = [
  
  { value: 'Heated Seats', label: 'Heated Seats' },
  { value: 'Parking Sensors', label: 'Parking Sensors' },
  { value: 'Keyless Entry', label: 'Keyless Entry' },
  { value: 'Remote Start', label: 'Remote Start' },
  { value: 'Alloy Wheels', label: 'Alloy Wheels' }
];

const CarAmenities = [
  { value: 'GPS', label: 'GPS' },
  { value: 'Speed Regulator', label: 'Speed Regulator' },
  { value: 'Rearview Camera', label: 'Rearview Camera' },
  { value: 'Board Computer', label: 'Board Computer' },
  { value: 'Air Conditioning', label: 'Air Conditioning' },
  { value: 'Leather Seats', label: 'Leather Seats' },
  { value: 'Sunroof', label: 'Sunroof' },
  { value: 'Bluetooth Connectivity', label: 'Bluetooth Connectivity' },
];

const CarInsurance = [
  { value: 'Liability Coverage', label: 'Liability Coverage' },
  { value: 'Collision Coverage', label: 'Collision Coverage' },
  { value: 'Comprehensive Coverage', label: 'Comprehensive Coverage' },
  { value: 'Uninsured/Underinsured Motorist Coverage', label: 'Uninsured/Underinsured Motorist Coverage' },
  { value: 'Medical Payments/PIP', label: 'Medical Payments/PIP' },
  { value: 'Accessory Coverage', label: 'Accessory Coverage' },
  { value: 'Roadside Assistance/Towing', label: 'Roadside Assistance/Towing' },
  { value: 'Rental Reimbursement', label: 'Rental Reimbursement' }
];


function Cars({ onDataChange, initialState, isOpen }) {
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




         {/* Brand  */}
        <CollapseList
          image={<img src={icon1} style={{ width: "40px" }} />}
          title="Brand"
          open={collapse1}
          onClick={() => setCollapse1(!collapse1)}
        >
          


            <FormField
              
              type="text"
              name="brand"
              placeholder={t("Eg: Peugeot")}
              value={initiallistingsData.brand}
              onChange={(e) => handleSelectChange("brand", e.target.value)}
            />



        </CollapseList>




       {/* Model */}
        <CollapseList
          image={<img src={icon2} style={{ width: "40px" }} />}
          title="Model"
          open={collapse2}
          onClick={() => setCollapse2(!collapse2)}
        >
          


            <FormField
              
              type="text"
              name="model"
              placeholder={t("Eg: Peugeot 208")}
              value={initiallistingsData.model}
              onChange={(e) => handleSelectChange("model", e.target.value)}
            />



        </CollapseList>


         {/* Year */}
        <CollapseList
          image={<img src={icon3} style={{ width: "40px" }} />}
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


       {/* Transmission */}
      <CollapseList
        image={<img src={icon4} style={{ width: "40px" }} />}
        title="Transmission"
        open={collapse4}
        onClick={() => setCollapse4(!collapse4)}
      >
        <OneSelect
          name="transmission"
          options={CarTransmission}
          value={initiallistingsData.transmission}
          onChange={(option) => handleSelectChange("transmission", option.value)}
        />
      </CollapseList>


      {/* Fuel */}
      <CollapseList
        image={<img src={icon5} style={{ width: "40px" }} />}
        title="Fuel"
        open={collapse5}
        onClick={() => setCollapse5(!collapse5)}
      >
        <OneSelect
          name="fuel"
          options={CarFuel}
          value={initiallistingsData.fuel}
          onChange={(option) => handleSelectChange("fuel", option.value)}
        />
      </CollapseList>


      {/* Seats */}
      <CollapseList
        image={<img src={icon6} style={{ width: "40px" }} />}
        title="Seats"
        open={collapse6}
        onClick={() => setCollapse6(!collapse6)}
      >
        


          <FormField
            
            type="text"
            name="seats"
            placeholder={t("Eg: 5 seats")}
            value={initiallistingsData.seats}
            onChange={(e) => handleSelectChange("seats", e.target.value)}
          />



      </CollapseList>

      
      {/* Insurance */}
      <CollapseList
              image={<img src={icon7} style={{ width: '40px' }} />}
              title="Insurance"
              open={collapse7}
              onClick={() => setCollapse7(!collapse7)}
      >
              <OneSelect
                name="insurance"
                options={CarInsurance}
                value={initiallistingsData.insurance}
                onChange={(option) => handleSelectChange("insurance", option.value)}
              />
      </CollapseList>



        {/* amenities */}
      <CollapseList
        image={<img src={icon8} style={{ width: "40px" }} />}
        title="Amenities"
        open={collapse8}
        onClick={() => setCollapse8(!collapse8)}
      >
        <MultSelect
          name="amenities"
          options={CarAmenities}
          value={initiallistingsData.amenities}
          onChange={(options) => handleSelectChange("amenities", options)}
        />
      </CollapseList>


       {/* More Details */}
      <CollapseList
        image={<img src={icon9} style={{ width: "40px" }} />}
        title="More Details"
        open={collapse9}
        onClick={() => setCollapse9(!collapse9)}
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

Cars.propTypes = {
  onDataChange: PropTypes.func.isRequired,
  initialState: PropTypes.object,
  isOpen: PropTypes.bool,
};

Cars.defaultProps = {
  
  isOpen: false,
};

export default Cars;
