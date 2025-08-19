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
const icon1 = `${imagePath}/categoryicons/transportations/alcohol_friendly.svg`;
const icon2 = `${imagePath}/categoryicons/transportations/bluetooth.svg`;
const icon3 = `${imagePath}/categoryicons/transportations/car_air_conditioner.svg`;
const icon4 = `${imagePath}/categoryicons/transportations/car_condition.svg`;
const icon5 = `${imagePath}/categoryicons/transportations/duration.svg`;
const icon6 = `${imagePath}/categoryicons/transportations/food_allowed.svg`;
const icon7 = `${imagePath}/categoryicons/transportations/luggage.svg`;
const icon8 = `${imagePath}/categoryicons/transportations/passengers.svg`;
const icon9 = `${imagePath}/categoryicons/transportations/transmission.svg`;
const icon10 = `${imagePath}/categoryicons/transportations/tv.svg`;
const icon11 = `${imagePath}/categoryicons/transportations/usb.svg`;
const icon12 = `${imagePath}/categoryicons/transportations/wheelchair_accessible.svg`;
const icon30 = `${imagePath}/categoryicons/cars/more_details.svg`;

const icon31 = `${imagePath}/categoryicons/transportations/type.svg`;

const  icon51 = `${imagePath}/categoryicons/transportations/driver_name.svg`;

const icon41  = `${imagePath}/categoryicons/transportations/vehicle_number.svg`;

const icon61 = `${imagePath}/categoryicons/transportations/model.svg`;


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
  icon30,
  icon31,
  icon41,
  icon51,
  icon61,
};


const MoreDetails = [
  { value: 'Air Conditioning', label: 'Air Conditioning' },
  { value: 'Leather Seats', label: 'Leather Seats' },
  { value: 'GPS Navigation', label: 'GPS Navigation' },
  { value: 'Child Seat Available', label: 'Child Seat Available' },
  { value: 'Bluetooth Connectivity', label: 'Bluetooth Connectivity' },
  { value: 'Sunroof', label: 'Sunroof' },
  { value: 'Heated Seats', label: 'Heated Seats' },
  { value: 'Backup Camera', label: 'Backup Camera' },
  { value: 'Bluetooth Audio', label: 'Bluetooth Audio' },
  { value: 'Premium Sound System', label: 'Premium Sound System' },
  { value: 'Toll Pass Included', label: 'Toll Pass Included' },
  { value: 'Insurance Coverage', label: 'Insurance Coverage' },
  { value: 'Unlimited Mileage', label: 'Unlimited Mileage' },
  { value: 'Roadside Assistance', label: 'Roadside Assistance' },
  { value: 'Pet Friendly', label: 'Pet Friendly' }
];



const PersonalTransportationPassengers = [
  { value: '4', label: '4' },
  { value: '6', label: '6' },
  { value: '8+', label: '8+' }
];

const PersonalTransportationLuggage = [
  { value: '2 Suitcases + 2 Carry-On Bags', label: '2 Suitcases + 2 Carry-On Bags' },
  { value: '4 Suitcases', label: '4 Suitcases' },
  { value: '6 Pieces of Luggage', label: '6 Pieces of Luggage' }
];


const TransportationsType = [
  { value: 'Sedan', label: 'Sedan' },
  { value: 'SUV', label: 'SUV' },
  { value: 'Minivan', label: 'Minivan' },
  { value: 'Luxury', label: 'Luxury' },
  { value: 'Van', label: 'Van' },
  { value: 'Bus', label: 'Bus' },
  { value: 'Accessible', label: 'Accessible' }
];


const PersonalTransportationCondition = [
  { value: 'Excellent', label: 'Excellent' },
  { value: 'Good', label: 'Good' },
  { value: 'Fair', label: 'Fair' },
  { value: 'Poor', label: 'Poor' }
];

const PersonalTransportationDuration = [
  { value: 'Hourly', label: 'Hourly' },
  { value: 'Daily', label: 'Daily' },
  { value: 'one-way trip', label: 'one-way trip' },
  { value: 'Round Trip', label: 'Round Trip' },
  { value: 'Multiple Days', label: 'Multiple Days' },
  { value: 'Weekly', label: 'Weekly' },
];

const PersonalTransportationGearbox = [
  { value: 'Automatic', label: 'Automatic' },
  { value: 'Manual', label: 'Manual' }
];

