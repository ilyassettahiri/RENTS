import { Outlet } from "react-router-dom";
import Grid from "@mui/material/Grid";
import Box from "@mui/material/Box";
import Container from "@mui/material/Container";

const imagePath = process.env.REACT_APP_IMAGE_PATH || '';
const brand = `${imagePath}/logo-ct.png`;

export { brand };

function PageLayout() {
  return (
    <Box width="100%" height="100%" minHeight="100vh" sx={{ backgroundColor: "#f8f9fa" }}>
      <Container>
        <Box
          pt={5}
          pb={2}
          display="flex"
          justifyContent="center"
          alignItems="center"
          // Logo on the login / register pages: opens the public site (it linked to "/home",
          // which isn't a page, so it just bounced back to the login)
          component="a"
          href="https://rents.ma"
        >
          <Box component="img" src={brand} alt="Rents logo" width="7rem" />
        </Box>
      </Container>

      {/* SUCCESS: Added centering parameters directly to layout grid anchor frame */}
      <Grid container justifyContent="center" alignItems="center">
        <Outlet /> 
      </Grid>
    </Box>
  );
}

export default PageLayout;