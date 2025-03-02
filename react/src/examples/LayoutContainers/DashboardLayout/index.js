
import { useState, useEffect, useMemo, useContext } from "react";

import CrudService from "services/cruds-service";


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



function DashboardLayout({  }) {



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

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  


  const [hasStore, setHasStore] = useState(undefined); // Initialize hasStore state



  useEffect(() => {
    const fetchData = async () => {
      try {
        if (!authContext.isAuthenticated) return;
  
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
        // ability.update(rules);
  
        // Fetch Listings
        const listingsResponse = await CrudService.getListings();
        const listings = listingsResponse.data;
        setListingAll(listings.length);
        setListingCompleted(listings.filter(listing => listing.attributes.status === 'completed').length);
        setListingDraft(listings.filter(listing => listing.attributes.status === 'inactive').length);
        setListingBoosted(listings.filter(listing => listing.attributes.status === 'boosted').length);
  
        // Fetch Reservations
        const reservationsResponse = await CrudService.getReservations();
        const reservations = reservationsResponse.data;
        setReservationUpcoming(reservations.filter(res => res.attributes.status === 'pending').length);
        setReservationCurrently(reservations.filter(res => res.attributes.status === 'active').length);
        setReservationCheckout(reservations.filter(res => res.attributes.status === 'completed').length);
        setReservationAll(reservations.length);
  
        setIsLoading(false); // Data fetching complete
      } catch (err) {
        console.error('Error fetching data:', err);
        setError(err);
        setIsLoading(false);
      }
    };
  
    fetchData();
  }, [authContext.isAuthenticated]);
  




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


export default DashboardLayout;