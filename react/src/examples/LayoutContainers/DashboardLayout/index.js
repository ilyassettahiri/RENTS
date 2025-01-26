
import { useState, useEffect, useMemo, useContext } from "react";

// react-router components
import { Routes, Route, Navigate, useLocation, useNavigate } from "react-router-dom";

import routes from "routes";
import PropTypes from "prop-types";
import AuthService from "services/auth-service";
import { getPermissions } from "config/Permissions";
import { Outlet } from 'react-router-dom';

// Soft UI Dashboard PRO React components
import SoftBox from "components/SoftBox";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import Sidenav from "examples/Sidenav";

import Footer from "examples/Footer";

import { useSoftUIController, AuthContext } from "context";



function DashboardLayout({ children }) {
  const [controller] = useSoftUIController();
  const { miniSidenav } = controller;

  const [userDetails, setUserDetails] = useState({ name: "",email:"", image: "", emailVerified: true , userId: null, });


  const [listingAll, setListingAll] = useState(0);
  const [listingCompleted, setListingCompleted] = useState(0);
  const [listingDraft, setListingDraft] = useState(0);
  const [listingBoosted, setListingBoosted] = useState(0);


  const [reservationUpcoming, setReservationUpcoming] = useState(0);
  const [reservationCheckout, setReservationCheckout] = useState(0);
  const [reservationCurrently, setReservationCurrently] = useState(0);
  const [reservationAll, setReservationAll] = useState(0);


  const authContext = useContext(AuthContext);




  const [hasStore, setHasStore] = useState(undefined); // Initialize hasStore state



  useEffect(() => {
    if (!authContext.isAuthenticated) return;
    (async () => {
      const id = await authContext.getCurrentUser();
      const response = await AuthService.getProfile();
      setUserDetails({
        name: response.data.attributes.name,
        email: response.data.attributes.email,
        emailVerified: response.data.attributes.email_verified_at,
        userId: response.data.attributes.id,

        image: response.data.attributes.profile_image,
      });

      // Set hasStore state based on user profile
      const userHasStore = response.data.attributes.has_store;
      setHasStore(userHasStore);

      


      const rules = await getPermissions(id);
      //ability.update(rules);
    })();
  }, [authContext.isAuthenticated]);


    const [isLoadingListings, setIsLoadingListings] = useState(true); // Loading state for listings
    const [isLoadingReservations, setIsLoadingReservations] = useState(true); // Loading state for reservations
  

  useEffect(() => {
    const fetchListings = async () => {
      try {
        const response = await CrudService.getListings();
        const listings = response.data;
  
        const allistingCount = listings.length;
        const completedCount = listings.filter((listing) => listing.attributes.status === 'completed').length;
        const draftCount = listings.filter((listing) => listing.attributes.status === 'inactive').length;
        const boostedCount = listings.filter((listing) => listing.attributes.status === 'boosted').length;
  
        setListingAll(allistingCount);
        setListingCompleted(completedCount);
        setListingDraft(draftCount);
        setListingBoosted(boostedCount);
      } catch (error) {
        console.error('Error fetching listings:', error);
      } finally {
        setIsLoadingListings(false);
      }
    };
  
    fetchListings();
  }, []);
  


  useEffect(() => {
    const fetchReservations = async () => {
      try {
        const response = await CrudService.getReservations();
        const reservations = response.data;
  
        const upcomingCount = reservations.filter((res) => res.attributes.status === 'pending').length;
        const currentlyCount = reservations.filter((res) => res.attributes.status === 'active').length;
        const checkoutCount = reservations.filter((res) => res.attributes.status === 'completed').length;
        const allreservationCount = reservations.length;
  
        setReservationUpcoming(upcomingCount);
        setReservationCurrently(currentlyCount);
        setReservationCheckout(checkoutCount);
        setReservationAll(allreservationCount);
      } catch (error) {
        console.error('Error fetching reservations:', error);
      } finally {
        setIsLoadingReservations(false);
      }
    };
  
    fetchReservations();
  }, []);





  return (
    <SoftBox
      sx={({ breakpoints, transitions, functions: { pxToRem } }) => ({
        px: { xs:1 , md:2 },
        position: "relative",
       

        [breakpoints.up("xl")]: {
          marginLeft: miniSidenav ? pxToRem(120) : pxToRem(300),
          transition: transitions.create(["margin-left", "margin-right"], {
            easing: transitions.easing.easeInOut,
            duration: transitions.duration.standard,
          }),
        },
      })}
    >



                        <DashboardNavbar userDetails={userDetails}/>
                       
                          <Sidenav
                            
                            routes={routes}
                            hasStore={hasStore}  

                              // Listing counts
                            listingAll={listingAll}
                            listingCompleted={listingCompleted}
                            listingDraft={listingDraft}
                            listingBoosted={listingBoosted}
                            // Reservation counts
                            reservationUpcoming={reservationUpcoming}
                            reservationCheckout={reservationCheckout}
                            reservationCurrently={reservationCurrently}
                            reservationAll={reservationAll}
                          
                          />
                          
                       


      
                          <Outlet />
                        <Footer />



    </SoftBox>
  );
}

// Typechecking props for the DashboardLayout
DashboardLayout.propTypes = {
  children: PropTypes.node.isRequired,
};

export default DashboardLayout;