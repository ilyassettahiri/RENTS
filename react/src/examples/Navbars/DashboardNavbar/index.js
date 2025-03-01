

import { useEffect, useState, useContext } from "react";
import { useTranslation } from 'react-i18next';  // Import useTranslation for language change

// react-router components
import { useNavigate } from "react-router-dom";
import SoftTypography from "components/SoftTypography";

// prop-types is a library for typechecking of props.
import PropTypes from "prop-types";
import SoftButton from "components/SoftButton";
import Alert from "@mui/material/Alert";
// @mui core components
import Badge from "@mui/material/Badge";

import AppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import IconButton from "@mui/material/IconButton";
import Menu from "@mui/material/Menu";
import Icon from "@mui/material/Icon";
import Nav from 'examples/Navbars/DashboardNavbar/nav';

import { initializeEcho } from 'utils/echo';

import  Image  from 'components/image';

// Soft UI Dashboard PRO React components
import SoftBox from "components/SoftBox";


import NotificationItem from "examples/Items/NotificationItem";

import DefaultItem from "examples/Items/DefaultItem";

import { useTextDirection, setTextDirection } from "context/useTextDirection"; // Import TextDirectionContext


const imagePath = process.env.REACT_APP_IMAGE_PATH || '';

// Define the dynamic path for the image
const team1 = `${imagePath}/team-1.jpg`;

export {
  team1
};


// Custom styles for DashboardNavbar
import {
 
  navbarContainer,
  navbarRow,
  navbarIconButton,
  navbarMobileMenu,
} from "examples/Navbars/DashboardNavbar/styles";

// Soft UI Dashboard PRO React context
import {
  setMiniSidenav,
  AuthContext,
  useSoftUIController,
  

} from "context";


// Images
 
 

