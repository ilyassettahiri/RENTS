
import PropTypes from "prop-types";

// Soft UI Dashboard PRO React components
import SoftBox from "components/SoftBox";
import { useTranslation } from 'react-i18next';
import SoftTypography from "components/SoftTypography";
import SoftInput from "components/SoftInput";

function FormField({  ...rest }) {
  return (
    <>
      <SoftBox >
        
      
        <SoftInput {...rest} />

      </SoftBox>
    </>
  );
}


export default FormField;
