import { useContext, useEffect, useState } from "react";
import { useLocation, NavLink } from "react-router-dom";
import PropTypes from "prop-types";

// @mui material components
import List from "@mui/material/List";
import Divider from "@mui/material/Divider";
import Link from "@mui/material/Link";

// Soft UI Dashboard PRO React components
import SoftBox from "components/SoftBox";
import SoftTypography from "components/SoftTypography";
import { useTranslation } from 'react-i18next';

// Soft UI Dashboard PRO React example components
import SidenavCollapse from "examples/Sidenav/SidenavCollapse";
import SidenavList from "examples/Sidenav/SidenavList";
import SidenavItem from "examples/Sidenav/SidenavItem";

// Custom styles for the Sidenav
import SidenavRoot from "examples/Sidenav/SidenavRoot";

// Soft UI Dashboard PRO React context
import { useSoftUIController, setMiniSidenav, AuthContext } from "context";

const imagePath = process.env.REACT_APP_IMAGE_PATH || '';
const brand = `${imagePath}/logo-ct.png`;

export { brand };

function Sidenav({  
  routes, 
  hasStore,
 
  reservationUpcoming = 0, 
  reservationEndingToday = 0, 
  reservationActive = 0, 
  reservationCompleted = 0, 
  
  ...rest 
}) {
  const { user: authUser } = useContext(AuthContext);
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const { pathname } = location;

  const [controller, dispatch] = useSoftUIController();
  const { miniSidenav } = controller;

  const collapseName = pathname.split("/").slice(1)[0];
  const itemName = pathname.split("/").slice(1)[1];

  // Reservations > Active / Upcoming / Ending Today / Completed open the All list on that tab
  // (/reservation/all?status=...): highlight the item that matches the tab, not "All".
  const STATUS_MENU = { active: "active", upcoming: "upcoming", "ending-today": "ending_today", completed: "completed" };
  const statusParam = pathname === "/reservation/all" ? new URLSearchParams(location.search).get("status") : null;
  const isItemActive = (key, route) => {
    if (pathname === "/reservation/all") {
      if (STATUS_MENU[key]) return statusParam === STATUS_MENU[key];
      if (key === "all-reservations") return !statusParam || !Object.values(STATUS_MENU).includes(statusParam);
    }
    return key === itemName || pathname.includes(route);
  };

  // SUCCESS: Automatically expand corresponding menus based on the current URL pathway path
  const [openCollapse, setOpenCollapse] = useState(collapseName);
  const [openNestedCollapse, setOpenNestedCollapse] = useState(itemName);

  useEffect(() => {
    function handleMiniSidenav() {
      setMiniSidenav(dispatch, window.innerWidth < 1200);
    }

    window.addEventListener("resize", handleMiniSidenav);
    handleMiniSidenav();

    return () => window.removeEventListener("resize", handleMiniSidenav);
  }, [dispatch]);

  // Phones and tablets: the open menu covers the page and its own toggle button, so it closes
  // once a page is chosen (it stayed open over the new page, with no way to close it)
  useEffect(() => {
    if (window.innerWidth < 1200) setMiniSidenav(dispatch, true);
  }, [pathname, location.search, dispatch]);

  // Expand parent collapses dynamically when route changes
  useEffect(() => {
    if (collapseName) setOpenCollapse(collapseName);
    if (itemName) setOpenNestedCollapse(itemName);
  }, [collapseName, itemName]);

  const getCount = (key) => {
    switch (key) {
      
      case "Active":
        return reservationActive;

      case "Upcoming":
        return reservationUpcoming;

      case "Ending Today":
        return reservationEndingToday;

      case "Completed":
        return reservationCompleted;
      
      default:
        return undefined;
    }
  };
  
  // Super-admin screens (Store applications) are hidden for everyone else.
  const isSuperAdmin = Boolean(authUser?.attributes?.is_super_admin);

  const filteredRoutes = routes.map((route) => {
    if (route.key === "store" && route.collapse) {
      return {
        ...route,
        collapse: route.collapse.filter((r) => {
          if (r.key === "create-store" && hasStore) return false;
          if (r.key === "detail-store" && !hasStore) return false;
          if (r.key === "store-applications" && !isSuperAdmin) return false;
          if (r.key === "store-subscription" && !hasStore) return false;
          return true;
        }),
      };
    }
    return route;
  })
    // A section with a single item (Finances > Overview, Store > Detail Store) took an extra
    // click to open: show it as a direct link to that item instead.
    .map((route) =>
      route.type === "collapse" && Array.isArray(route.collapse) && route.collapse.length === 1 && route.collapse[0].route
        ? { ...route, route: route.collapse[0].route, noCollapse: true, collapse: undefined }
        : route
    );

  const renderNestedCollapse = (collapse) => {
    return collapse.map(({ name, route, key, href }) =>
      href ? (
        <Link
          key={key}
          href={href}
          target="_blank"
          rel="noreferrer"
          sx={{ textDecoration: "none" }}
        >
          <SidenavItem name={t(name)} nested />
        </Link>
      ) : (
        <NavLink to={route} key={key} style={{ textDecoration: "none" }}>
          <SidenavItem name={t(name)} active={route === pathname} nested />
        </NavLink>
      )
    );
  };

  const renderCollapse = (collapses) =>
    // label: the visible name when it must differ from name (name also picks the count)
    collapses.map(({ name, label, collapse, route, href, key }) => {
      let returnValue;

      if (collapse) {
        returnValue = (
          <SidenavItem
            key={key}
            name={t(name)}
            active={key === itemName || pathname.includes(key)}
            open={openNestedCollapse === name}
            count={getCount(name)}
            onClick={() =>
              openNestedCollapse === name
                ? setOpenNestedCollapse(false)
                : setOpenNestedCollapse(name)
            }
          >
            {renderNestedCollapse(collapse)}
          </SidenavItem>
        );
      } else {
        returnValue = href ? (
          <Link
            href={href}
            key={key}
            target="_blank"
            rel="noreferrer"
            sx={{ textDecoration: "none" }}
          >
            <SidenavItem name={t(label || name)} active={key === itemName} count={getCount(name)} />
          </Link>
        ) : (
          <NavLink to={route} key={key} style={{ textDecoration: "none" }}>
            <SidenavItem name={t(label || name)} active={isItemActive(key, route)} count={getCount(name)} />
          </NavLink>
        );
      }
      return <SidenavList key={key}>{returnValue}</SidenavList>;
    });

  const renderRoutes = filteredRoutes.map(
    ({ type, name, icon, title, collapse, noCollapse, key, href, route }) => {
      let returnValue;

      if (type === "collapse") {
        if (href) {
          returnValue = (
            <Link
              href={href}
              key={key}
              target="_blank"
              rel="noreferrer"
              sx={{ textDecoration: "none" }}
            >
              <SidenavCollapse
                name={t(name)}
                icon={icon}
                active={key === collapseName}
                noCollapse={noCollapse}
                count={getCount(name)}
              />
            </Link>
          );
        } else if (noCollapse && route) {
          returnValue = (
            <NavLink to={route} key={key} style={{ textDecoration: "none" }}>
              <SidenavCollapse
                name={t(name)}
                icon={icon}
                noCollapse={noCollapse}
                active={key === collapseName}
                count={getCount(name)}
              >
                {collapse ? renderCollapse(collapse) : null}
              </SidenavCollapse>
            </NavLink>
          );
        } else {
          returnValue = (
            <SidenavCollapse
              key={key}
              name={t(name)}
              icon={icon}
              active={key === collapseName || pathname.includes(key)}
              open={openCollapse === key}
              onClick={() => (openCollapse === key ? setOpenCollapse(false) : setOpenCollapse(key))}
              count={getCount(name)}
            >
              {collapse ? renderCollapse(collapse) : null}
            </SidenavCollapse>
          );
        }
      } else if (type === "title") {
        returnValue = (
          <SoftTypography
            key={key}
            display="block"
            variant="caption"
            fontWeight="bold"
            textTransform="uppercase"
            opacity={0.6}
            pl={3}
            mt={2}
            mb={1}
            ml={1}
          >
            {t(title)}
          </SoftTypography>
        );
      } else if (type === "divider") {
        returnValue = <Divider key={key} />;
      }

      return returnValue;
    }
  );

  return (
    <>
    {/* Phones and tablets: tapping beside the open menu closes it */}
    {!miniSidenav && (
      <SoftBox
        onClick={() => setMiniSidenav(dispatch, true)}
        aria-hidden="true"
        sx={(theme) => ({
          display: { xs: "block", xl: "none" },
          position: "fixed",
          inset: 0,
          zIndex: theme.zIndex.drawer - 1,
          backgroundColor: "rgba(52, 71, 103, 0.25)",
        })}
      />
    )}
    <SidenavRoot {...rest} variant="permanent" ownerState={{ miniSidenav }}>
      <SoftBox pt={3} pb={1} px={4} textAlign="center" component={NavLink} to="/dashboard" display="flex" flexDirection="column" alignItems="center" justifyContent="center" sx={{ textDecoration: "none" }}>
        <SoftBox component="img" src={brand} alt="Rents.ma" width="6rem" sx={{ cursor: "pointer" }} />
        {/* Which side of rents.ma this is (sellers also book as travellers on the public site) */}
        {!miniSidenav && (
          <SoftTypography variant="caption" fontWeight="bold" sx={{ mt: 0.5, color: "#1e90ff", letterSpacing: "0.06em", textTransform: "uppercase", fontSize: "0.65rem" }}>
            {t("Partner portal")}
          </SoftTypography>
        )}
      </SoftBox>
      <Divider />
      <List>{renderRoutes}</List>

      {/* Help, always one tap away (2026-12-01) */}
      {!miniSidenav && (
        <SoftBox mt="auto" mx={2} mb={2} p={2} sx={{ borderRadius: "0.9rem", backgroundColor: "rgba(30,144,255,0.06)", border: "1px solid rgba(30,144,255,0.15)", whiteSpace: "normal", overflowWrap: "anywhere", "& *": { whiteSpace: "normal" } }}>
          <SoftTypography variant="button" fontWeight="bold" display="block" color="dark">
            {t("Need help?")}
          </SoftTypography>
          <SoftTypography variant="caption" color="text" display="block" sx={{ lineHeight: 1.5, mb: 1 }}>
            {t("Our team in Tamraght answers sellers by email and WhatsApp.")}
          </SoftTypography>
          <SoftBox display="flex" flexDirection="column" gap={0.5}>
            <Link href="mailto:contact@rents.ma" sx={{ fontSize: "0.75rem", fontWeight: 600, color: "#1e90ff" }}>
              contact@rents.ma
            </Link>
            <Link href="https://wa.me/212673044836" target="_blank" rel="noopener noreferrer" sx={{ fontSize: "0.75rem", fontWeight: 600, color: "#1ebe5a" }}>
              WhatsApp +212 673-044836
            </Link>
            <Link href={i18n.language?.startsWith("fr") ? "https://rents.ma/fr" : "https://rents.ma"} target="_blank" rel="noopener noreferrer" sx={{ fontSize: "0.75rem", fontWeight: 600, color: "#67748e" }}>
              {t("Open rents.ma")} ↗
            </Link>
          </SoftBox>
        </SoftBox>
      )}
    </SidenavRoot>
    </>
  );
}

Sidenav.propTypes = {
  routes: PropTypes.arrayOf(PropTypes.object).isRequired,
  hasStore: PropTypes.bool.isRequired, 
  
  reservationUpcoming: PropTypes.number,
  reservationEndingToday: PropTypes.number,
  reservationActive: PropTypes.number,
  reservationCompleted: PropTypes.number,
  
};

export default Sidenav;