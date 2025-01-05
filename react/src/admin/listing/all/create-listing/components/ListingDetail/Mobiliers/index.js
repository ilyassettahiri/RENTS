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
const icon1 = `${imagePath}/categoryicons/mobiliers/brand.svg`;
const icon2 = `${imagePath}/categoryicons/mobiliers/equipement_pour_evenements.svg`;
const icon3 = `${imagePath}/categoryicons/mobiliers/festive_decorations.svg`;
const icon4 = `${imagePath}/categoryicons/mobiliers/light_decorations.svg`;
const icon5 = `${imagePath}/categoryicons/mobiliers/material.svg`;
const icon6 = `${imagePath}/categoryicons/mobiliers/mobilier_et_decoration.svg`;
const icon7 = `${imagePath}/categoryicons/mobiliers/other_equipment.svg`;
const icon8 = `${imagePath}/categoryicons/mobiliers/plant_decorations.svg`;
const icon9 = `${imagePath}/categoryicons/mobiliers/shape.svg`;
const icon10 = `${imagePath}/categoryicons/mobiliers/size.svg`;
const icon11 = `${imagePath}/categoryicons/mobiliers/theme.svg`;
const icon12 = `${imagePath}/categoryicons/mobiliers/weight.svg`;
const icon30 = `${imagePath}/categoryicons/cars/more_details.svg`;
const icon14 = `${imagePath}/categoryicons/furnitures/cruise_capacity.svg`;
const icon15 = `${imagePath}/categoryicons/apartments/service.svg`;
const icon16 = `${imagePath}/categoryicons/apartments/kitchen.svg`;
const icon17 = `${imagePath}/categoryicons/riads/view.svg`;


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
  icon14,
  icon15,
  icon16,
  icon17
};


const MoreDetails = [
  { value: 'Pet-friendly', label: 'Pet-friendly' },
  { value: 'Family-friendly', label: 'Family-friendly' },
  { value: 'Live Music', label: 'Live Music' },
  { value: 'Outdoor Seating', label: 'Outdoor Seating' },
  { value: 'Kids Play Area', label: 'Kids Play Area' },
  { value: 'Smoking Area', label: 'Smoking Area' },
];



const MobilierMaterial = [
  { value: 'Indoor', label: 'Indoor' },
  { value: 'Outdoor', label: 'Outdoor' },
  { value: 'Private Dining', label: 'Private Dining' },
  { value: 'Rooftop', label: 'Rooftop' },
  { value: 'Garden', label: 'Garden' },
];

const MobilierPlant = [
  { value: 'Cozy', label: 'Cozy' },
  { value: 'Modern', label: 'Modern' },
  { value: 'Elegant', label: 'Elegant' },
  { value: 'Minimalist', label: 'Minimalist' },
  { value: 'Rustic', label: 'Rustic' }

];
const MobilierLight = [
  { value: 'Delivery', label: 'Delivery' },
  { value: 'Takeaway', label: 'Takeaway' },
  { value: 'Catering', label: 'Catering' },
  { value: 'Dine-in', label: 'Dine-in' },
  { value: 'Buffet', label: 'Buffet' }
];

const MobilierOther = [
  { value: 'Parking', label: 'Parking' },
  { value: 'WiFi', label: 'WiFi' },
  { value: 'Wheelchair Accessible', label: 'Wheelchair Accessible' },
  { value: 'Pet Allowed', label: 'Pet Allowed' },
  { value: 'Reservation Required', label: 'Reservation Required' }
];

function Mobiliers({ onDataChange, initialState, isOpen }) {

  const [initiallistingsData, setInitiallistingsData] = useState(initialState);
  
  const [collapse1, setCollapse1] = useState(isOpen);
  const [collapse2, setCollapse2] = useState(isOpen);
  const [collapse3, setCollapse3] = useState(isOpen);
  const [collapse4, setCollapse4] = useState(isOpen);
  const [collapse5, setCollapse5] = useState(isOpen);
  const [collapse6, setCollapse6] = useState(isOpen);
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
        image={<img src={icon16} style={{ width: '40px' }} />}
        title="Cuisine Type"
        open={collapse2}
        onClick={() => setCollapse2(!collapse2)}
      >
       

          <FormField
            
            type="text"
            name="theme"
            placeholder="Ex: Italian - Japanese - Moroccan  - Indian"
            value={initiallistingsData.theme}
            onChange={(e) => handleSelectChange("theme", e.target.value)}
          />




      </CollapseList>

      <CollapseList
        image={<img src={icon17} style={{ width: '40px' }} />}
        title="Dining Options"
        open={collapse1}
        onClick={() => setCollapse1(!collapse1)}
      >
        <MultSelect
          name="material"
          options={MobilierMaterial}
          value={initiallistingsData.material}
          onChange={(options) => handleSelectChange("material", options)}
        />
      </CollapseList>

      <CollapseList
        image={<img src={icon3} style={{ width: '40px' }} />}
        title="Ambiance"
        open={collapse3}
        onClick={() => setCollapse3(!collapse3)}
      >
        <MultSelect
          name="plantDecorations"
          options={MobilierPlant}
          value={initiallistingsData.plantDecorations}
          onChange={(options) => handleSelectChange("plantDecorations", options)}
        />
      </CollapseList>
      <CollapseList
        image={<img src={icon15} style={{ width: '40px' }} />}
        title="Services"
        open={collapse4}
        onClick={() => setCollapse4(!collapse4)}
      >
        <MultSelect
          name="lightDecorations"
          options={MobilierLight}
          value={initiallistingsData.lightDecorations}
          onChange={(options) => handleSelectChange("lightDecorations", options)}
        />
      </CollapseList>

      <CollapseList
        image={<img src={icon14} style={{ width: '40px' }} />}
        title="Table Capacity"
        open={collapse5}
        onClick={() => setCollapse5(!collapse5)}
      >
        





          <FormField
            
            type="text"
            name="festiveDecorations"
            placeholder="Enter Table Capacity (Number of People)"
            value={initiallistingsData.festiveDecorations}
            onChange={(e) => handleSelectChange("festiveDecorations", e.target.value)}
          />



      </CollapseList>
      <CollapseList
        image={<img src={icon7} style={{ width: '40px' }} />}
        title="Facilities"
        open={collapse6}
        onClick={() => setCollapse6(!collapse6)}
      >
        <MultSelect
          name="otherEquipment"
          options={MobilierOther}
          value={initiallistingsData.otherEquipment}
          onChange={(options) => handleSelectChange("otherEquipment", options)}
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


Mobiliers.propTypes = {
  onDataChange: PropTypes.func.isRequired,
  initialState: PropTypes.object,
  isOpen: PropTypes.bool,
};

Mobiliers.defaultProps = {
 
  isOpen: false,
};

export default Mobiliers;
