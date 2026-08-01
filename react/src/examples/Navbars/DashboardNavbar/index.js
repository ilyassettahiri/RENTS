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
import MenuItem from "@mui/material/MenuItem";
import Icon from "@mui/material/Icon";
import Alert from "@mui/material/Alert";
import Divider from "@mui/material/Divider";
import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
import { alpha, useTheme } from "@mui/material/styles";

// Soft UI Dashboard PRO React components
import SoftBox from "components/SoftBox";
import SoftTypography from "components/SoftTypography";
import SoftButton from "components/SoftButton";
import Image from 'components/image';
import { Iconify } from 'components/iconify';
import NotificationItem from "examples/Items/NotificationItem";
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

const LANGUAGES = [
  { code: 'en', label: 'English', icon: 'flagpack:us' },
  { code: 'fr', label: 'Français', icon: 'flagpack:fr' },
];

const ONE_WEEK_MS = 7 * 24 * 60 * 60 * 1000; // 7 days in milliseconds

export function DashboardNavbar({ userDetails }) {
  const { t, i18n } = useTranslation(); 
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();

  const [controller, dispatch] = useSoftUIController();
  const { miniSidenav } = controller;
  
  const [openMenu, setOpenMenu] = useState(false);
  const [navOpen, setNavOpen] = useState(false); 
  const [unreadCount, setUnreadCount] = useState(0); 
  const [openLanguage, setOpenLanguage] = useState(false);
  const [notifications, setNotifications] = useState([]);

  const isDashboard = location.pathname === "/dashboard" || location.pathname === "/";
  const shouldShowButton = isDashboard;

  const currentLang = LANGUAGES.find((l) => l.code === i18n.language) || LANGUAGES[0];

  // Helper to save notifications array to localStorage
  const saveToStorage = (userId, items) => {
    if (!userId) return;
    try {
      localStorage.setItem(`notifications_${userId}`, JSON.stringify(items));
    } catch (err) {
      console.error('Failed to save notifications to localStorage:', err);
    }
  };

  // 1. Dedicated Dev Helper (Allows console testing anytime without early returns)
  useEffect(() => {
    if (process.env.NODE_ENV === 'development') {
      window.triggerTestNotif = (title = "New Reservation Test", type = "placed") => {
        const fakeNotif = {
          id: `test-${Date.now()}`,
          title: title,
          message: "This is a test notification injected locally",
          url: "/reservation/detail-reservation/123",
          thumb: null,
          type: type, // Options: 'placed', 'active', 'ending_today'
          createdAt: "Just now",
          timestamp: Date.now(),
          read: false,
        };

        setNotifications((prev) => {
          const updated = [fakeNotif, ...prev];
          const activeUid = userDetails?.userId || 'test_user';
          saveToStorage(activeUid, updated);
          return updated;
        });

        setUnreadCount((prev) => prev + 1);
        console.log("⚡ Injected fake notification:", fakeNotif);
      };
    }

    return () => {
      delete window.triggerTestNotif;
    };
  }, [userDetails]);

  // 2. Real WebSockets & Storage Restoration
  useEffect(() => {
    if (!userDetails || !userDetails.userId) {
      return;
    }

    const storageKey = `notifications_${userDetails.userId}`;

    // Load existing notifications & purge ones older than 7 days
    try {
      const savedNotifs = localStorage.getItem(storageKey);
      if (savedNotifs) {
        const parsed = JSON.parse(savedNotifs);
        const now = Date.now();

        // Keep only notifications created within the last 7 days
        const validNotifs = parsed.filter(
          (notif) => notif.timestamp && now - notif.timestamp < ONE_WEEK_MS
        );

        setNotifications(validNotifs);
        setUnreadCount(validNotifs.filter((n) => !n.read).length);
        saveToStorage(userDetails.userId, validNotifs);
      }
    } catch (err) {
      console.error('Error parsing stored notifications:', err);
    }

    // Initialize Echo WebSockets
    const echo = initializeEcho();
    if (!echo) {
      console.log('Echo not initialized due to missing auth token.');
      return;
    }

    // Listen for new reservation bookings (.reservation.placed)
    const resChannel = echo.private(`reservations.${userDetails.userId}`);
    resChannel.listen('.reservation.placed', (event) => {
      console.log('New reservation placed:', event);

      const newNotif = {
        id: `placed-${event.reservation.id}-${Date.now()}`,
        title: t("New Reservation"),
        message: `${t("Reservation from")} ${event.reservation.name}`,
        url: `/reservation/detail-reservation/${event.reservation.id}`,
        thumb: event.reservation.listings_thumb,
        type: 'placed',
        createdAt: event.reservation.created_at || "Just now",
        timestamp: Date.now(),
        read: false,
      };

      setNotifications((prev) => {
        const updated = [newNotif, ...prev];
        saveToStorage(userDetails.userId, updated);
        return updated;
      });
      setUnreadCount((prev) => prev + 1);
    });

    resChannel.error((err) => {
      console.error('Reservation Channel error:', err);
    });

    // Listen for automated status change notifications (Active, Ending Today)
    const userChannel = echo.private(`App.Models.User.${userDetails.userId}`);
    userChannel.notification((notification) => {
      console.log('Status change notification received:', notification);

      const newNotif = {
        id: notification.id || `notif-${Date.now()}`,
        title: notification.type === 'active' ? t("Rental Active") : t("Checkout Today"),
        message: notification.message || t("Reservation status updated"),
        url: notification.url || (notification.reservation_id ? `/reservation/detail-reservation/${notification.reservation_id}` : null),
        type: notification.type || 'info',
        createdAt: "Just now",
        timestamp: Date.now(),
        read: false,
      };

      setNotifications((prev) => {
        const updated = [newNotif, ...prev];
        saveToStorage(userDetails.userId, updated);
        return updated;
      });
      setUnreadCount((prev) => prev + 1);
    });

    return () => {
      echo.leave(`reservations.${userDetails.userId}`);
      echo.leave(`App.Models.User.${userDetails.userId}`);
      console.log(`Stopped listening for notifications for user: ${userDetails.userId}`);
    };
  }, [userDetails, t]);

  const clickAddHandler = () => {
    navigate("/listing/create-listing");
  };

  const handleMiniSidenav = () => setMiniSidenav(dispatch, !miniSidenav);

  // When opening menu: mark all notifications as read (badge count goes to 0) but KEEP them in the menu
  const handleOpenMenu = (event) => {
    setOpenMenu(event.currentTarget);

    if (unreadCount > 0 && userDetails?.userId) {
      setUnreadCount(0);
      setNotifications((prev) => {
        const updated = prev.map((item) => ({ ...item, read: true }));
        saveToStorage(userDetails.userId, updated);
        return updated;
      });
    }
  };

  const handleCloseMenu = () => {
    setOpenMenu(false);
  };

  const handleClearNotifications = () => {
    setUnreadCount(0);
    setNotifications([]);
    if (userDetails?.userId) {
      localStorage.removeItem(`notifications_${userDetails.userId}`);
    }
    handleCloseMenu();
  };

  const handleNotificationClick = (url) => {
    handleCloseMenu();
    if (url) {
      navigate(url);
    }
  };

  const handleNavOpen = () => setNavOpen(true);  
  const handleCloseNav = () => setNavOpen(false);  

  const handleOpenLanguage = (event) => setOpenLanguage(event.currentTarget);
  const handleCloseLanguage = () => setOpenLanguage(false);

  const changeLanguage = (languageCode) => {
    i18n.changeLanguage(languageCode);
    handleCloseLanguage();
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'active':
        return { name: 'check_circle', color: 'success' };
      case 'ending_today':
        return { name: 'alarm', color: 'warning' };
      case 'placed':
        return { name: 'shopping_bag', color: 'info' };
      default:
        return { name: 'notifications', color: 'dark' };
    }
  };

  const renderMenu = () => (
    <Menu
      anchorEl={openMenu}
      anchorReference={null}
      anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      transformOrigin={{ vertical: "top", horizontal: "right" }}
      open={Boolean(openMenu)}
      onClose={handleCloseMenu}
      PaperProps={{
        sx: { 
          width: "350px", 
          maxHeight: "450px",
          borderRadius: "16px",
          boxShadow: "0px 12px 32px rgba(0, 0, 0, 0.08)",
          border: `1px solid ${alpha(theme.palette.grey[300], 0.5)}`,
          py: 1
        },
      }}
    >
      <SoftBox display="flex" justifyContent="space-between" alignItems="center" px={2} py={1}>
        <SoftBox display="flex" alignItems="center" gap={1}>
          <SoftTypography variant="button" fontWeight="bold" color="dark">
            {t("Notifications")}
          </SoftTypography>
          <SoftTypography variant="caption" color="text" fontWeight="regular">
            ({t("Last 7 days")})
          </SoftTypography>
        </SoftBox>
        
        {notifications.length > 0 && (
          <SoftTypography
            variant="caption"
            color="info"
            fontWeight="bold"
            sx={{ cursor: "pointer", "&:hover": { textDecoration: "underline" } }}
            onClick={handleClearNotifications}
          >
            {t("Clear all")}
          </SoftTypography>
        )}
      </SoftBox>
      <Divider sx={{ my: 1 }} />

      <Box sx={{ overflowY: 'auto', maxHeight: '350px' }}>
        {notifications.length > 0 ? (
          notifications.map((notif) => {
            const iconConfig = getNotificationIcon(notif.type);

            return (
              <Box
                key={notif.id}
                sx={{
                  bgcolor: notif.read ? 'transparent' : alpha(theme.palette.info.main, 0.04),
                  transition: 'background-color 0.2s ease',
                }}
              >
                <NotificationItem
                  image={
                    notif.thumb ? (
                      <Avatar
                        src={`${process.env.REACT_APP_IMAGE_BASE_URL}${notif.thumb}`}
                        alt="thumb"
                        variant="rounded"
                        sx={{ width: 36, height: 36 }}
                      />
                    ) : (
                      <Avatar
                        variant="rounded"
                        sx={{
                          width: 36,
                          height: 36,
                          bgcolor: `${iconConfig.color}.main`,
                          color: "#fff"
                        }}
                      >
                        <Icon fontSize="small">{iconConfig.name}</Icon>
                      </Avatar>
                    )
                  }
                  title={[notif.title || t("Reservation"), notif.message]}
                  date={notif.createdAt}
                  onClick={() => handleNotificationClick(notif.url)}
                />
              </Box>
            );
          })
        ) : (
          <SoftBox p={3} textAlign="center">
            <Icon sx={{ fontSize: "2rem !important", color: "text.secondary", mb: 1 }}>
              notifications_none
            </Icon>
            <SoftTypography variant="button" color="secondary" display="block" fontWeight="regular">
              {t("No new notifications")}
            </SoftTypography>
          </SoftBox>
        )}
      </Box>
    </Menu>
  );

  const renderLanguage = () => (
    <Menu
      anchorEl={openLanguage}
      anchorReference={null}
      anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      transformOrigin={{ vertical: "top", horizontal: "right" }}
      open={Boolean(openLanguage)}
      onClose={handleCloseLanguage}
      PaperProps={{
        sx: { 
          width: "210px",
          p: 0.75,
          borderRadius: "14px",
          boxShadow: "0px 10px 25px rgba(0,0,0,0.08)",
          border: `1px solid ${alpha(theme.palette.grey[300], 0.5)}`,
        },
      }}
    >
      <Box px={1.5} py={1} mb={0.5}>
        <SoftTypography variant="caption" color="text" fontWeight="bold" textTransform="uppercase" letterSpacing={0.5}>
          {t("Select Language")}
        </SoftTypography>
      </Box>

      {LANGUAGES.map((lang) => {
        const isSelected = lang.code === currentLang.code;

        return (
          <MenuItem
            key={lang.code}
            selected={isSelected}
            onClick={() => changeLanguage(lang.code)}
            sx={{
              py: 1,
              px: 1.5,
              borderRadius: "10px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              mb: 0.5,
              transition: "all 0.2s ease-in-out",
              bgcolor: isSelected ? alpha(theme.palette.info.main, 0.08) : "transparent",
              "&:hover": {
                bgcolor: isSelected 
                  ? alpha(theme.palette.info.main, 0.14) 
                  : alpha(theme.palette.dark.main, 0.04),
              },
            }}
          >
            <Box display="flex" alignItems="center" gap={1.5}>
              <Iconify icon={lang.icon} width={20} style={{ borderRadius: '3px' }} />
              <SoftTypography 
                variant="button" 
                fontWeight={isSelected ? "bold" : "regular"} 
                color={isSelected ? "info" : "dark"}
              >
                {lang.label}
              </SoftTypography>
            </Box>

            {isSelected && (
              <Iconify icon="carbon:checkmark" width={18} style={{ color: theme.palette.info.main }} />
            )}
          </MenuItem>
        );
      })}
    </Menu>
  );

  return (
    <>
      {userDetails?.emailVerified === null && (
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
            <SoftBox display="flex" alignItems="center" gap={1}>
              {shouldShowButton && (
                <SoftBox mr={1}>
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

              {/* Language Selector Button */}
              <IconButton
                size="medium"
                color="inherit"
                aria-controls="language-menu"
                aria-haspopup="true"
                onClick={handleOpenLanguage}
                sx={{
                  px: 1.2,
                  py: 0.6,
                  borderRadius: '10px',
                  bgcolor: alpha(theme.palette.dark.main, 0.04),
                  transition: 'all 0.2s ease-in-out',
                  '&:hover': {
                    bgcolor: alpha(theme.palette.dark.main, 0.08),
                  },
                }}
              >
                <Box display="flex" alignItems="center" gap={0.8}>
                  <Iconify icon={currentLang.icon} width={18} style={{ borderRadius: '2px' }} />
                  <SoftTypography variant="caption" fontWeight="bold" color="dark">
                    {currentLang.code.toUpperCase()}
                  </SoftTypography>
                  <Iconify icon="carbon:chevron-down" width={14} style={{ opacity: 0.6 }} />
                </Box>
              </IconButton>

              {renderLanguage()}

              {/* Modern Notification Trigger & Pulse Badge */}
              <IconButton
                size="medium"
                color="inherit"
                aria-controls="notification-menu"
                aria-haspopup="true"
                onClick={handleOpenMenu}
                sx={{
                  width: 38,
                  height: 38,
                  borderRadius: '10px',
                  bgcolor: unreadCount > 0 
                    ? alpha(theme.palette.info.main, 0.1) 
                    : alpha(theme.palette.dark.main, 0.04),
                  color: unreadCount > 0 ? 'info.main' : 'dark.main',
                  transition: 'all 0.2s ease-in-out',
                  '&:hover': {
                    bgcolor: unreadCount > 0 
                      ? alpha(theme.palette.info.main, 0.18) 
                      : alpha(theme.palette.dark.main, 0.08),
                    transform: 'translateY(-1px)',
                  },
                }}
              >
                <Badge
                  badgeContent={unreadCount}
                  max={99}
                  sx={{
                    "& .MuiBadge-badge": {
                      fontSize: "0.65rem",
                      fontWeight: 700,
                      height: "18px",
                      minWidth: "18px",
                      padding: "0 4px",
                      borderRadius: "10px",
                      bgcolor: theme.palette.error.main,
                      color: "#fff",
                      border: `2px solid ${theme.palette.background.paper || '#fff'}`,
                      boxShadow: `0 2px 8px ${alpha(theme.palette.error.main, 0.4)}`,
                      ...(unreadCount > 0 && {
                        animation: 'badgePulse 2s infinite ease-in-out',
                        '@keyframes badgePulse': {
                          '0%': { boxShadow: `0 0 0 0 ${alpha(theme.palette.error.main, 0.7)}` },
                          '70%': { boxShadow: `0 0 0 6px ${alpha(theme.palette.error.main, 0)}` },
                          '100%': { boxShadow: `0 0 0 0 ${alpha(theme.palette.error.main, 0)}` },
                        },
                      }),
                    },
                  }}
                >
                  <Iconify 
                    icon={unreadCount > 0 ? "carbon:notification-filled" : "carbon:notification"} 
                    width={20} 
                  />
                </Badge>
              </IconButton>

              <IconButton
                size="large"
                color="inherit"
                sx={navbarIconButton}
                onClick={handleNavOpen} 
              >
                <Image
                  src={userDetails?.image ? `${process.env.REACT_APP_IMAGE_BASE_URL}${userDetails.image}` : ''}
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
  }),
};

export default DashboardNavbar;