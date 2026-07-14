import { useState, useEffect } from "react";

// @mui material components
import Grid from "@mui/material/Grid";

// Soft UI Dashboard PRO React components
import SoftBox from "components/SoftBox";

// settings page components
import Sidenav from "admin/settings/account/components/Sidenav";
import Header from "admin/settings/account/components/Header";
import BasicInfo from "admin/settings/account/components/BasicInfo";
import Sessions from "admin/settings/account/components/Sessions";
import DeleteAccount from "admin/settings/account/components/DeleteAccount";

import AuthService from "services/auth-service";

function Account() {
  const [user, setUser] = useState({
    id: '',
    name: '',
    firstName: '',
    lastName: '',
    emailAddress: '',
    phoneNumber: '',
    birthday: null,
    gender: '',
    streetAddress: '',
    zipCode: '',
    city: '',
    country: '',
    oldPassword: '',
    newPassword: '',
    confirmNewPassword: '',
    profile_image: '',
  });

  useEffect(() => {
    let isMounted = true;

    async function fetchProfileData() {
      try {
        const response = await AuthService.getProfile();
        
        // Safety checks to make sure structural attributes exist inside response
        if (response && response.data && isMounted) {
          const attributes = response.data.attributes || {};
          
          setUser((prevUser) => ({
            ...prevUser,
            id: response.data.id || '',
            name: attributes.name || '',
            profile_image: attributes.profile_image || '',
            firstName: attributes.first_name || '',
            lastName: attributes.last_name || '',
            emailAddress: attributes.email || '',
            phoneNumber: attributes.phone_number || '',
            birthday: attributes.birthday ? new Date(attributes.birthday) : null,
            gender: attributes.gender || '',
            streetAddress: attributes.address || '',
            zipCode: attributes.zip || '',
            city: attributes.city || '',
            country: attributes.country || '',
            oldPassword: "",
            newPassword: "",
            confirmNewPassword: "",
          }));
        }
      } catch (err) {
        console.error("Failed to fetch user settings profile:", err);
      }
    }

    fetchProfileData();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <SoftBox mt={4}>
      <Grid container spacing={3}>
        <Grid item xs={12} lg={3}>
          <Sidenav />
        </Grid>
        <Grid item xs={12} lg={9}>
          <SoftBox mb={3}>
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <Header user={user} />
              </Grid>
              
              <Grid item xs={12}>
                <BasicInfo user={user} />
              </Grid>
              
              <Grid item xs={12}>
                <Sessions />
              </Grid>
              
              <Grid item xs={12}>
                <DeleteAccount />
              </Grid>
            </Grid>
          </SoftBox>
        </Grid>
      </Grid>
    </SoftBox>
  );
}

export default Account;