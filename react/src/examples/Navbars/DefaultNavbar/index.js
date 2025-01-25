


// react-router components
import { Link } from "react-router-dom";
import {  NavLink } from "react-router-dom";



// @mui material components
import Container from "@mui/material/Container";

// Soft UI Dashboard PRO React components
import SoftBox from "components/SoftBox";



const imagePath = process.env.REACT_APP_IMAGE_PATH || '';

// Define the dynamic path for the image
const brand = `${imagePath}/logo-ct.png`;

export {
  brand
};


function DefaultNavbar() {
  

  return (
    <Container>
      <SoftBox
       
        mt={5}
        mb={2}
       
        display="flex"
        justifyContent="center"
        alignItems="center"
       
        zIndex={3}
        
      >
        <SoftBox component={Link} to="/"  lineHeight={1}>
          
          <SoftBox component={NavLink} to="/home" display="flex" alignItems="center">
          {brand && <SoftBox component="img" src={brand} alt="Rents" width="6rem" />}
          
          </SoftBox> 
        </SoftBox>
       
       
      </SoftBox>




      


      
    </Container>
  );
}



export default DefaultNavbar;
