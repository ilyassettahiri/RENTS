import PropTypes from 'prop-types';
import { useTranslation } from "react-i18next";
import { formatMAD } from "admin/listing/all/product-price-sample";
import Grid from "@mui/material/Grid";
import Box from "@mui/material/Box";
import SoftBox from "components/SoftBox";
import SoftTypography from "components/SoftTypography";
import SoftBadge from "components/SoftBadge";
import LISTING_PLACEHOLDER from "utils/listing-placeholder";
import { unitLabel, categoryLabel } from "utils/listing-labels";

function ListingCard({ title, picture, category, city, price, per, currency }) {
  const { t, i18n } = useTranslation();
  const imageSource = picture 
    ? `${process.env.REACT_APP_IMAGE_LISTING_SMALL || ''}${picture}`
    : LISTING_PLACEHOLDER;

  // same amounts as the bookings list ("1 200 MAD", not "1200.00 MAD")
  const formattedPrice = formatMAD(price || 0, i18n.language);

  return (
    <SoftBox bgColor="grey-100" borderRadius="xl" p={2.5}>
      <Grid container spacing={2} alignItems="center">
        <Grid item xs={12} sm={3} md={2.5}>
          <Box
            component="img"
            src={imageSource}
            alt={title || "Rental Asset"}
            loading="lazy"
            sx={{
              width: "100%",
              height: "100px", // or aspectRatio: "1/1"
              aspectRatio: "1/1",
              objectFit: "cover",
              borderRadius: "12px",
              boxShadow: ({ boxShadows: { md } }) => md,
              display: "block",
            }}
          />
        </Grid>

        <Grid item xs={12} sm={9} md={9.5}>
          <SoftBox display="flex" flexDirection="column" justifyContent="center">
            {category && (
              <SoftBox mb={0.5}>
                <SoftBadge badgeContent={categoryLabel(t, category)} color="dark" variant="caption" size="xs" />
              </SoftBox>
            )}

            <SoftTypography variant="h5" fontWeight="bold" color="dark" gutterBottom>
              {title || t("Untitled listing")}
            </SoftTypography>

            <SoftBox display="flex" alignItems="center" gap={2}>
              {city && (
                <SoftTypography variant="button" color="text" fontWeight="medium">
                  📍 {/* stored lowercase ("marrakech") */}{city.charAt(0).toUpperCase() + city.slice(1)}
                </SoftTypography>
              )}

              <SoftTypography variant="subtitle2" fontWeight="medium" >
                {formattedPrice} / {unitLabel(t, per, category)}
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
  per: PropTypes.string,
  currency: PropTypes.string,
};

export default ListingCard;