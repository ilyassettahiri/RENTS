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
const icon1 = `${imagePath}/categoryicons/boats/cruise_capacity.svg`;
const icon2 = `${imagePath}/categoryicons/boats/daily_cruising_time.svg`;
const icon3 = `${imagePath}/categoryicons/boats/kitchen_equipment.svg`;
const icon4 = `${imagePath}/categoryicons/boats/length.svg`;
const icon5 = `${imagePath}/categoryicons/boats/number_of_cabins.svg`;
const icon6 = `${imagePath}/categoryicons/boats/security.svg`;
const icon7 = `${imagePath}/categoryicons/boats/shower.svg`;
const icon8 = `${imagePath}/categoryicons/boats/skippered_charter.svg`;
const icon9 = `${imagePath}/categoryicons/boats/navigation.svg`;
const icon10 = `${imagePath}/categoryicons/boats/berths_in_cabin.svg`;
const icon11 = `${imagePath}/categoryicons/boats/boats_type.svg`;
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
  { value: 'Anchor', label: 'Anchor' },
  { value: 'Docking Ropes', label: 'Docking Ropes' },
  { value: 'Boat Cover', label: 'Boat Cover' },
  { value: 'Bimini Top', label: 'Bimini Top' },
  { value: 'Fenders', label: 'Fenders' },
  { value: 'Bilge Pump', label: 'Bilge Pump' },
  { value: 'Navigation Lights', label: 'Navigation Lights' },
  { value: 'VHF Radio', label: 'VHF Radio' },
  { value: 'Marine Speakers', label: 'Marine Speakers' },
  { value: 'Fish Finder', label: 'Fish Finder' },
  { value: 'Boat Ladder', label: 'Boat Ladder' },
  { value: 'Towing Hook', label: 'Towing Hook' },
  { value: 'Swim Platform', label: 'Swim Platform' },
 
];



const BoatsType = [
  { value: 'Sailboat', label: 'Sailboat' },
  { value: 'Motorboat', label: 'Motorboat' },
  { value: 'Yacht', label: 'Yacht' },
  { value: 'Catamaran', label: 'Catamaran' },
  { value: 'Trimaran', label: 'Trimaran' },
  { value: 'Fishing boat', label: 'Fishing boat' },
  { value: 'Speedboat', label: 'Speedboat' },
  { value: 'Houseboat', label: 'Houseboat' },
  { value: 'Pontoon boat', label: 'Pontoon boat' },
  { value: 'Dinghy', label: 'Dinghy' },
  { value: 'Canoe', label: 'Canoe' },
  { value: 'Kayak', label: 'Kayak' }
];

const CruiseCapacity = [
  { value: '1-3 passengers', label: '1-3 passengers' },
  { value: '3-6 passengers', label: '3-6 passengers' },
  { value: '10+ passengers', label: '10+ passengers' }
];

const BoatsNumberOfCabins = [
  { value: '1', label: '1' },
  { value: '2', label: '2' },
  { value: '3', label: '3' }
];

const Bathrooms = [
  { value: '1', label: '1' },
  { value: '2', label: '2' },
  { value: '3', label: '3' }
];

const BoatsBerthsInCabin = [
  { value: '1', label: '1' },
  { value: '2', label: '2' },
  { value: '3', label: '3' }
];

const DailyCruisingTime = [
  { value: '4 hours', label: '4 hours' },
  { value: '6 hours', label: '6 hours' },
  { value: '8 hours', label: '8 hours' }
];

const Length = [
  { value: '10 meters', label: '10 meters' },
  { value: '12 meters', label: '12 meters' },
  { value: '15 meters+', label: '15 meters+' }
];

const BoatsSecurity = [
  { value: 'Life jackets', label: 'Life jackets' },
  { value: 'Life rafts', label: 'Life rafts' },
  { value: 'Fire extinguishers', label: 'Fire extinguishers' },
  { value: 'First aid kit', label: 'First aid kit' },
  { value: 'Emergency beacon', label: 'Emergency beacon' },
];



const BoatsKitchenEquipment = [
  { value: 'Stove', label: 'Stove' },
  { value: 'Oven', label: 'Oven' },
  { value: 'Microwave', label: 'Microwave' },
  { value: 'Refrigerator', label: 'Refrigerator' },
  { value: 'Freezer', label: 'Freezer' },
  { value: 'Sink', label: 'Sink' },
  { value: 'Dishwasher', label: 'Dishwasher' },
  { value: 'Coffee maker', label: 'Coffee maker' },
  { value: 'Blender', label: 'Blender' },
  { value: 'Toaster', label: 'Toaster' }
];

