 
/* eslint-disable react/prop-types */

 

import { useState, useEffect } from "react";

// @mui material components
import Card from "@mui/material/Card";
import Grid from "@mui/material/Grid";
import Stack from "@mui/material/Stack";
import Avatar from "@mui/material/Avatar";
import { Iconify } from 'components/iconify';

// Material Dashboard 2 PRO React components
import SoftBox from "components/SoftBox";
import { useTranslation } from 'react-i18next';
import SoftTypography from "components/SoftTypography";
import SoftAvatar from "components/SoftAvatar";
import SoftButton from "components/SoftButton";
import SoftAlert from "components/SoftAlert";
import SoftInput from "components/SoftInput";
import InitialsAvatar from 'components/InitialsAvatar';
// Services and Context
import AuthService from "services/auth-service";
import CrudService from "services/cruds-service";

function Header({ user, isDemo }) {
  const [image, setImage] = useState(user.profile_image || "");
  const [fileState, setFileState] = useState(null);
  const [imageUrl, setImageUrl] = useState(null);
  const [imageFailed, setImageFailed] = useState(false);
  const [notification, setNotification] = useState({ value: false, color: "info", message: "" });
  const [error, setError] = useState(null);
  const [isImageSelected, setIsImageSelected] = useState(false);
  const { t } = useTranslation();

  useEffect(() => {
    // (It also called authContext.getRole(), which does not exist and whose result was never
    // shown: it only put "getRole is not a function" in the console.)
    if (user) {
      setImage(user.profile_image);
    }
  }, [user]);

  useEffect(() => {
    if (notification.value === true) {
      const timer = setTimeout(() => {
        setNotification({ value: false, color: "info", message: "" });
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  const changeHandler = (e) => {
    const formData = new FormData();
    formData.append("attachment", e.target.files[0]);
    setFileState(formData);
    setImageUrl(URL.createObjectURL(e.target.files[0])); // Display selected image immediately
    setIsImageSelected(true);

  };

  const submitHandler = async (e) => {
    e.preventDefault();
    if (isDemo) {
      setNotification({
        value: true,
        color: "secondary",
        message: "You cannot update the profile image in demo version",
      });
      return;
    }
    try {
      const { url } = await CrudService.imageUpload(fileState);
      const userData = {
        data: {
          type: "profile",
          attributes: {
            profile_image: url,
          },
        },
      };
      await AuthService.updateProfile(JSON.stringify(userData));
      setNotification({
        value: true,
        color: "info",
        message: "Your profile has been updated",
      });
      const profileImageUrl = url;
      setImage(profileImageUrl); // Update the image state with the new URL
      setImageUrl(null); // Clear the imageUrl to fallback to image
      setIsImageSelected(false);

    } catch (err) {
      setError(err.errors ? err.errors[0].detail : err.message);
    }
  };



    // Conditional rendering for Edit and Save buttons
    const renderEditOrSaveButton = isImageSelected ? (
      <>
        <Stack
          direction="row"
          alignItems="center"
          onClick={() => document.getElementById('profile-image-upload').click()}
          sx={{
            typography: 'caption',
            cursor: 'pointer',
            '&:hover': { opacity: 0.72 },
          }}
        >
          <Iconify icon="carbon:edit" sx={{ mr: 1 }} />
          {t('Edit')}
        </Stack>
  
        <SoftButton
          color="info"
          size="small"
          type="submit"
          variant="gradient"
          onClick={submitHandler}
          sx={{ ml: 2 }}
        >
          {t('Save')}
        </SoftButton>
      </>
    ) : (
      <Stack
        direction="row"
        alignItems="center"
        onClick={() => document.getElementById('profile-image-upload').click()}
        sx={{
          typography: 'caption',
          cursor: 'pointer',
          '&:hover': { opacity: 0.72 },
        }}
      >
        <Iconify icon="carbon:edit" sx={{ mr: 1 }} />
        {t('Edit')}
      </Stack>
    );
  
  

  return (
    <>
      <Card id="profile">
        <SoftBox p={2} component="form" onSubmit={submitHandler} encType="multipart/form-data">
          <Grid container spacing={3} display="flex" alignItems="center">
            <Grid item>



              <SoftBox width="4rem" >

                  {/* Photo, or initials when there is none / it does not load (the default
                      "admin.jpg" placeholder does not exist: a broken image showed) */}
                  {imageUrl || (image && !/admin\.jpg$/.test(image) && !imageFailed) ? (
                    <img
                      src={imageUrl ?? `${process.env.REACT_APP_IMAGE_BASE_URL}${image}`}
                      alt=""
                      onError={() => setImageFailed(true)}
                      style={{ width: 60, height: 60, borderRadius: "50%", objectFit: "cover" }}
                    />
                  ) : (
                    <InitialsAvatar name={user.name || `${user.first_name || ""} ${user.last_name || ""}`.trim() || user.email} size={60} />
                  )}
              </SoftBox>

              <input
                type="file"
                accept="image/*"
                onChange={changeHandler}
                id="profile-image-upload"
                style={{ display: 'none' }}
              />
            </Grid>
            <Grid item xs>
              {/* Who is signed in (the card showed only the photo and "Edit") */}
              <SoftBox sx={{ ml: { xs: 0, sm: 1 } }}>
                <SoftBox display="flex" alignItems="center" gap={1} flexWrap="wrap">
                  <SoftTypography variant="h6" fontWeight="bold" sx={{ lineHeight: 1.3 }}>
                    {user.name || `${user.first_name || ""} ${user.last_name || ""}`.trim() || user.email}
                  </SoftTypography>
                  <SoftTypography
                    component="span"
                    variant="caption"
                    fontWeight="bold"
                    sx={{ px: 1, py: 0.25, borderRadius: "0.5rem", color: "#1e90ff", backgroundColor: "rgba(30,144,255,0.1)", fontSize: "0.7rem" }}
                  >
                    {t("Partner account")}
                  </SoftTypography>
                </SoftBox>
                {user.email && (
                  <SoftTypography variant="button" color="text" fontWeight="regular" display="block" sx={{ overflowWrap: "anywhere" }}>
                    {user.email}
                  </SoftTypography>
                )}
                <Stack direction="row" alignItems="center" justifyContent="flex-start" sx={{ mt: 0.75 }}>
                  {renderEditOrSaveButton}
                </Stack>
              </SoftBox>
            </Grid>
          </Grid>
        </SoftBox>
      </Card>
      {notification.value && (
        <SoftAlert color={notification.color} mt="20px">
          <SoftTypography variant="body2" color="white">
            {t(notification.message)}
          </SoftTypography>
        </SoftAlert>
      )}
    </>
  );
}

export default Header;
