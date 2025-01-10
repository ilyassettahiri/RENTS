

import { useEffect, useState, useContext } from "react";
import { useTranslation } from 'react-i18next';  // Import useTranslation for language change

// react-router components
import { useLocation, Link, useNavigate } from "react-router-dom";

// prop-types is a library for typechecking of props.
import PropTypes from "prop-types";
import SoftButton from "components/SoftButton";
import Alert from "@mui/material/Alert";
import Button from '@mui/material/Button';
// @mui core components
import Badge from "@mui/material/Badge";

import AppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import IconButton from "@mui/material/IconButton";
import Menu from "@mui/material/Menu";
import Icon from "@mui/material/Icon";
import SoftAvatar from "components/SoftAvatar";
import Nav from 'examples/Navbars/DashboardNavbar/nav';

import { initializeEcho } from 'utils/echo';

import  Image  from 'components/image';

// Soft UI Dashboard PRO React components
import SoftBox from "components/SoftBox";

import SoftTypography from "components/SoftTypography";
import SoftInput from "components/SoftInput";

// Soft UI Dashboard PRO React example components
import Breadcrumbs from "examples/Breadcrumbs";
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
  navbar,
  navbarContainer,
  navbarRow,
  navbarIconButton,
  navbarDesktopMenu,
  navbarMobileMenu,
} from "examples/Navbars/DashboardNavbar/styles";

// Soft UI Dashboard PRO React context
import {
  setMiniSidenav,
  AuthContext,
  useSoftUIController,
  setTransparentNavbar,

} from "context";


// Images
 
 

function DashboardNavbar({ absolute, light, isMini, userDetails }) {
  
  const authContext = useContext(AuthContext);
  const { t, i18n } = useTranslation(); 
  const [navbarType, setNavbarType] = useState();
  const [controller, dispatch] = useSoftUIController();
  const { miniSidenav, transparentNavbar, fixedNavbar,   } = controller;
  const [openMenu, setOpenMenu] = useState(false);

  const [navOpen, setNavOpen] = useState(false); 
  const [unreadCount, setUnreadCount] = useState(0); // State to track unread notifications count

  const [openLanguage, setOpenLanguage] = useState(false);

  const navigate = useNavigate();

  const route = useLocation().pathname.split("/").slice(1);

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



  useEffect(() => {
    if (fixedNavbar) {
      setNavbarType("sticky");
    } else {
      setNavbarType("static");
    }

    function handleTransparentNavbar() {

      setTransparentNavbar(dispatch, (fixedNavbar && window.scrollY === 0) || !fixedNavbar);
    }

    window.addEventListener("scroll", handleTransparentNavbar);
    handleTransparentNavbar();

    return () => window.removeEventListener("scroll", handleTransparentNavbar);
  }, [dispatch, fixedNavbar]);






  useEffect(() => {
    // settings the navbar type
    if (fixedNavbar) {
      setNavbarType("sticky");
    } else {
      setNavbarType("static");
    }

    // A function that sets the transparent state of the navbar.
    function handleTransparentNavbar() {

      setTransparentNavbar(dispatch, (fixedNavbar && window.scrollY === 0) || !fixedNavbar);
    }

    /** 
     The event listener that's calling the handleTransparentNavbar function when 
     scrolling the window.
    */
    window.addEventListener("scroll", handleTransparentNavbar);

    // Call the handleTransparentNavbar function to set the state with the initial value.
    handleTransparentNavbar();

    // Remove event listener on cleanup
    return () => window.removeEventListener("scroll", handleTransparentNavbar);
  }, [dispatch, fixedNavbar]);


  const clickAddHandler = () => {
    navigate("/listing/create-listing");
  };

  const handleMiniSidenav = () => setMiniSidenav(dispatch, !miniSidenav);

  const handleOpenMenu = (event) => setOpenMenu(event.currentTarget);
  const handleCloseMenu = () => {
    setOpenMenu(false);
    setUnreadCount(0); // Reset unread count when menu is opened
    navigate("/reservation/upcoming");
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
        <NotificationItem
          image="/logo/admin.jpg"
          title={["No new notifications"]}
          date=""
          onClick={handleCloseMenu}
        />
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


          {/* Alert for unverified email */}
          {userDetails.emailVerified === null && (
            <Alert
              severity="warning"
              sx={{ position: "fixed", top: 0, width: "100%", zIndex: 2000 }}
              action={
                <SoftButton sx={{ py: 1.5 }}  variant="gradient" color="info" size="small" 
            
                onClick={() => window.location.href = "https://rents.ma/en/verification"}


                  
                >
                        {t("Verify Now")}

                  </SoftButton>
              }
            >
              Your email is not verified. Please check your inbox.
            </Alert>
          
          )}

          <AppBar
            position={absolute ? "absolute" : navbarType}
            color="inherit"
            sx={(theme) => navbar(theme, { transparentNavbar, absolute, light })}
          >
            <Toolbar sx={(theme) => navbarContainer(theme)}>


                <SoftBox/>
                
              {isMini ? null : (
                <SoftBox sx={(theme) => navbarRow(theme, { isMini })} >
                  <SoftBox pr={1}/>
                    
                  
                  <SoftBox color={light ? "white" : "inherit"} display="flex" gap={1} >
                    
                      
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
                      <Icon className={light ? "text-white" : "text-dark"}>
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
                      <Icon className={light ? "text-white" : "text-dark"}>language</Icon>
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
                          <Icon className={light ? "text-white" : "text-dark"}>notifications</Icon>
                        </IconButton>


                    </Badge>

                    <IconButton
                      size="large"
                      color="inherit"
                      sx={navbarIconButton}
                      onClick={handleNavOpen} 
                    >


                      <SoftBox  width="2.5rem" >

                        <Image
                            src={`${process.env.REACT_APP_IMAGE_BASE_URL}${userDetails.image}`}
                          
                            ratio="1/1"
                            width="100%"
                            sx={{ borderRadius: '25px' }}
                            
                        />
                      </SoftBox>

                    </IconButton>
                    <Nav open={navOpen} onClose={handleCloseNav} userDetails={userDetails}/>


                    {renderMenu()}
                  </SoftBox>
                </SoftBox>
              )}
            </Toolbar>

            
          </AppBar>


    </>

  );
}

// settings default values for the props of DashboardNavbar
DashboardNavbar.defaultProps = {
  absolute: false,
  light: false,
  isMini: false,
};

// Typechecking props for the DashboardNavbar
DashboardNavbar.propTypes = {
  absolute: PropTypes.bool,
  light: PropTypes.bool,
  isMini: PropTypes.bool,
  userDetails: PropTypes.shape({
    name: PropTypes.string,
    email: PropTypes.string,
    userId: PropTypes.number,

    image: PropTypes.string,
    emailVerified: PropTypes.string,

  }).isRequired,
};

export default DashboardNavbar;