import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate, useLocation, Link } from "react-router-dom";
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
import InitialsAvatar from "components/InitialsAvatar";
import Box from "@mui/material/Box";
import { alpha, useTheme } from "@mui/material/styles";
import AddIcon from "@mui/icons-material/Add";

// Soft UI Dashboard PRO React components
import SoftBox from "components/SoftBox";
import SoftTypography from "components/SoftTypography";
import SoftButton from "components/SoftButton";
import { Iconify } from "components/iconify";
import NotificationItem from "examples/Items/NotificationItem";
import Nav from "examples/Navbars/DashboardNavbar/nav";

import { initializeEcho } from "utils/echo";
import CrudService from "services/cruds-service";
import QuickSearch from "examples/Navbars/DashboardNavbar/QuickSearch";

// Custom styles for DashboardNavbar
import {
  navbarContainer,
  navbarRow,
  navbarIconButton,
  navbarMobileMenu,
} from "examples/Navbars/DashboardNavbar/styles";

// Soft UI Dashboard PRO React context
import { setMiniSidenav, useSoftUIController } from "context";

const LANGUAGES = [
  { code: "en", label: "English", icon: "flagpack:us" },
  { code: "fr", label: "Français", icon: "flagpack:fr" },
];

const ONE_WEEK_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

