
import { useEffect } from "react";

// react-router-dom components
import { useLocation } from "react-router-dom";
import {  NavLink } from "react-router-dom";


import Grid from "@mui/material/Grid";

// @mui material components
import Container from "@mui/material/Container";

// prop-types is a library for typechecking of props.
import PropTypes from "prop-types";

// Soft UI Dashboard PRO React components
import SoftBox from "components/SoftBox";

// Soft UI Dashboard PRO React context
import { useSoftUIController, setLayout } from "context";

const imagePath = process.env.REACT_APP_IMAGE_PATH || '';

// Define the dynamic path for the image
const brand = `${imagePath}/logo-ct.png`;

export {
  brand
};



function PageLayout({width=6, children }) {
  const [, dispatch] = useSoftUIController();
  const { pathname } = useLocation();

  useEffect(() => {
    setLayout(dispatch, "page");
  }, [pathname]);

  return (
    <SoftBox
      width="100%"
      height="100%"
      
      
     
    >
      



        <Container>
            <SoftBox
            
              mt={5}
              mb={2}
            
              display="flex"
              justifyContent="center"
              alignItems="center"
              component={NavLink} to="/home"
             
              
            >
              
                
                
                <SoftBox component="img" src={brand} alt="Rents" width="6rem" />
                
                
            
            
            
            </SoftBox>




      


      
        </Container>


      
        <Grid container>




          <Grid item xs={11} sm={10} md={8} lg={8} xl={width} sx={{ m: 3, mx: "auto" }}>
            
              
              {children}
            
          </Grid>




        </Grid>

      
    </SoftBox>
  );
}


// Typechecking props for the PageLayout
PageLayout.propTypes = {
    width: PropTypes.number,
  
  children: PropTypes.node.isRequired,
};

export default PageLayout;
