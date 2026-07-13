import { useEffect, useState } from "react";
import { useTranslation } from 'react-i18next';
import { useNavigate, useLocation } from "react-router-dom";
import PropTypes from "prop-types";

// @mui components
import Badge from "@mui/material/Badge";
import AppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import IconButton from "@mui/material/IconButton";
import Menu from "@mui/material/Menu";
import Icon from "@mui/material/Icon";
import Alert from "@mui/material/Alert";

// Soft UI Dashboard PRO React components
import SoftBox from "components/SoftBox";
import SoftTypography from "components/SoftTypography";
import SoftButton from "components/SoftButton";
import Image from 'components/image';
import NotificationItem from "examples/Items/NotificationItem";
import DefaultItem from "examples/Items/DefaultItem";
import Nav from 'examples/Navbars/DashboardNavbar/nav';

import { initializeEcho } from 'utils/echo';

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
  useSoftUIController,
} from "context";

export function DashboardNavbar({ userDetails }) {
  const { t, i18n } = useTranslation(); 
  const navigate = useNavigate();
  const location = useLocation();

  const [controller, dispatch] = useSoftUIController();
  const { miniSidenav } = controller;
  
  const [openMenu, setOpenMenu] = useState(false);
  const [navOpen, setNavOpen] = useState(false); 
  const [unreadCount, setUnreadCount] = useState(0); 
  const [openLanguage, setOpenLanguage] = useState(false);
  const [notifications, setNotifications] = useState([]);

  const isDashboard = location.pathname === "/dashboard" || location.pathname === "/";
  const shouldShowButton = isDashboard;

  useEffect(() => {
    if (!userDetails || !userDetails.userId) {
      return;
    }

    const echo = initializeEcho();
    if (!echo) {
      console.log('Echo not initialized due to missing auth token.');
      return;
    }

    const channel = echo.private(`reservations.${userDetails.userId}`);

    channel.listen('.reservation.placed', (event) => {
      console.log('New reservation placed:', event);

      setNotifications((prev) => [
        ...prev,
        {
          id: event.reservation.id,
          customerName: event.reservation.name,
          thumb: event.reservation.listings_thumb,
          createdAt: event.reservation.created_at,
        },
      ]);

      setUnreadCount((prev) => prev + 1);
    });

    channel.error((err) => {
      console.error('Channel error:', err);
    });

    return () => {
      channel.stopListening('.reservation.placed');
      console.log(`Stopped listening for reservations on: reservations.${userDetails.userId}`);
    };
  }, [userDetails]);

  const clickAddHandler = () => {
    navigate("/listing/create-listing");
  };

  const handleMiniSidenav = () => setMiniSidenav(dispatch, !miniSidenav);

  const handleOpenMenu = (event) => setOpenMenu(event.currentTarget);
  const handleCloseMenu = () => {
    setOpenMenu(false);
    setUnreadCount(0); 
  };

  const handleNavOpen = () => setNavOpen(true);  
  const handleCloseNav = () => setNavOpen(false);  

  const handleOpenLanguage = (event) => setOpenLanguage(event.currentTarget);
  const handleCloseLanguage = () => setOpenLanguage(false);

  // SUCCESS: Stripped dynamic direction management; exclusively switches between EN and FR
  const changeLanguage = (language) => {
    i18n.changeLanguage(language);
    handleCloseLanguage();
  };

  const renderMenu = () => (
    <Menu
      anchorEl={openMenu}
      anchorReference={null}
      anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
      open={Boolean(openMenu)}
      onClose={handleCloseMenu}
      PaperProps={{
        sx: { width: "300px" },
      }}
    >
      {notifications.length > 0 &&
        notifications.map((notification) => (
          <NotificationItem
            key={notification.id}
            image={notification.thumb}
            title={[t("Reservation from"), notification.customerName]}
            date={notification.createdAt}
            onClick={handleCloseMenu}
          />
        ))
      }
    </Menu>
  );

  const renderLanguage = () => (
    <Menu
      anchorEl={openLanguage}
      anchorReference={null}
      anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
      open={Boolean(openLanguage)}
      onClose={handleCloseLanguage}
      PaperProps={{
        sx: { width: "200px" },
      }}
    >
      <DefaultItem
        countryCode="GB"
        title="English"
        onClick={() => changeLanguage("en")}
      />
      <DefaultItem
        countryCode="FR"
        title="French"
        onClick={() => changeLanguage("fr")}
      />
    </Menu>
  );

  return (
    <>
      {userDetails.emailVerified === null && (
        <Alert severity="warning">
          <SoftTypography variant="button" color="dark" fontWeight="regular">
            {t("Your email is not verified. Please check your inbox.")}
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
      
      <AppBar position="static" color="inherit" sx={{ my: 3 }}>
        <Toolbar sx={(theme) => navbarContainer(theme)}>
          <SoftBox />
          <SoftBox sx={(theme) => navbarRow(theme, 'false')}>
            <SoftBox pr={1} />
            <SoftBox display="flex" gap={1}>
              {shouldShowButton && (
                <SoftBox mr={2}>
                  <SoftButton variant="gradient" onClick={clickAddHandler} color="info">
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
                <Icon>{miniSidenav ? "menu_open" : "menu"}</Icon>
              </IconButton>

              <IconButton
                size="large"
                color="inherit"
                sx={navbarIconButton}
                aria-controls="language-menu"
                aria-haspopup="true"
                onClick={handleOpenLanguage}
              >
                <Icon>language</Icon>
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
                  onClick={handleOpenMenu}
                >
                  <Icon>notifications</Icon>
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
                  sx={{ width: 40, height: 40, borderRadius: '50px' }}
                />
              </IconButton>
              
              <Nav open={navOpen} onClose={handleCloseNav} userDetails={userDetails} />
              {renderMenu()}
            </SoftBox>
          </SoftBox>
        </Toolbar>
      </AppBar>
    </>
  );
}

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