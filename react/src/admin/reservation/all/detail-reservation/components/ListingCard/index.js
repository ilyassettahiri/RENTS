import PropTypes from 'prop-types';
import Grid from "@mui/material/Grid";
import SoftBox from "components/SoftBox";
import SoftTypography from "components/SoftTypography";
import SoftBadge from "components/SoftBadge";
import Image from 'components/image';

function ListingCard({ title, picture, category, city, price, currency }) {
  const imageSource = picture 
    ? `${process.env.REACT_APP_IMAGE_LISTING_SMALL || ''}${picture}`
    : "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=400&q=80";

  const formattedPrice = price ? parseFloat(price).toFixed(2) : '0.00';
  const unitCurrency = currency || 'MAD';

  return (
    <SoftBox bgColor="grey-100" borderRadius="xl" p={2.5}>
      <Grid container spacing={2} alignItems="center">
        <Grid item xs={12} sm={3} md={2.5}>
          <Image
            src={imageSource}
            alt={title || "Rental Asset"}
            ratio="1/1"
            width="100%"
            sx={{ 
              borderRadius: '12px',
              boxShadow: ({ boxShadows: { md } }) => md,
              objectFit: "cover"
            }}
          />
        </Grid>

        <Grid item xs={12} sm={9} md={9.5}>
          <SoftBox display="flex" flexDirection="column" justifyContent="center">
            {category && (
              <SoftBox mb={0.5}>
                <SoftBadge badgeContent={category} color="dark" variant="caption" size="xs" />
              </SoftBox>
            )}

            <SoftTypography variant="h5" fontWeight="bold" color="dark" gutterBottom>
              {title || "Untitled Vehicle / Property"}
            </SoftTypography>

            <SoftBox display="flex" alignItems="center" gap={2}>
              {city && (
                <SoftTypography variant="button" color="text" fontWeight="medium">
                  📍 {city}
                </SoftTypography>
              )}

              <SoftTypography variant="subtitle2" fontWeight="bold" color="info">
                {formattedPrice} {unitCurrency} / day
              </SoftTypography>
            </SoftBox>
          </SoftBox>
        </Grid>
      </Grid>
    </SoftBox>
  );
}

ListingCard.propTypes = {
  title: PropTypes.string,
  picture: PropTypes.string,
  category: PropTypes.string,
  city: PropTypes.string,
  price: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  currency: PropTypes.string,
};

export default ListingCard;