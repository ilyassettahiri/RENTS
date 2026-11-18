import PropTypes from 'prop-types';

// @mui material components
import Grid from "@mui/material/Grid";

// Soft UI Dashboard PRO React components
import SoftBox from "components/SoftBox";
import SoftTypography from "components/SoftTypography";
import Image from 'components/image';
import LISTING_PLACEHOLDER from "utils/listing-placeholder";

function OrderInfo({ title, picture }) {
  // Set up a clean fallback state for missing listing assets
  const imageSource = picture 
    ? `${process.env.REACT_APP_IMAGE_LISTING_SMALL}${picture}`
    : LISTING_PLACEHOLDER; // Vehicle/Inventory placeholder fallback

  return (
    <Grid container spacing={2} alignItems="center">
      <Grid item xs={12}>
        <SoftBox display="flex" alignItems="center">
          
          {/* Inventory Thumbnail Frame */}
          <SoftBox mr={2.5} width="5rem" minWidth="5rem">
            <Image
              src={imageSource}
              alt={title || "Listing Asset"}
              ratio="1/1"
              width="100%"
              sx={{ 
                borderRadius: '12px',
                boxShadow: ({ boxShadows: { md } }) => md,
                objectFit: "cover"
              }}
            />
          </SoftBox>

          {/* Core Relational Text Metadata */}
          <SoftBox lineHeight={1.4}>
            
            
            <SoftBox mt={0.25}>
              <SoftTypography variant="h5" fontWeight="bold" color="dark">
                {title || "N/A"}
              </SoftTypography>
            </SoftBox>
          </SoftBox>

        </SoftBox>
      </Grid>
    </Grid>
  );
}

OrderInfo.propTypes = {
  title: PropTypes.string,
  picture: PropTypes.string,
};

OrderInfo.defaultProps = {
  title: "Deleted Inventory Item",
  picture: "",
};

export default OrderInfo;