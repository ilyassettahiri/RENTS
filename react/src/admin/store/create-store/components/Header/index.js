import { useEffect, useState } from "react";
import PropTypes from 'prop-types';

// @mui material components
import Card from "@mui/material/Card";
import Grid from "@mui/material/Grid";
import IconButton from "@mui/material/IconButton";
import EditIcon from "@mui/icons-material/Edit";

// Soft UI Dashboard PRO React components
import SoftBox from "components/SoftBox";
import SoftTypography from "components/SoftTypography";

const imagePath = process.env.REACT_APP_IMAGE_BASE_URL || '';

// name / publicUrl (optional): the store's name and its rents.ma page, shown next to the logo
// (that bar was empty).
function Header({ profileImage, backgroundImage, onProfileImageChange, onBackgroundImageChange, name = "", publicUrl = "", viewLabel = "View on rents.ma" }) {
  const defaultImage = `${imagePath}/curved9.jpg`;

  const [profilePreview, setProfilePreview] = useState(defaultImage);
  const [backgroundPreview, setBackgroundPreview] = useState(defaultImage);

  // Safe Profile Image Preview & Cleanup
  useEffect(() => {
    if (!profileImage) {
      setProfilePreview(defaultImage);
      return;
    }

    if (typeof profileImage === 'object') {
      const objectUrl = URL.createObjectURL(profileImage);
      setProfilePreview(objectUrl);

      return () => URL.revokeObjectURL(objectUrl);
    }

    setProfilePreview(`${imagePath}${profileImage}`);
  }, [profileImage, defaultImage]);

  // Safe Background Image Preview & Cleanup
  useEffect(() => {
    if (!backgroundImage) {
      setBackgroundPreview(defaultImage);
      return;
    }

    if (typeof backgroundImage === 'object') {
      const objectUrl = URL.createObjectURL(backgroundImage);
      setBackgroundPreview(objectUrl);

      return () => URL.revokeObjectURL(objectUrl);
    }

    setBackgroundPreview(`${imagePath}${backgroundImage}`);
  }, [backgroundImage, defaultImage]);

  return (
    <SoftBox position="relative">
      <SoftBox
        display="flex"
        alignItems="center"
        position="relative"
        minHeight="24rem"
        borderRadius="xl"
        sx={{
          backgroundImage: `url(${backgroundPreview})`,
          backgroundSize: "cover",
          backgroundPosition: "50%",
          overflow: "hidden",
          cursor: "pointer",
        }}
        onClick={() => document.getElementById('background-image-upload').click()}
      >
        <input
          accept="image/*"
          id="background-image-upload"
          type="file"
          style={{ display: "none" }}
          onChange={onBackgroundImageChange}
        />
        <IconButton
          component="span"
          sx={{ position: "absolute", top: 16, right: 16, color: "white" }}
        >
          <EditIcon />
        </IconButton>
      </SoftBox>

      <Card
        sx={{
          backdropFilter: `saturate(200%) blur(30px)`,
          backgroundColor: ({ functions: { rgba }, palette: { white } }) => rgba(white.main, 0.8),
          boxShadow: ({ boxShadows: { navbarBoxShadow } }) => navbarBoxShadow,
          position: "relative",
          mt: -5,
          mx: 3,
          pt: 1,
          px: 1,
        }}
      >
        <Grid container spacing={3} alignItems="center">
          <Grid item>
            <SoftBox
              position="relative"
              display="inline-block"
              onClick={(e) => {
                e.stopPropagation();
                document.getElementById('profile-image-upload').click();
              }}
              sx={{ cursor: "pointer" }}
            >
              <img
                src={profilePreview}
                alt="profile-image"
                style={{
                  width: 70,
                  height: 70,
                  borderRadius: '15px',
                  objectFit: 'cover',
                }}
              />
              <input
                accept="image/*"
                id="profile-image-upload"
                type="file"
                style={{ display: "none" }}
                onChange={onProfileImageChange}
              />
              <IconButton
                component="span"
                sx={{ position: "absolute", top: 0, right: 0, color: "white" }}
              >
                <EditIcon />
              </IconButton>
            </SoftBox>
          </Grid>
          {(name || publicUrl) && (
            <Grid item xs sx={{ minWidth: 0 }}>
              {name && (
                <SoftTypography variant="h5" fontWeight="bold" noWrap>
                  {name}
                </SoftTypography>
              )}
              {publicUrl && (
                <SoftTypography
                  component="a"
                  href={publicUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="button"
                  color="info"
                  fontWeight="medium"
                  sx={{ display: "inline-flex", alignItems: "center", gap: 0.5 }}
                >
                  {viewLabel} ↗
                </SoftTypography>
              )}
            </Grid>
          )}
        </Grid>
      </Card>
    </SoftBox>
  );
}

Header.propTypes = {
  profileImage: PropTypes.oneOfType([PropTypes.object, PropTypes.string]),
  name: PropTypes.string,
  publicUrl: PropTypes.string,
  viewLabel: PropTypes.string,
  backgroundImage: PropTypes.oneOfType([PropTypes.object, PropTypes.string]),
  onProfileImageChange: PropTypes.func.isRequired,
  onBackgroundImageChange: PropTypes.func.isRequired,
};

export default Header;