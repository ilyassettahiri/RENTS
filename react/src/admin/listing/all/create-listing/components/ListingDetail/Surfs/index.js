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
const icon1 = `${imagePath}/categoryicons/surfs/surf_board_size.svg`;
const icon2 = `${imagePath}/categoryicons/surfs/surf_board_types.svg`;
const icon3 = `${imagePath}/categoryicons/surfs/surf_category.svg`;
const icon4 = `${imagePath}/categoryicons/surfs/surf_equipment.svg`;
const icon5 = `${imagePath}/categoryicons/surfs/wetsuits.svg`;
const icon6 = `${imagePath}/categoryicons/cars/more_details.svg`;
const icon7 = `${imagePath}/categoryicons/surfs/surf_board_types.svg`;
const icon8 = `${imagePath}/categoryicons/surfs/surf_category.svg`;
const icon9 = `${imagePath}/categoryicons/surfs/surf_equipment.svg`;
const icon10 = `${imagePath}/categoryicons/surfs/wetsuits.svg`;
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
  { value: 'fin setup', label: 'Fin Setup' },
  { value: 'leash', label: 'Leash' },
  { value: 'board bag', label: 'Board Bag' },
  { value: 'wax', label: 'Wax' },
  { value: 'surfboard repair kit', label: 'Surfboard Repair Kit' },
  { value: 'surfboard traction pad', label: 'Surfboard Traction Pad' },
  { value: 'surfboard straps', label: 'Surfboard Straps' },
  { value: 'swim fins', label: 'Swim Fins' },
  { value: 'sunscreen', label: 'Sunscreen' },
  { value: 'surf hat', label: 'Surf Hat' },
  { value: 'surf watch', label: 'Surf Watch' },
  { value: 'water camera', label: 'Water Camera' },

];


const surfCategory = [
  { value: 'Traditional Surfing', label: 'Traditional Surfing' },
  { value: 'Kite Surfing', label: 'Kite Surfing' },
  { value: 'Bodyboarding', label: 'Bodyboarding' },
  { value: 'Stand-up Paddleboarding (SUP)', label: 'Stand-up Paddleboarding (SUP)' },
  { value: 'Tow-in Surfing', label: 'Tow-in Surfing' }
];
const surfTypes = [
  { value: 'Shortboard', label: 'Shortboard' },
  { value: 'Longboard', label: 'Longboard' },
  { value: 'Fish', label: 'Fish' },
  { value: 'Funboard', label: 'Funboard' },
  { value: 'Gun', label: 'Gun' },
  { value: 'Mini Malibu', label: 'Mini Malibu' },
  { value: 'Soft-Top', label: 'Soft-Top' }
];
const surfingSize = [
  { value: 'Short (1.8 meters)', label: 'Short (1.8 meters)' },
  { value: 'Medium (1.8 to 2.4 meters)', label: 'Medium (1.8 to 2.4 meters)' },
  { value: 'Long (2.4+ meters)', label: 'Long (2.4+ meters)' }
];
const surfWetsuits = [
  { value: 'Full Suit', label: 'Full Suit' },
  { value: 'Spring Suit', label: 'Spring Suit' },
  { value: 'Long John', label: 'Long John' },
  { value: 'Shorty', label: 'Shorty' },
  { value: 'Rash Guard', label: 'Rash Guard' },
  { value: 'Neoprene Top', label: 'Neoprene Top' },
  { value: 'Booties', label: 'Booties' },
  { value: 'Gloves', label: 'Gloves' },
  { value: 'Hood', label: 'Hood' }
];
const surfOther = [
  { value: 'Stand-Up Paddleboard', label: 'Stand-Up Paddleboard' },
  { value: 'Surf Board Kite', label: 'Surf Board Kite' }
];

export const Includes = [
  { value: 'Fins Included', label: 'Fins Included' },
  { value: 'Leash Included', label: 'Leash Included' },
  { value: 'Board Bag/Sleeve', label: 'Board Bag/Sleeve' },
  { value: 'Paddle Included', label: 'Paddle Included' },
  { value: 'Kite Bar Included', label: 'Kite Bar Included' },
  { value: 'Pump Included', label: 'Pump Included' },
  { value: 'Safety Harness Included', label: 'Safety Harness Included' },
  { value: 'Surf Wax', label: 'Surf Wax' },
];

export const Condition = [
  { value: 'Brand New', label: 'Brand New' },
  { value: 'Excellent Condition', label: 'Excellent Condition (No Repairs)' },
  { value: 'Good Condition', label: 'Good Condition (Minor Cosmetic Wear)' },
  { value: 'Repaired', label: 'Repaired (Fully Watertight)' },
  { value: 'Well Used', label: 'Well Used (Budget/School Gear)' },
];