export function DashboardNavbar({  userDetails }) {
  
  const authContext = useContext(AuthContext);
  const { t, i18n } = useTranslation(); 
 
  const [controller, dispatch] = useSoftUIController();
  const { miniSidenav, } = controller;
  const [openMenu, setOpenMenu] = useState(false);

  const [navOpen, setNavOpen] = useState(false); 
  const [unreadCount, setUnreadCount] = useState(0); // State to track unread notifications count

  const [openLanguage, setOpenLanguage] = useState(false);

  const navigate = useNavigate();


  // Access text direction context
  const { state: textDirectionState, dispatch: textDirectionDispatch } = useTextDirection();
  const { textDirection } = textDirectionState;

  const [notifications, setNotifications] = useState([]); // Store notifications

  const isDashboard = location.pathname === "/dashboard" || location.pathname === "/";

  const shouldShowButton = isDashboard; // Show button only on /dashboard



    useEffect(() => {
        if (!userDetails || !userDetails.userId) {
            
            return; // Skip execution if userId is not yet available
        }

        const echo = initializeEcho(); // Initialize Echo if authToken exists
        if (!echo) {
            console.log('Echo not initialized due to missing auth token.');
            return; // Exit if Echo initialization fails
        }

        

        const channel = echo.private(`reservations.${userDetails.userId}`);

        // Listen for .reservation.placed event
        channel.listen('.reservation.placed', (event) => {
            console.log('New reservation placed:', event);

            setNotifications((prev) => [
              ...prev,
              {
                id: event.reservation.id, // Unique ID for the notification
                customerName: event.reservation.name,
                thumb: event.reservation.listings_thumb,
                createdAt: event.reservation.created_at,
              },
            ]);

            setUnreadCount((prev) => prev + 1); // Increment unread notifications count
        });

        channel.error((err) => {
            console.error('Channel error:', err);
        });

        // Cleanup on component unmount
        return () => {
            channel.stopListening('.reservation.placed');
            console.log(`Stopped listening for reservations on: reservations.${userDetails.userId}`);
        };
    }, [userDetails]); // Re-run when userDetails changes



  




  const clickAddHandler = () => {
    navigate("/listing/create-listing");
  };

  const handleMiniSidenav = () => setMiniSidenav(dispatch, !miniSidenav);

  const handleOpenMenu = (event) => setOpenMenu(event.currentTarget);
  const handleCloseMenu = () => {
    setOpenMenu(false);
    setUnreadCount(0); 
  };


  const handleNavOpen = () => setNavOpen(true);  // Set navOpen to true to open the Nav
  const handleCloseNav = () => setNavOpen(false);  // Set navOpen to false to close the Nav


  const handleOpenLanguage = (event) => setOpenLanguage(event.currentTarget);
  const handleCloseLanguage = () => setOpenLanguage(false);

  const changeLanguageDirection = (language, direction) => {
    i18n.changeLanguage(language);  // Change the language
    setTextDirection(textDirectionDispatch, direction);  // Change the text direction
    document.body.setAttribute('dir', direction);  // Set the direction attribute on the body
    handleCloseLanguage(); // Close language menu after selecting a language
  };

  // Render the notifications menu
  
  const renderMenu = () => (
    <Menu
      anchorEl={openMenu}
      anchorReference={null}
      anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
      open={Boolean(openMenu)}
      onClose={handleCloseMenu}

      PaperProps={{
        sx: {
          width: "300px", // Adjust this value to make the menu bigger
        },
      }}
    >
      {notifications.length > 0 ? (
        notifications.map((notification) => (
          <NotificationItem
            key={notification.id}
            image={notification.thumb}
            title={["Reservation from", notification.customerName]}
            date={notification.createdAt}
            onClick={handleCloseMenu}
          />
        ))
      ) : (
        <> </>
      )}
    </Menu>
  );



  const renderLanguage = () => (
    <Menu
      anchorEl={openLanguage}
      anchorReference={null}
      anchorOrigin={{
        vertical: "bottom",
        horizontal: "left",
      }}
      open={Boolean(openLanguage)}
      onClose={handleCloseLanguage}

      PaperProps={{
        sx: {
          width: "250px", // Adjust this value to make the menu bigger
        },
      }}
    >
      <DefaultItem
        countryCode="GB"
        title="English"
        onClick={() => changeLanguageDirection("en", "ltr")}
      />
      <DefaultItem
        countryCode="SA"
        title="Arabic"
        onClick={() => changeLanguageDirection("ar", "rtl")}
      />
      <DefaultItem
        countryCode="FR"
        title="French"
        onClick={() => changeLanguageDirection("fr", "ltr")}
      />
    </Menu>
  );

  return (


    <>


          {/*  */}
          {userDetails.emailVerified === null && (
            <Alert
              severity="warning"
              
            >
              <SoftTypography variant="button" color="dark" fontWeight="regular" >
                Your email is not verified. Please check your inbox.
              </SoftTypography>
              <a
                href="https://rents.ma/verification"
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  marginLeft: '16px',
                  color: '#1976d2', 
                  fontSize: '15px'
                  
                }}
              >
                {t("Verify now")}
              </a>
            </Alert>
          )}
          
          

          <AppBar
            position="static"
            color="inherit"
            sx={{ my:3 }}
          >
            <Toolbar sx={(theme) => navbarContainer(theme)}>


                <SoftBox/>
                
              
                <SoftBox sx={(theme) => navbarRow(theme,  'false' )} >
                  <SoftBox pr={1}/>
                    
                  
                  <SoftBox display="flex" gap={1} >
                    
                      
                      {shouldShowButton && (


                          <SoftBox mr={2}>
                                        <SoftButton    variant="gradient" type="submit" onClick={clickAddHandler} color="info">

                                        
                                            
                                            {t("Create Listing")}

                                        </SoftButton>
                          </SoftBox>

                      )}

                    
                    <IconButton
                      size="large"
                      color="inherit"
                      sx={navbarMobileMenu}
                      onClick={handleMiniSidenav}
                    >
                      <Icon >
                        {miniSidenav ? "menu_open" : "menu"}
                      </Icon>
                    </IconButton>



                    <IconButton
                      size="large"
                      color="inherit"
                      sx={navbarIconButton}
                      aria-controls="language-menu"
                      aria-haspopup="true"
                      variant="contained"
                      onClick={handleOpenLanguage}
                    >
                      <Icon >language</Icon>
                    </IconButton>


                    {renderLanguage()}


                    <Badge
                      badgeContent={unreadCount}
                      color="error"
                      overlap="circular"
                      sx={{
                        "& .MuiBadge-badge": {
                          fontSize: "0.75rem",
                          height: "20px",
                          minWidth: "20px",
                        },
                      }}
                    >
                    
                        <IconButton
                          size="large"
                          color="inherit"
                          sx={navbarIconButton}
                          aria-controls="notification-menu"
                          aria-haspopup="true"
                          variant="contained"
                          onClick={handleOpenMenu}
                        >
                          <Icon >notifications</Icon>
                        </IconButton>


                    </Badge>

                    <IconButton
                      size="large"
                      color="inherit"
                      sx={navbarIconButton}
                      onClick={handleNavOpen} 
                    >


                      

                        <Image
                            src={`${process.env.REACT_APP_IMAGE_BASE_URL}${userDetails.image}`}

                          
                            ratio="1/1"

                            sx={{ width: 40, height: 40,  borderRadius: '50px' }}
                            
                        />

                    </IconButton>
                    <Nav open={navOpen} onClose={handleCloseNav} userDetails={userDetails}/>


                    {renderMenu()}
                  </SoftBox>
                </SoftBox>
              
            </Toolbar>

            
          </AppBar>


    </>

  );
}



// Typechecking props for the DashboardNavbar
DashboardNavbar.propTypes = {
  
  
  userDetails: PropTypes.shape({
    name: PropTypes.string,
    email: PropTypes.string,
    userId: PropTypes.number,

    image: PropTypes.string,
    emailVerified: PropTypes.string,

  }).isRequired,
};

export default DashboardNavbar;