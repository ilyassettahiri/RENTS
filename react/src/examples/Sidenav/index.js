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
  const { t } = useTranslation();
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
    collapses.map(({ name, collapse, route, href, key }) => {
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
            <SidenavItem name={t(name)} active={key === itemName} count={getCount(name)} />
          </Link>
        ) : (
          <NavLink to={route} key={key} style={{ textDecoration: "none" }}>
            <SidenavItem name={t(name)} active={isItemActive(key, route)} count={getCount(name)} />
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
    <SidenavRoot {...rest} variant="permanent" ownerState={{ miniSidenav }}>
      <SoftBox pt={3} pb={1} px={4} textAlign="center" component={NavLink} to="/dashboard" display="flex" alignItems="center" justifyContent="center">
        <SoftBox component="img" src={brand} alt="Rents.ma" width="6rem" sx={{ cursor: "pointer" }} />
      </SoftBox>
      <Divider />
      <List>{renderRoutes}</List>
    </SidenavRoot>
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