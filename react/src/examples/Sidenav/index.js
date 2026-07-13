import { useEffect, useState } from "react";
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
import { useSoftUIController, setMiniSidenav } from "context";

const imagePath = process.env.REACT_APP_IMAGE_PATH || '';
const brand = `${imagePath}/logo-ct.png`;

export { brand };

function Sidenav({  
  routes, 
  hasStore,
  listingAll = 0, 
  listingCompleted = 0, 
  listingDraft = 0, 
  listingBoosted = 0, 
  reservationUpcoming = 0, 
  reservationCheckout = 0, 
  reservationCurrently = 0, 
  reservationAll = 0,
  ...rest 
}) {
  const { t } = useTranslation();
  const location = useLocation();
  const { pathname } = location;

  const [controller, dispatch] = useSoftUIController();
  const { miniSidenav } = controller;

  const collapseName = pathname.split("/").slice(1)[0];
  const itemName = pathname.split("/").slice(1)[1];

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
      case "All":
        return listingAll;
      case "Completed":
        return listingCompleted;
      case "Draft":
        return listingDraft;
      case "Boosted":
        return listingBoosted;
      case "Upcoming":
        return reservationUpcoming;
      case "Checking out":
        return reservationCheckout;
      case "Currently hosting":
        return reservationCurrently;
      case "All Reservations":
        return reservationAll;
      default:
        return undefined;
    }
  };
  
  const filteredRoutes = routes.map((route) => {
    if (route.key === "store" && route.collapse) {
      return {
        ...route,
        collapse: route.collapse.filter((r) => {
          if (r.key === "create-store" && hasStore) return false;
          if (r.key === "detail-store" && !hasStore) return false;
          return true;
        }),
      };
    }
    return route;
  });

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
            <SidenavItem name={t(name)} active={key === itemName || pathname.includes(route)} count={getCount(name)} />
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
  listingAll: PropTypes.number,
  listingCompleted: PropTypes.number,
  listingDraft: PropTypes.number,
  listingBoosted: PropTypes.number,
  reservationUpcoming: PropTypes.number,
  reservationCheckout: PropTypes.number,
  reservationCurrently: PropTypes.number,
  reservationAll: PropTypes.number,
};

export default Sidenav;