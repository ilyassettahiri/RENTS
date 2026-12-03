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
const icon1 = `${imagePath}/categoryicons/taxiaeroports/language.svg`;
const icon2 = `${imagePath}/categoryicons/taxiaeroports/luggage.svg`;
const icon3 = `${imagePath}/categoryicons/taxiaeroports/passengers.svg`;
const icon4 = `${imagePath}/categoryicons/taxiaeroports/storage.svg`;
const icon5 = `${imagePath}/categoryicons/cars/more_details.svg`;
const icon6 = `${imagePath}/categoryicons/taxiaeroports/language.svg`;
const icon7 = `${imagePath}/categoryicons/taxiaeroports/luggage.svg`;
const icon8 = `${imagePath}/categoryicons/taxiaeroports/passengers.svg`;
const icon9 = `${imagePath}/categoryicons/taxiaeroports/storage.svg`;
const icon10 = `${imagePath}/categoryicons/cars/more_details.svg`;
const icon11 = `${imagePath}/categoryicons/cars/more_details.svg`;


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
};



const MoreDetails = [
  { value: 'Child seat available', label: 'Child Seat Available' },
  { value: 'Pet-friendly vehicle', label: 'Pet-Friendly Vehicle' },
  { value: 'Wi-Fi on board', label: 'Wi-Fi On Board' },
  { value: 'Wheelchair accessible', label: 'Wheelchair Accessible' },
  { value: 'Air conditioning', label: 'Air Conditioning' },
  { value: 'Complimentary water', label: 'Complimentary Water' },
  { value: 'Meet and greet service', label: 'Meet and Greet Service' },
  { value: 'Flight tracking', label: 'Flight Tracking' },
  { value: '24/7 availability', label: '24/7 Availability' },
  { value: 'Credit card payment accepted', label: 'Credit Card Payment Accepted' },
  { value: 'GPS navigation', label: 'GPS Navigation' },

];

const AirportTaxiType = [
  { value: 'Standard', label: 'Standard' },
  { value: 'Premium', label: 'Premium' },
  { value: 'Van', label: 'Van' },
  { value: 'SUV', label: 'SUV' },
  { value: 'Accessible', label: 'Accessible' }
];



const AirportTaxiPassengers = [
  
  { value: '1', label: '1' },
  { value: '2', label: '2' },
  
  { value: '3', label: '3' },
  { value: '4', label: '4' },
  { value: '5', label: '5' },
  { value: '6', label: '6' },
  { value: '7', label: '7' },
  { value: '8', label: '8' },
];

const AirportTaxiLuggage = [
  { value: '2 Suitcases + 2 Carry-On Bags', label: '2 Suitcases + 2 Carry-On Bags' },
  { value: '4 Suitcases', label: '4 Suitcases' },
  { value: '6 Pieces of Luggage', label: '6 Pieces of Luggage' }
];

const AirportTaxiStorage = [
  { value: 'Trunk', label: 'Trunk' },
  { value: 'Roof Rack', label: 'Roof Rack' },
  { value: 'Both', label: 'Both' }
];

const AirportTaxiLanguage = [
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

function Taxiaeroports({ onDataChange, initialState, isOpen }) {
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
        title="Brand"
        open={collapse1}
        onClick={() => setCollapse1(!collapse1)}
      >
        


          <FormField
            
            type="text"
            name="brand"
            placeholder={t("Eg: Mercedes-Benz E-Class")}
            value={initiallistingsData.brand}
            onChange={(e) => handleSelectChange("brand", e.target.value)}
          />





      </CollapseList>



      <CollapseList
        image={<img src={icon2} style={{ width: '40px' }} />}
        title="Model"
        open={collapse2}
        onClick={() => setCollapse2(!collapse2)}
      >
        


          <FormField
            
            type="text"
            name="model"
            placeholder={t("Eg: Mercedes-Benz E-Class")}
            value={initiallistingsData.model}
            onChange={(e) => handleSelectChange("model", e.target.value)}
          />





      </CollapseList>





      <CollapseList
        image={<img src={icon4} style={{ width: '40px' }} />}
        title="Type"
        open={collapse4}
        onClick={() => setCollapse4(!collapse4)}
      >
        


        <OneSelect
          name="type"
          options={AirportTaxiType}
          value={initiallistingsData.type}
          onChange={(option) => handleSelectChange("type", option.value)}
        />





      </CollapseList>






      <CollapseList
        image={<img src={icon5} style={{ width: '40px' }} />}
        title="Driver Name"
        open={collapse5}
        onClick={() => setCollapse5(!collapse5)}
      >
        


          <FormField
            
            type="text"
            name="driver_name"
            placeholder={t("Eg: full name")}
            value={initiallistingsData.driver_name}
            onChange={(e) => handleSelectChange("driver_name", e.target.value)}
          />





      </CollapseList>






      <CollapseList
        image={<img src={icon6} style={{ width: '40px' }} />}
        title="Driver Contact"
        open={collapse6}
        onClick={() => setCollapse6(!collapse6)}
      >
        


          <FormField
            
            type="text"
            name="driver_contact"
            placeholder={t("Eg: phone number")}
            value={initiallistingsData.driver_contact}
            onChange={(e) => handleSelectChange("driver_contact", e.target.value)}
          />





      </CollapseList>












      <CollapseList
        image={<img src={icon7} style={{ width: '40px' }} />}
        title="Passengers"
        open={collapse7}
        onClick={() => setCollapse7(!collapse7)}
      >


        


          <FormField
            
            type="text"
            name="passengers"
            placeholder={t("Eg: 2")}
            value={initiallistingsData.passengers}
            onChange={(e) => handleSelectChange("passengers", e.target.value)}
          />




      </CollapseList>


      <CollapseList
        image={<img src={icon8} style={{ width: '40px' }} />}
        title="Luggage"
        open={collapse8}
        onClick={() => setCollapse8(!collapse8)}
      >
        


          <FormField
            
            type="text"
            name="luggage"
            placeholder={t("Eg: 2 suitcases")}
            value={initiallistingsData.luggage}
            onChange={(e) => handleSelectChange("luggage", e.target.value)}
          />





      </CollapseList>
      <CollapseList
        image={<img src={icon9} style={{ width: '40px' }} />}
        title="Storage"
        open={collapse9}
        onClick={() => setCollapse9(!collapse9)}
      >



        

          <FormField
            
            type="text"
            name="storage"
            placeholder={t("Eg: 15 cubic ft")}
            value={initiallistingsData.storage}
            onChange={(e) => handleSelectChange("storage", e.target.value)}
          />




      </CollapseList>


      <CollapseList
        image={<img src={icon10} style={{ width: "40px" }} />}
        title="Language"
        open={collapse10}
        onClick={() => setCollapse10(!collapse10)}
      >
        <MultSelect
          name="language"
          options={AirportTaxiLanguage}
          value={initiallistingsData.language}
          onChange={(options) => handleSelectChange("language", options)}
        />
      </CollapseList>



      <CollapseList
        image={<img src={icon11} style={{ width: "40px" }} />}
        title="More Details"
        open={collapse11}
        onClick={() => setCollapse11(!collapse11)}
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


Taxiaeroports.propTypes = {
  onDataChange: PropTypes.func.isRequired,
  initialState: PropTypes.object,
  isOpen: PropTypes.bool,
};

Taxiaeroports.defaultProps = {
 
  isOpen: false,
};

export default Taxiaeroports;