export const Accessories = [
  { value: 'Soft Roof Racks (for rental cars)', label: 'Soft Roof Racks (for rental cars)' },
  { value: 'Neoprene Booties', label: 'Neoprene Booties' },
  { value: 'Surf Hood / Cap', label: 'Surf Hood / Cap' },
  { value: 'Changing Mat / Towel Poncho', label: 'Changing Mat / Towel Poncho' },
  { value: 'Waterproof Key Pouch', label: 'Waterproof Key Pouch' },
  { value: 'GoPro Mouth/Board Mount', label: 'GoPro Mouth/Board Mount' },
  { value: 'Impact Vest', label: 'Impact Vest' },
  { value: 'Fins Key & Spare Screws', label: 'Fins Key & Spare Screws' },
];


function Surfs({ onDataChange, initialState, isOpen }) {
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
            placeholder={t("Eg: Longboard")}
            value={initiallistingsData.brand}
            onChange={(e) => handleSelectChange("brand", e.target.value)}
          />





      </CollapseList>




      <CollapseList
        image={<img src={icon2} style={{ width: '40px' }} />}
        title="Type"
        open={collapse2}
        onClick={() => setCollapse2(!collapse2)}
      >
        


          <FormField
            
            type="text"
            name="type"
            placeholder={t("Eg: Shortboard")}
            value={initiallistingsData.type}
            onChange={(e) => handleSelectChange("type", e.target.value)}
          />





      </CollapseList>



      <CollapseList
        image={<img src={icon3} style={{ width: '40px' }} />}
        title="Board Type"
        open={collapse3}
        onClick={() => setCollapse3(!collapse3)}
      >
        



          <FormField
            
            type="text"
            name="board_type"
            placeholder={t("Eg: 6.5 ft")}
            value={initiallistingsData.board_type}
            onChange={(e) => handleSelectChange("board_type", e.target.value)}
          />




      </CollapseList>



      <CollapseList
        image={<img src={icon4} style={{ width: '40px' }} />}
        title="Board Size"
        open={collapse4}
        onClick={() => setCollapse4(!collapse4)}
      >
        



          <FormField
            
            type="text"
            name="board_size"
            placeholder={t("Eg: 6.5 ft")}
            value={initiallistingsData.board_size}
            onChange={(e) => handleSelectChange("board_size", e.target.value)}
          />




      </CollapseList>





      <CollapseList
        image={<img src={icon5} style={{ width: '40px' }} />}
        title="Volume"
        open={collapse5}
        onClick={() => setCollapse5(!collapse5)}
      >
        



          <FormField
            
            type="text"
            name="volume"
            placeholder={t("Eg: 6.5 ft")}
            value={initiallistingsData.volume}
            onChange={(e) => handleSelectChange("volume", e.target.value)}
          />




      </CollapseList>




      <CollapseList
        image={<img src={icon6} style={{ width: '40px' }} />}
        title="Fin System"
        open={collapse6}
        onClick={() => setCollapse6(!collapse6)}
      >
        



          <FormField
            
            type="text"
            name="fin_system"
            placeholder={t("Eg: 6.5 ft")}
            value={initiallistingsData.fin_system}
            onChange={(e) => handleSelectChange("fin_system", e.target.value)}
          />




      </CollapseList>





      <CollapseList
        image={<img src={icon7} style={{ width: '40px' }} />}
        title="Wetsuit"
        open={collapse7}
        onClick={() => setCollapse7(!collapse7)}
      >
        <MultSelect
          name="wetsuit"
          options={surfWetsuits}
          value={initiallistingsData.wetsuit}
          onChange={(options) => handleSelectChange("wetsuit", options)}
        />
      </CollapseList>



      <CollapseList
        image={<img src={icon8} style={{ width: '40px' }} />}
        title="Accessories"
        open={collapse8}
        onClick={() => setCollapse8(!collapse8)}
      >
        <MultSelect
          name="accessories"
          options={Accessories}
          value={initiallistingsData.accessories}
          onChange={(options) => handleSelectChange("accessories", options)}
        />
      </CollapseList>



      <CollapseList
        image={<img src={icon9} style={{ width: '40px' }} />}
        title="Condition"
        open={collapse9}
        onClick={() => setCollapse9(!collapse9)}
      >
        <OneSelect
          name="condition"
          options={Condition}
          value={initiallistingsData.condition}
          onChange={(option) => handleSelectChange("condition", option.value)}
        />
      </CollapseList>



      <CollapseList
        image={<img src={icon10} style={{ width: '40px' }} />}
        title="includes"
        open={collapse10}
        onClick={() => setCollapse10(!collapse10)}
      >
        <MultSelect
          name="includes"
          options={Includes}
          value={initiallistingsData.includes}
          onChange={(options) => handleSelectChange("includes", options)}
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

Surfs.propTypes = {
  onDataChange: PropTypes.func.isRequired,
  initialState: PropTypes.object,
  isOpen: PropTypes.bool,
};

Surfs.defaultProps = {
  
  isOpen: false,
};

export default Surfs;