export function DashboardNavbar({ userDetails }) {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();

  const [controller, dispatch] = useSoftUIController();
  const { miniSidenav } = controller;

  const [openMenu, setOpenMenu] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [openLanguage, setOpenLanguage] = useState(false);
  const [notifications, setNotifications] = useState([]);

  // "+ New" on every page (it was only on the dashboard home): a booking can be added from anywhere
  const shouldShowButton = true;

  const currentLang = LANGUAGES.find((l) => l.code === i18n.language) || LANGUAGES[0];

  // Helper to sync notifications with localStorage
  const saveToStorage = (userId, items) => {
    if (!userId) return;
    try {
      localStorage.setItem(`notifications_${userId}`, JSON.stringify(items));
    } catch (err) {
      console.error("Failed to save notifications to localStorage:", err);
    }
  };

  // Real-time WebSockets & Persistent Storage Sync
  // Depends on the user id only: the layout passes a new userDetails object on every render,
  // which used to make the dashboard leave and rejoin both live channels on every page change
  // (2-4 extra broadcasting/auth calls per click, and alerts could be missed in between).
  const userId = userDetails?.userId;
  useEffect(() => {
    if (!userId) {
      return;
    }

    const storageKey = `notifications_${userId}`;

    // 1. Restore local storage and clear items older than 7 days
    try {
      const savedNotifs = localStorage.getItem(storageKey);
      if (savedNotifs) {
        const parsed = JSON.parse(savedNotifs);
        const now = Date.now();

        const validNotifs = parsed.filter(
          (notif) => notif.timestamp && now - notif.timestamp < ONE_WEEK_MS
        );

        setNotifications(validNotifs);
        setUnreadCount(validNotifs.filter((n) => !n.read).length);
        saveToStorage(userId, validNotifs);
      }
    } catch (err) {
      console.error("Error parsing stored notifications:", err);
    }

    // 1b. Bookings from the last 7 days, from the server (GET recent-bookings). The bell used to
    // show only bookings that arrived while the dashboard was open. Bookings newer than the last
    // time the bell was opened are unread; on the very first load they all start as read.
    let cancelled = false;
    (async () => {
      try {
        const res = await CrudService.getRecentBookings();
        if (cancelled) return;
        const seenKey = `notifications_seen_${userId}`;
        const clearedAt = Number(localStorage.getItem(`notifications_cleared_${userId}`) || 0);
        let seenAt = Number(localStorage.getItem(seenKey) || 0);
        if (!seenAt) {
          seenAt = Date.now();
          localStorage.setItem(seenKey, String(seenAt));
        }
        const reservationIdOf = (n) => n.reservationId || (String(n.id).match(/^placed-(\d+)/) || [])[1];
        setNotifications((prev) => {
          const known = new Set(prev.map(reservationIdOf).filter(Boolean).map(String));
          const fromServer = (res?.data || [])
            .filter((b) => !known.has(String(b.id)))
            .map((b) => {
              const ts = Date.parse(b.created_at) || Date.now();
              return {
                id: `placed-${b.id}`,
                reservationId: String(b.id),
                title: t("New Reservation"),
                message: `${t("Reservation from")} ${b.name || ""}`.trim(),
                url: `/reservation/detail-reservation/${b.id}`,
                thumb: b.listing_picture,
                type: "placed",
                createdAt: new Date(ts).toLocaleString(),
                timestamp: ts,
                read: ts <= seenAt,
              };
            })
            .filter((n) => n.timestamp > clearedAt);
          if (!fromServer.length) return prev;
          const merged = [...fromServer, ...prev].sort((x, y) => y.timestamp - x.timestamp).slice(0, 30);
          saveToStorage(userId, merged);
          setUnreadCount(merged.filter((n) => !n.read).length);
          return merged;
        });
      } catch (e) {
        // the bell still works with live notifications
      }
    })();

    // 2. Initialize Echo WebSockets
    // Live channels: Echo / Pusher load on demand (not in the first download)
    let echo = null;
    (async () => {
      const instance = await initializeEcho();
      if (!instance || cancelled) return;
      echo = instance;


      // Channel for new bookings (.reservation.placed)
      const resChannel = echo.private(`reservations.${userId}`);
      resChannel.listen(".reservation.placed", (event) => {
        const newNotif = {
          id: `placed-${event.reservation.id}-${Date.now()}`,
          reservationId: String(event.reservation.id),
          title: t("New Reservation"),
          message: `${t("Reservation from")} ${event.reservation.name}`,
          url: `/reservation/detail-reservation/${event.reservation.id}`,
          thumb: event.reservation.listings_thumb,
          type: "placed",
          createdAt: event.reservation.created_at || "Just now",
          timestamp: Date.now(),
          read: false,
        };

        setNotifications((prev) => {
          const updated = [newNotif, ...prev];
          saveToStorage(userId, updated);
          return updated;
        });
        setUnreadCount((prev) => prev + 1);
      });

      // Channel for status updates (Active, Ending Today, Completed)
      const userChannel = echo.private(`App.Models.User.${userId}`);
      userChannel.notification((notification) => {
        let notifTitle = t("Reservation Update");
        if (notification.type === "active") {
          notifTitle = t("Rental Active");
        } else if (notification.type === "ending_today") {
          notifTitle = t("Checkout Today");
        } else if (notification.type === "overdue") {
          notifTitle = t("Vehicle not returned");
        } else if (notification.type === "canceled") {
          // a customer cancelled their booking on rents.ma
          notifTitle = t("Booking cancelled by the customer");
        }

        // The server's message is in English: rebuild it in the seller's language from the booking
        // number and customer name it sends. Unknown types keep the server text.
        const params = { id: notification.reservation_id, name: notification.customer_name || t("A customer") };
        const localMessages = {
          active: t("Booking #{{id}} has started.", params),
          ending_today: t("Booking #{{id}} ends today.", params),
          overdue: t("Booking #{{id}} ({{name}}) was due back and is not marked as returned.", params),
          canceled: t("{{name}} cancelled booking #{{id}}. The dates are free again.", params),
        };
        const localMessage = notification.reservation_id ? localMessages[notification.type] : null;

        const newNotif = {
          id: notification.id || `notif-${Date.now()}`,
          title: notifTitle,
          message: localMessage || notification.message || t("Reservation status updated"),
          url:
            notification.url ||
            (notification.reservation_id
              ? `/reservation/detail-reservation/${notification.reservation_id}`
              : null),
          type: notification.type || "info",
          createdAt: "Just now",
          timestamp: Date.now(),
          read: false,
        };

        setNotifications((prev) => {
          const updated = [newNotif, ...prev];
          saveToStorage(userId, updated);
          return updated;
        });
        setUnreadCount((prev) => prev + 1);
      });
    })();

    return () => {
      cancelled = true;
      if (echo) {
        echo.leave(`reservations.${userId}`);
        echo.leave(`App.Models.User.${userId}`);
      }
    };
  }, [userId, t]);

  // "+ New" opens a small menu: sellers record bookings far more often than they create
  // listings, and the button only offered "Create Listing".
  const [newMenu, setNewMenu] = useState(null);
  const clickAddHandler = (e) => setNewMenu(e.currentTarget);
  const goNew = (path) => {
    setNewMenu(null);
    navigate(path);
  };

  const handleMiniSidenav = () => setMiniSidenav(dispatch, !miniSidenav);

  const handleOpenMenu = (event) => {
    setOpenMenu(event.currentTarget);

    if (userDetails?.userId) {
      try {
        localStorage.setItem(`notifications_seen_${userDetails.userId}`, String(Date.now()));
      } catch (e) {
        // storage blocked
      }
    }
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
      localStorage.setItem(`notifications_cleared_${userDetails.userId}`, String(Date.now()));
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
      case "active":
        return { name: "check_circle", color: "success" };
      case "ending_today":
        return { name: "alarm", color: "warning" };
      case "overdue":
        return { name: "warning", color: "error" };
      case "placed":
        return { name: "shopping_bag", color: "info" };
      case "canceled":
        return { name: "event_busy", color: "error" };
      default:
        return { name: "notifications", color: "dark" };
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
          py: 1,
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

      <Box sx={{ overflowY: "auto", overflowX: "hidden", maxHeight: "350px" }}>
        {notifications.length > 0 ? (
          notifications.map((notif) => {
            const iconConfig = getNotificationIcon(notif.type);

            return (
              <Box
                key={notif.id}
                sx={{
                  bgcolor: notif.read ? "transparent" : alpha(theme.palette.info.main, 0.04),
                  transition: "background-color 0.2s ease",
                }}
              >
                <NotificationItem
                  image={
                    // The listing's picture path: NotificationItem shows it from the listing-small
                    // folder (thumbnails used to be broken).
                    notif.thumb ? (
                      notif.thumb
                    ) : (
                      <Avatar
                        variant="rounded"
                        sx={{
                          width: 36,
                          height: 36,
                          bgcolor: `${iconConfig.color}.main`,
                          color: "#fff",
                        }}
                      >
                        <Icon fontSize="small">{iconConfig.name}</Icon>
                      </Avatar>
                    )
                  }
                  title={[notif.title || t("Reservation"), notif.message]}
                  date={notif.timestamp || notif.createdAt}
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
              <Iconify icon={lang.icon} width={20} style={{ borderRadius: "3px" }} />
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
      {/* Opens the dashboard's own verification page (it used to open rents.ma/verification,
          where the seller usually isn't logged in, so "resend" failed there). */}
      {userDetails?.emailVerified === null && location.pathname !== "/verification" && (
        <Alert severity="warning">
          <SoftTypography variant="button" color="dark" fontWeight="regular">
            {t("Your email is not verified. Please check your inbox.")}
          </SoftTypography>
          <Link
            to="/verification"
            style={{
              marginLeft: "16px",
              color: "#1976d2",
              fontSize: "15px",
            }}
          >
            {t("Verify now")}
          </Link>
        </Alert>
      )}

      <AppBar position="static" color="inherit" sx={{ my: 3 }}>
        <Toolbar sx={(theme) => navbarContainer(theme)}>
          <SoftBox />
          <SoftBox sx={(theme) => navbarRow(theme, "false")}>
            <SoftBox pr={1} />
            <SoftBox display="flex" alignItems="center" gap={1}>
              {/* On phones a round "+" button: the full "Create Listing" button made the top bar
                  ~80px wider than the screen (the page scrolled sideways, bell and avatar off-screen). */}
              {shouldShowButton && (
                <>
                  <SoftBox mr={1} display={{ xs: "none", sm: "block" }}>
                    <SoftButton variant="gradient" onClick={clickAddHandler} color="info" startIcon={<AddIcon />} aria-haspopup="menu">
                      {t("New")}
                    </SoftButton>
                  </SoftBox>
                  <SoftBox display={{ xs: "block", sm: "none" }}>
                    <SoftButton
                      variant="gradient"
                      color="info"
                      iconOnly
                      circular
                      onClick={clickAddHandler}
                      aria-label={t("New")}
                      aria-haspopup="menu"
                      title={t("New")}
                    >
                      <AddIcon />
                    </SoftButton>
                  </SoftBox>
                  <Menu
                    anchorEl={newMenu}
                    open={Boolean(newMenu)}
                    onClose={() => setNewMenu(null)}
                    anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                    transformOrigin={{ vertical: "top", horizontal: "right" }}
                    PaperProps={{ sx: { mt: 1, minWidth: 220 } }}
                  >
                    {[
                      { icon: "event", label: t("New reservation"), path: "/reservation/create-reservation" },
                      { icon: "directions_car", label: t("New listing"), path: "/listing/create-listing" },
                      { icon: "person_add", label: t("New customer"), path: "/customer/create-customer" },
                    ].map((item) => (
                      <MenuItem key={item.path} onClick={() => goNew(item.path)} sx={{ gap: 1.5, py: 1 }}>
                        <Icon fontSize="small" sx={{ color: "#17c1e8" }}>
                          {item.icon}
                        </Icon>
                        {item.label}
                      </MenuItem>
                    ))}
                  </Menu>
                </>
              )}

              {/* Find a booking or customer by name, phone, email or booking number ("/" opens it) */}
              <QuickSearch />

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
                  borderRadius: "10px",
                  bgcolor: alpha(theme.palette.dark.main, 0.04),
                  transition: "all 0.2s ease-in-out",
                  "&:hover": {
                    bgcolor: alpha(theme.palette.dark.main, 0.08),
                  },
                }}
              >
                <Box display="flex" alignItems="center" gap={0.8}>
                  <Iconify icon={currentLang.icon} width={18} style={{ borderRadius: "2px" }} />
                  <SoftTypography variant="caption" fontWeight="bold" color="dark">
                    {currentLang.code.toUpperCase()}
                  </SoftTypography>
                  <Iconify icon="carbon:chevron-down" width={14} style={{ opacity: 0.6 }} />
                </Box>
              </IconButton>

              {renderLanguage()}

              {/* Notification Trigger Button */}
              <IconButton
                size="medium"
                color="inherit"
                aria-controls="notification-menu"
                aria-haspopup="true"
                onClick={handleOpenMenu}
                sx={{
                  width: 38,
                  height: 38,
                  borderRadius: "10px",
                  bgcolor:
                    unreadCount > 0
                      ? alpha(theme.palette.info.main, 0.1)
                      : alpha(theme.palette.dark.main, 0.04),
                  color: unreadCount > 0 ? "info.main" : "dark.main",
                  transition: "all 0.2s ease-in-out",
                  "&:hover": {
                    bgcolor:
                      unreadCount > 0
                        ? alpha(theme.palette.info.main, 0.18)
                        : alpha(theme.palette.dark.main, 0.08),
                    transform: "translateY(-1px)",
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
                      border: `2px solid ${theme.palette.background.paper || "#fff"}`,
                      boxShadow: `0 2px 8px ${alpha(theme.palette.error.main, 0.4)}`,
                      ...(unreadCount > 0 && {
                        animation: "badgePulse 2s infinite ease-in-out",
                        "@keyframes badgePulse": {
                          "0%": { boxShadow: `0 0 0 0 ${alpha(theme.palette.error.main, 0.7)}` },
                          "70%": { boxShadow: `0 0 0 6px ${alpha(theme.palette.error.main, 0)}` },
                          "100%": { boxShadow: `0 0 0 0 ${alpha(theme.palette.error.main, 0)}` },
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
                {/* Profile photo, or initials when there is none / it does not load (the default
                    "admin.jpg" placeholder does not exist, so a broken image showed) */}
                {userDetails?.image && !/admin\.jpg$/.test(userDetails.image) && !avatarFailed ? (
                  <img
                    src={`${process.env.REACT_APP_IMAGE_BASE_URL}${userDetails.image}`}
                    alt=""
                    width={36}
                    height={36}
                    onError={() => setAvatarFailed(true)}
                    style={{ width: 36, height: 36, borderRadius: "50%", objectFit: "cover" }}
                  />
                ) : (
                  <InitialsAvatar name={userDetails?.name || userDetails?.email || ""} size={36} />
                )}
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
    userId: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
    image: PropTypes.string,
    emailVerified: PropTypes.string,
  }),
};

export default DashboardNavbar;