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
const icon1 = `${imagePath}/categoryicons/services/language.svg`;
const icon2 = `${imagePath}/categoryicons/services/experience.svg`;
const icon3 = `${imagePath}/categoryicons/services/response_time.svg`;
const icon4 = `${imagePath}/categoryicons/services/package.svg`;
const icon5 = `${imagePath}/categoryicons/services/revisions.svg`;
const icon6 = `${imagePath}/categoryicons/services/level.svg`;
const icon7 = `${imagePath}/categoryicons/services/orders_queue.svg`;
const icon8 = `${imagePath}/categoryicons/services/type.svg`;
const icon9 = `${imagePath}/categoryicons/services/repeat_hire_rate.svg`;
const icon10 = `${imagePath}/categoryicons/services/education.svg`;
const icon11 = `${imagePath}/categoryicons/services/on_time.svg`;
const icon12 = `${imagePath}/categoryicons/services/delivery_time.svg`;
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
  icon12,
  icon30
};



const MoreDetails = [
  { value: 'Rental Manager', label: 'Rental Manager' },
  
  { value: 'Compliance Officer', label: 'Compliance Officer' },
  { value: 'Training Coordinator', label: 'Training Coordinator' }
];




const ServicesLanguages = [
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













function Services({ onDataChange, initialState, isOpen }) {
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
  const [collapse30, setCollapse30] = useState(isOpen);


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
        title="Type"
        open={collapse1}
        onClick={() => setCollapse1(!collapse1)}
      >



        


          <FormField
            
            type="text"
            name="type"
            placeholder={t("Eg: Consulting")}
            value={initiallistingsData.type}
            onChange={(e) => handleSelectChange("type", e.target.value)}
          />






      </CollapseList>



      <CollapseList
        image={<img src={icon2} style={{ width: '40px' }} />}
        title="Experience"
        open={collapse2}
        onClick={() => setCollapse2(!collapse2)}
      >
        



          <FormField
            
            type="text"
            name="experience"
            placeholder={t("Eg: 10 years")}
            value={initiallistingsData.experience}
            onChange={(e) => handleSelectChange("experience", e.target.value)}
          />



      </CollapseList>




      <CollapseList
        image={<img src={icon3} style={{ width: '40px' }} />}
        title="Education"
        open={collapse3}
        onClick={() => setCollapse3(!collapse3)}
      >
        



          <FormField
            
            type="text"
            name="education"
            placeholder={t("Eg: 10 years")}
            value={initiallistingsData.education}
            onChange={(e) => handleSelectChange("education", e.target.value)}
          />



      </CollapseList>






      <CollapseList
        image={<img src={icon4} style={{ width: '40px' }} />}
        title="Package"
        open={collapse4}
        onClick={() => setCollapse4(!collapse4)}
      >
        



          <FormField
            
            type="text"
            name="package"
            placeholder={t("Eg: 10 years")}
            value={initiallistingsData.package}
            onChange={(e) => handleSelectChange("package", e.target.value)}
          />



      </CollapseList>





      <CollapseList
        image={<img src={icon5} style={{ width: '40px' }} />}
        title="Delivery Time"
        open={collapse5}
        onClick={() => setCollapse5(!collapse5)}
      >
        


          <FormField
            
            type="text"
            name="delivery_time"
            placeholder={t("Eg: 3 days")}
            value={initiallistingsData.delivery_time}
            onChange={(e) => handleSelectChange("delivery_time", e.target.value)}
          />



      </CollapseList>




      <CollapseList
        image={<img src={icon6} style={{ width: '40px' }} />}
        title="Certification"
        open={collapse6}
        onClick={() => setCollapse6(!collapse6)}
      >
        


          <FormField
            
            type="text"
            name="certification"
            placeholder={t("Eg: 3 days")}
            value={initiallistingsData.certification}
            onChange={(e) => handleSelectChange("certification", e.target.value)}
          />



      </CollapseList>



      <CollapseList
        image={<img src={icon7} style={{ width: '40px' }} />}
        title="Language"
        open={collapse7}
        onClick={() => setCollapse7(!collapse7)}
      >
        <MultSelect
          name="language"
          options={ServicesLanguages}
          value={initiallistingsData.language}
          onChange={(options) => handleSelectChange("language", options)}
        />
      </CollapseList>



      <CollapseList
        image={<img src={icon8} style={{ width: '40px' }} />}
        title="Availability"
        open={collapse8}
        onClick={() => setCollapse8(!collapse8)}
      >
        


          <FormField
            
            type="text"
            name="availability"
            placeholder={t("Eg: 3 days")}
            value={initiallistingsData.availability}
            onChange={(e) => handleSelectChange("availability", e.target.value)}
          />



      </CollapseList>





      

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

Services.propTypes = {
  onDataChange: PropTypes.func.isRequired,
  initialState: PropTypes.object,
  isOpen: PropTypes.bool,
};

Services.defaultProps = {
 
  isOpen: false,
};

export default Services;