function Boats({ onDataChange, initialState, isOpen }) {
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


      <CollapseList
        image={<img src={icon1} style={{ width: "40px" }} />}
        title="Brand"
        open={collapse1}
        onClick={() => setCollapse1(!collapse1)}
      >
          <FormField
            
            type="text"
            name="brand"
            placeholder={t("Eg: 5 passengers")}
            value={initiallistingsData.brand}
            onChange={(e) => handleSelectChange("brand", e.target.value)}
          />

      </CollapseList>




      <CollapseList
        image={<img src={icon2} style={{ width: "40px" }} />}
        title="Type"
        open={collapse2}
        onClick={() => setCollapse2(!collapse2)}
      >
          <FormField
            
            type="text"
            name="type"
            placeholder={t("Eg: 5 passengers")}
            value={initiallistingsData.type}
            onChange={(e) => handleSelectChange("type", e.target.value)}
          />

      </CollapseList>





      <CollapseList
        image={<img src={icon3} style={{ width: "40px" }} />}
        title="Capacity"
        open={collapse3}
        onClick={() => setCollapse3(!collapse3)}
      >
       



          <FormField
            
            type="text"
            name="capacity"
            placeholder={t("Eg: 5 passengers")}
            value={initiallistingsData.capacity}
            onChange={(e) => handleSelectChange("capacity", e.target.value)}
          />




      </CollapseList>





      <CollapseList
        image={<img src={icon4} style={{ width: "40px" }} />}
        title="Number of Cabins"
        open={collapse4}
        onClick={() => setCollapse4(!collapse4)}
      >
        


          <FormField
            
            type="text"
            name="cabins"
            placeholder={t("Eg: 5 cabins")}
            value={initiallistingsData.cabins}
            onChange={(e) => handleSelectChange("cabins", e.target.value)}
          />



      </CollapseList>



      <CollapseList
        image={<img src={icon5} style={{ width: "40px" }} />}
        title="bathrooms"
        open={collapse5}
        onClick={() => setCollapse5(!collapse5)}
      >
        



          <FormField
            
            type="text"
            name="bathrooms"
            placeholder={t("Eg: 5 bathrooms")}
            value={initiallistingsData.bathrooms}
            onChange={(e) => handleSelectChange("bathrooms", e.target.value)}
          />


      </CollapseList>



      <CollapseList
        image={<img src={icon6} style={{ width: "40px" }} />}
        title="Daily Cruising Time"
        open={collapse6}
        onClick={() => setCollapse6(!collapse6)}
      >
        


          <FormField
            
            type="text"
            name="cruising_time"
            placeholder={t("Eg: 30min")}
            value={initiallistingsData.cruising_time}
            onChange={(e) => handleSelectChange("cruising_time", e.target.value)}
          />



      </CollapseList>



      <CollapseList
        image={<img src={icon7} style={{ width: "40px" }} />}
        title="Length"
        open={collapse7}
        onClick={() => setCollapse7(!collapse7)}
      >
        



          <FormField
            
            type="text"
            name="length"
            placeholder={t("Eg: 10m")}
            value={initiallistingsData.length}
            onChange={(e) => handleSelectChange("length", e.target.value)}
          />



      </CollapseList>


      <CollapseList
        image={<img src={icon8} style={{ width: "40px" }} />}
        title="Security"
        open={collapse8}
        onClick={() => setCollapse8(!collapse8)}
      >
        <MultSelect
          name="security"
          options={BoatsSecurity}
          value={initiallistingsData.security}
          onChange={(options) => handleSelectChange("security", options)}
        />
      </CollapseList>


      
      <CollapseList
        image={<img src={icon9} style={{ width: "40px" }} />}
        title="Kitchen Equipment"
        open={collapse9}
        onClick={() => setCollapse9(!collapse9)}
      >
        <MultSelect
          name="kitchen_equipment"
          options={BoatsKitchenEquipment}
          value={initiallistingsData.kitchen_equipment}
          onChange={(options) => handleSelectChange("kitchen_equipment", options)}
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

Boats.propTypes = {
  onDataChange: PropTypes.func.isRequired,
  initialState: PropTypes.object,
  isOpen: PropTypes.bool,
};

Boats.defaultProps = {
  
  isOpen: false,
};

export default Boats;
