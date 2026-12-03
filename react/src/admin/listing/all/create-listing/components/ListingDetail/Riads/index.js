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
const icon1 = `${imagePath}/categoryicons/riads/amenities.svg`;
const icon2 = `${imagePath}/categoryicons/riads/bathrooms.svg`;
const icon3 = `${imagePath}/categoryicons/riads/bedrooms.svg`;
const icon4 = `${imagePath}/categoryicons/riads/facilities.svg`;
const icon5 = `${imagePath}/categoryicons/riads/floors.svg`;
const icon6 = `${imagePath}/categoryicons/riads/living_room.svg`;
const icon7 = `${imagePath}/categoryicons/riads/rooms.svg`;
const icon8 = `${imagePath}/categoryicons/riads/security_system.svg`;
const icon9 = `${imagePath}/categoryicons/riads/service.svg`;
const icon10 = `${imagePath}/categoryicons/riads/style_architecture.svg`;
const icon11 = `${imagePath}/categoryicons/riads/surface.svg`;
const icon12 = `${imagePath}/categoryicons/riads/view.svg`;
const icon13 = `${imagePath}/categoryicons/riads/year_of_construction.svg`;
const icon30 = `${imagePath}/categoryicons/cars/more_details.svg`;
const icon40 = `${imagePath}/categoryicons/apartments/surface.svg`;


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
  icon30,
  icon40
};


const MoreDetails = [
  { value: 'Fully Furnished', label: 'Fully Furnished' },
  { value: 'Traditional Moroccan Decor', label: 'Traditional Moroccan Decor' },
  { value: 'Air Conditioning', label: 'Air Conditioning' },
  { value: 'Heating', label: 'Heating' },
  { value: 'Wi-Fi', label: 'Wi-Fi Access' },
  { value: 'Private Pool', label: 'Private Pool' },
  { value: 'Outdoor Space', label: 'Outdoor Space (Terrace/Garden)' },
  { value: 'Balcony', label: 'Balcony with Views' },
  { value: 'Equipped Kitchen', label: 'Equipped Kitchen' },
  { value: 'Laundry Facilities', label: 'Laundry Facilities' },
  { value: 'Parking', label: 'Parking Available' },
  
];





const Facilities = [
  { value: 'TV', label: 'TV' },
  { value: 'Parking', label: 'Parking' },
  { value: 'Wifi', label: 'Wifi' },
  { value: 'Heating', label: 'Heating' },
  { value: 'Air Conditioning', label: 'Air Conditioning' },
  { value: 'Pool', label: 'Pool' },
  { value: 'Garden View', label: 'Garden View' },
  { value: 'Terrace', label: 'Terrace' }
];

const View = [
  { value: 'Cityscape', label: 'Cityscape' },
  { value: 'Seaview', label: 'Seaview' },
  { value: 'Mountains', label: 'Countryside' },
  { value: 'Historical Sites', label: 'Historical Sites' },
  { value: 'Garden', label: 'Wildlife' },
  { value: 'Landmarks', label: 'UsedLandmarks' }
];

const Amenities = [
  { value: 'Air conditioning', label: 'Air conditioning' },
  { value: 'Wifi', label: 'Wifi' },
  { value: 'TV', label: 'TV' },
  { value: 'Heating', label: 'Heating' },
  { value: 'Dishwasher', label: 'Dishwasher' },
  { value: 'Refrigerator', label: 'Refrigerator' },
  { value: 'Microwave', label: 'Microwave' },
  { value: 'Washing machine', label: 'Washing machine' },
  { value: 'Furniture', label: 'Furniture' }
];

const Services = [
  { value: 'Doorkeeper', label: 'Doorkeeper' },
  { value: 'Housekeeping', label: 'Housekeeping' }
];
const Kitchen = [
  { value: 'Dishwasher', label: 'Dishwasher' },
  { value: 'Refrigerator', label: 'Refrigerator' },
  { value: 'Washing Machine', label: 'Washing Machine' }
];
const SecuritySystem = [
  { value: 'Alarm Systems', label: 'Alarm Systems' },
  { value: 'Smart Home Security Systems', label: 'Smart Home Security Systems' },
  { value: 'Access Control Systems', label: 'Access Control Systems' },
  { value: 'Motion Sensor Lights', label: 'Motion Sensor Lights' },
  { value: 'Security Guards', label: 'Security Guards' },
  { value: 'Fire Detection', label: 'Fire Detection' }
];




