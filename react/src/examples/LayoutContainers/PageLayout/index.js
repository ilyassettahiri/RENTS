

// react-router-dom components
import {  NavLink } from "react-router-dom";


import Grid from "@mui/material/Grid";
import Box from "@mui/material/Box";

// @mui material components
import Container from "@mui/material/Container";
import { Outlet } from 'react-router-dom';

// prop-types is a library for typechecking of props.
import PropTypes from "prop-types";


const imagePath = process.env.REACT_APP_IMAGE_PATH || '';

// Define the dynamic path for the image
const brand = `${imagePath}/logo-ct.png`;

export {
  brand
};



function PageLayout() {


  

  return (
    <Box
      width="100%"
      height="100%"
      
      
     
    >
      



        <Container>
            <Box
            
              mt={4}
              mb={4}
            
              display="flex"
              justifyContent="center"
              alignItems="center"
              component={NavLink} to="/home"
             
              
            >
              
                
                
                <Box component="img" src={brand} alt="Rents" width="6rem" />
                
                
            
            
            
            </Box>




      


      
        </Container>


      
        <Grid container>




          
            
              
            <Outlet /> 
            
          




        </Grid>

      
    </Box>
  );
}


// Typechecking props for the PageLayout
PageLayout.propTypes = {
    width: PropTypes.number,
  
  
};

export default PageLayout;