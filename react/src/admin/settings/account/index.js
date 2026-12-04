import { useState, useEffect, useCallback, useContext } from "react";
import { AuthContext } from "context";
import { useLocation } from "react-router-dom";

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
  // Links like /settings/account#sessions (from Security > Manage devices): scroll to that
  // section once it is on the page (the browser can't: the sections load after the page).
  const { hash } = useLocation();
  useEffect(() => {
    if (!hash) return undefined;
    let tries = 0;
    const timer = setInterval(() => {
      const el = document.getElementById(hash.slice(1));
      tries += 1;
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
        clearInterval(timer);
      } else if (tries > 20) clearInterval(timer);
    }, 150);
    return () => clearInterval(timer);
  }, [hash]);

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
    // Seller Specific Fields
    storeName: '',
    businessEmail: '',
    businessPhone: '',
    bio: '',
    taxId: '', // ICE / Business Registration Number
    website: '',
    facebook: '',
    instagram: '',
    whatsapp: '',
    isSeller: false,
  });

  const [loading, setLoading] = useState(true);

  // Function to re-fetch or sync state after update
  const fetchProfileData = useCallback(async (isMounted = true) => {
    try {
      setLoading(true);
      const response = await AuthService.getProfile();

      if (response && response.data && isMounted) {
        const root = response.data.data || response.data;
        const attributes = root.attributes || root;
        const sellerInfo = attributes.seller || attributes.seller_info || {};
        // Older accounts only have a full name ("ilyass"): split it so First / Last name are not
        // empty required fields that had to be typed again before any save (2026-12-02)
        const nameParts = String(attributes.name || "").trim().split(/\s+/).filter(Boolean);

        setUser((prevUser) => ({
          ...prevUser,
          id: root.id || '',
          name: attributes.name || '',
          profile_image: attributes.profile_image || attributes.avatar || sellerInfo.logo || '',
          firstName: attributes.first_name || nameParts[0] || '',
          // Also when only the first name was saved ("ilyass" + full name "ilyass ettahiri"): the
          // last name was empty and blocked every save until typed again.
          lastName:
            attributes.last_name ||
            (nameParts.length > 1 &&
            (!attributes.first_name || nameParts[0].toLowerCase() === String(attributes.first_name).trim().toLowerCase())
              ? nameParts.slice(1).join(' ')
              : ''),
          emailAddress: attributes.email || '',
          phoneNumber: attributes.phone_number || attributes.phone || '',
          birthday: attributes.birthday ? new Date(attributes.birthday) : null,
          gender: attributes.gender || '',
          streetAddress: attributes.address || sellerInfo.address || '',
          zipCode: attributes.zip || sellerInfo.zip || '',
          city: attributes.city || sellerInfo.city || '',
          country: attributes.country || sellerInfo.country || '',
          oldPassword: "",
          newPassword: "",
          confirmNewPassword: "",

          // Seller attributes mapping
          storeName: sellerInfo.store_name || sellerInfo.company_name || attributes.store_name || '',
          businessEmail: sellerInfo.business_email || attributes.email || '',
          businessPhone: sellerInfo.business_phone || attributes.phone_number || '',
          bio: sellerInfo.bio || sellerInfo.description || '',
          taxId: sellerInfo.tax_id || sellerInfo.ice || '',
          website: sellerInfo.website || '',
          facebook: sellerInfo.facebook || '',
          instagram: sellerInfo.instagram || '',
          whatsapp: sellerInfo.whatsapp || '',
          isSeller: Boolean(sellerInfo.id || attributes.is_seller),
        }));
      }
    } catch (err) {
      console.error("Failed to fetch user & seller profile:", err);
    } finally {
      if (isMounted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;
    fetchProfileData(isMounted);

    return () => {
      isMounted = false;
    };
  }, [fetchProfileData]);

  // After a save: reload this page's form, and the shared profile too, so the navbar's
  // name and picture update (they used to refresh only because every page change
  // re-downloaded the profile).
  const authContext = useContext(AuthContext);
  const handleProfileUpdate = useCallback(async () => {
    await fetchProfileData();
    authContext.fetchUserData();
  }, [fetchProfileData, authContext]);

  // Handler to update local user/seller state
  const handleUserChange = (updatedFields) => {
    setUser((prev) => ({
      ...prev,
      ...updatedFields,
    }));
  };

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
                <Header 
                  user={user} 
                  setUser={setUser} 
                  onProfileUpdate={handleProfileUpdate} 
                  loading={loading}
                />
              </Grid>
              
              <Grid item xs={12}>
                <BasicInfo 
                  user={user} 
                  onUserChange={handleUserChange} 
                  onProfileUpdate={handleProfileUpdate}
                />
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