function Riads({ onDataChange, initialState, isOpen }) {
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
    const [collapse13, setCollapse13] = useState(isOpen);
  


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







          {/* Rooms */}
          <CollapseList
            image={<img src={icon1} style={{ width: "40px" }} />}
            title="Rooms"
            open={collapse1}
            onClick={() => setCollapse1(!collapse1)}
          >
            

                  <FormField
                    
                    type="text"
                    name="rooms"
                    placeholder={t("Eg: 120 m²")}
                    value={initiallistingsData.rooms}
                    onChange={(e) => handleSelectChange("rooms", e.target.value)}
                  />



          </CollapseList>




           {/* Living Rooms */}
          <CollapseList
            image={<img src={icon2} style={{ width: "40px" }} />}
            title="Living Rooms"
            open={collapse2}
            onClick={() => setCollapse2(!collapse2)}
          >
                <FormField
                    
                    type="text"
                    name="living_rooms"
                    placeholder={t("Eg: 120 m²")}
                    value={initiallistingsData.living_rooms}
                    onChange={(e) => handleSelectChange("living_rooms", e.target.value)}
                  />

          </CollapseList>




            {/* Surface */}
          <CollapseList
            image={<img src={icon3} style={{ width: "40px" }} />}
            title="Surface"
            open={collapse3}
            onClick={() => setCollapse3(!collapse3)}
          >
            
    
    
              <FormField
                
                type="text"
                name="surface"
                placeholder={t("Eg: 120 m²")}
                value={initiallistingsData.surface}
                onChange={(e) => handleSelectChange("surface", e.target.value)}
              />
    
    
    
          </CollapseList>




            {/* Floors */}
          <CollapseList
            image={<img src={icon4} style={{ width: "40px" }} />}
            title="Floors"
            open={collapse4}
            onClick={() => setCollapse4(!collapse4)}
          >
            
    
    
              <FormField
                
                type="text"
                name="floors"
                placeholder={t("Eg: 120 m²")}
                value={initiallistingsData.floors}
                onChange={(e) => handleSelectChange("floors", e.target.value)}
              />
    
    
    
          </CollapseList>



          {/* Bedrooms */}
          <CollapseList
            image={<img src={icon5} style={{ width: "40px" }} />}
            title="Bedrooms"
            open={collapse5}
            onClick={() => setCollapse5(!collapse5)}
          >
            

                  <FormField
                    
                    type="text"
                    name="bedrooms"
                    placeholder={t("Eg: 120 m²")}
                    value={initiallistingsData.bedrooms}
                    onChange={(e) => handleSelectChange("bedrooms", e.target.value)}
                  />


          </CollapseList>





         {/* Bathrooms */}
        <CollapseList
          image={<img src={icon6} style={{ width: "40px" }} />}
          title="Bathrooms"
          open={collapse6}
          onClick={() => setCollapse6(!collapse6)}
        >
          

                <FormField
                  
                  type="text"
                  name="bathrooms"
                  placeholder={t("Eg: 120 m²")}
                  value={initiallistingsData.bathrooms}
                  onChange={(e) => handleSelectChange("bathrooms", e.target.value)}
                />


        </CollapseList>


        {/* Equipped Kitchen */}
        <CollapseList
          image={<img src={icon7} style={{ width: "40px" }} />}
          title="Equipped Kitchen"
          open={collapse7}
          onClick={() => setCollapse7(!collapse7)}
        >
          <MultSelect
            name="equipped_kitchen"
            options={Kitchen}
            value={initiallistingsData.equipped_kitchen}
            onChange={(options) => handleSelectChange("equipped_kitchen", options)}
          />
        </CollapseList>




        {/* Security System */}
        <CollapseList
          image={<img src={icon8} style={{ width: "40px" }} />}
          title="Security System"
          open={collapse8}
          onClick={() => setCollapse8(!collapse8)}
        >
          <MultSelect
            name="security_system"
            options={SecuritySystem}
            value={initiallistingsData.security_system}
            onChange={(options) => handleSelectChange("security_system", options)}
          />
        </CollapseList>




      {/* View */}
      <CollapseList
        image={<img src={icon9} style={{ width: "40px" }} />}
        title="View"
        open={collapse9}
        onClick={() => setCollapse9(!collapse9)}
      >
        <MultSelect
          name="view"
          options={View}
          value={initiallistingsData.view}
          onChange={(options) => handleSelectChange("view", options)}
        />
      </CollapseList>



       {/* Facilities */}
      <CollapseList
        image={<img src={icon10} style={{ width: "40px" }} />}
        title="Facilities"
        open={collapse10}
        onClick={() => setCollapse10(!collapse10)}
      >
        <MultSelect
          name="facilities"
          options={Facilities}
          value={initiallistingsData.facilities}
          onChange={(options) => handleSelectChange("facilities", options)}
        />
      </CollapseList>

      {/* Services */}
      <CollapseList
        image={<img src={icon11} style={{ width: "40px" }} />}
        title="Services"
        open={collapse11}
        onClick={() => setCollapse11(!collapse11)}
      >
        <MultSelect
          name="services"
          options={Services}
          value={initiallistingsData.services}
          onChange={(options) => handleSelectChange("services", options)}
        />
      </CollapseList>




      {/* Amenities */}
      <CollapseList
        image={<img src={icon12} style={{ width: "40px" }} />}
        title="Amenities"
        open={collapse12}
        onClick={() => setCollapse12(!collapse12)}
      >
        <MultSelect
          name="amenities"
          options={Amenities}
          value={initiallistingsData.amenities}
          onChange={(options) => handleSelectChange("amenities", options)}
        />
      </CollapseList>





     
      {/* More Details */}
      <CollapseList
        image={<img src={icon13} style={{ width: "40px" }} />}
        title="More Details"
        open={collapse13}
        onClick={() => setCollapse13(!collapse13)}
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

Riads.propTypes = {
  onDataChange: PropTypes.func.isRequired,
  initialState: PropTypes.object,
  isOpen: PropTypes.bool,
};

Riads.defaultProps = {
  
  isOpen: false,
};

export default Riads;