function Transportations({ onDataChange, initialState, isOpen }) {

  const [initiallistingsData, setInitiallistingsData] = useState(initialState);
  
  const [collapse1, setCollapse1] = useState(isOpen);
  const [collapse2, setCollapse2] = useState(isOpen);
  const [collapse3, setCollapse3] = useState(isOpen);
  const [collapse4, setCollapse4] = useState(isOpen);
  const [collapse5, setCollapse5] = useState(isOpen);
  const [collapse30, setCollapse30] = useState(isOpen);

  const [collapse6, setCollapse6] = useState(isOpen);
  const [collapse7, setCollapse7] = useState(isOpen);
  const [collapse8, setCollapse8] = useState(isOpen);
  const [collapse9, setCollapse9] = useState(isOpen);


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
        image={<img src={icon31} style={{ width: '40px' }} />}
        title="Brand & Model"
        open={collapse9}
        onClick={() => setCollapse9(!collapse9)}
      >
        


          <FormField
            
            type="text"
            name="model"
            placeholder="Eg: Mercedes-Benz E-Class"
            value={initiallistingsData.model}
            onChange={(e) => handleSelectChange("model", e.target.value)}
          />





      </CollapseList>



      <CollapseList
        image={<img src={icon41} style={{ width: '40px' }} />}
        title="Type"
        open={collapse8}
        onClick={() => setCollapse8(!collapse8)}
      >
        


        <OneSelect
          name="type"
          options={TransportationsType}
          value={initiallistingsData.type}
          onChange={(option) => handleSelectChange("type", option.value)}
        />





      </CollapseList>






      <CollapseList
        image={<img src={icon51} style={{ width: '40px' }} />}
        title="Driver Name"
        open={collapse6}
        onClick={() => setCollapse6(!collapse6)}
      >
        


          <FormField
            
            type="text"
            name="driverName"
            placeholder="Eg: full name"
            value={initiallistingsData.driverName}
            onChange={(e) => handleSelectChange("driverName", e.target.value)}
          />





      </CollapseList>



      <CollapseList
        image={<img src={icon61} style={{ width: '40px' }} />}
        title="Vehicle Number"
        open={collapse7}
        onClick={() => setCollapse7(!collapse7)}
      >
        


          <FormField
            
            type="text"
            name="vehicleNumber"
            placeholder="Eg: ABC-1234"
            value={initiallistingsData.vehicleNumber}
            onChange={(e) => handleSelectChange("vehicleNumber", e.target.value)}
          />





      </CollapseList>







      <CollapseList
        image={<img src={icon8} style={{ width: '40px' }} />}
        title="Passengers"
        open={collapse1}
        onClick={() => setCollapse1(!collapse1)}
      >
        

          <FormField
            
            type="text"
            name="passengers"
            placeholder="Eg: 4"
            value={initiallistingsData.passengers}
            onChange={(e) => handleSelectChange("passengers", e.target.value)}
          />



      </CollapseList>
      <CollapseList
        image={<img src={icon7} style={{ width: '40px' }} />}
        title="Luggage"
        open={collapse2}
        onClick={() => setCollapse2(!collapse2)}
      >
        


          <FormField
            
            type="text"
            name="luggage"
            placeholder="Eg: 2 suitcases"
            value={initiallistingsData.luggage}
            onChange={(e) => handleSelectChange("luggage", e.target.value)}
          />




      </CollapseList>
      <CollapseList
        image={<img src={icon4} style={{ width: '40px' }} />}
        title="Condition"
        open={collapse3}
        onClick={() => setCollapse3(!collapse3)}
      >
        <OneSelect
          name="condition"
          options={PersonalTransportationCondition}
          value={initiallistingsData.condition}
          onChange={(option) => handleSelectChange("condition", option.value)}
        />
      </CollapseList>
      <CollapseList
        image={<img src={icon5} style={{ width: '40px' }} />}
        title="Duration"
        open={collapse4}
        onClick={() => setCollapse4(!collapse4)}
      >
        <MultSelect
          name="duration"
          options={PersonalTransportationDuration}
          value={initiallistingsData.duration}
          onChange={(options) => handleSelectChange("duration", options)}
        />
      </CollapseList>
      <CollapseList
        image={<img src={icon9} style={{ width: '40px' }} />}
        title="Gearbox"
        open={collapse5}
        onClick={() => setCollapse5(!collapse5)}
      >
        <OneSelect
          name="gearbox"
          options={PersonalTransportationGearbox}
          value={initiallistingsData.gearbox}
          onChange={(option) => handleSelectChange("gearbox", option.value)}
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



Transportations.propTypes = {
  onDataChange: PropTypes.func.isRequired,
  initialState: PropTypes.object,
  isOpen: PropTypes.bool,
};

Transportations.defaultProps = {
  
  isOpen: false,
};



export default Transportations;
