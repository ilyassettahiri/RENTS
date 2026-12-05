// prop-types is a library for typechecking of props
import PropTypes from "prop-types";

// @mui material components
import Card from "@mui/material/Card";
import Grid from "@mui/material/Grid";
import Icon from "@mui/material/Icon";

import ProductPriceSample from "admin/listing/all/product-price-sample";

// Soft UI Dashboard PRO React components
import SoftBox from "components/SoftBox";
import SoftTypography from "components/SoftTypography";

// Defaults as parameters: React 19 ignores defaultProps on function components, so bgColor was
// undefined, the card used its "coloured background" styles, and the Analytics cards showed white
// text on a white card (blank). The subtitle (percentage) was also never displayed.
function MiniStatisticsCard({
  bgColor = "white",
  title = { fontWeight: "medium", text: "" },
  count,
  percentage = { color: "success", text: "" },
  icon,
  isPrice = false,
}) {
  return (
    // Full height: cards side by side in a row had different heights
    <Card sx={{ height: "100%" }}>
      <SoftBox bgColor={bgColor} variant="gradient" height="100%">
        {/* Phones: two cards per row, so less padding and no icon (the title says what it is) */}
        <SoftBox p={{ xs: 2, sm: 3 }}>
          <Grid container alignItems="center" justifyContent="space-between">
            
            {/* Metadata Text Core (Left Side) */}
            <Grid item xs={12} sm={8}>
              <SoftBox 
                display="flex" 
                flexDirection="column" 
                gap={2} 
                lineHeight={1}
              >
                <SoftTypography
                  variant="button"
                  color={bgColor === "white" ? "text" : "white"}
                  opacity={bgColor === "white" ? 1 : 0.7}
                  fontWeight={title.fontWeight}
                >
                  {title.text}
                </SoftTypography>
                
                <SoftTypography
                  variant="h5"
                  fontWeight="bold"
                  color={bgColor === "white" ? "dark" : "white"}
                >
                  {isPrice ? (
                    <ProductPriceSample price={count} />
                  ) : (
                    count
                  )}
                </SoftTypography>
                {percentage?.text ? (
                  <SoftTypography
                    variant="caption"
                    fontWeight="medium"
                    color={bgColor === "white" ? percentage.color || "text" : "white"}
                    mt={-1}
                  >
                    {percentage.text}
                  </SoftTypography>
                ) : null}
              </SoftBox>
            </Grid>

            {/* Icon Visual Indicator Frame (Right Side) */}
            <Grid item xs={4} display={{ xs: "none", sm: "flex" }} justifyContent="flex-end">
              <SoftBox
                variant="gradient"
                bgColor={bgColor === "white" ? icon.color : "white"}
                color={bgColor === "white" ? "white" : "dark"}
                width="2.5rem"
                height="2.5rem"
                borderRadius="md"
                display="flex"
                justifyContent="center"
                alignItems="center"
                shadow="md"
              >
                <Icon fontSize="small" color="inherit">
                  {icon.component}
                </Icon>
              </SoftBox>
            </Grid>

          </Grid>
        </SoftBox>
      </SoftBox>
    </Card>
  );
}

// Typechecking props for the MiniStatisticsCard
MiniStatisticsCard.propTypes = {
  bgColor: PropTypes.oneOf([
    "white",
    "primary",
    "secondary",
    "info",
    "success",
    "warning",
    "error",
    "dark",
  ]),
  title: PropTypes.shape({
    fontWeight: PropTypes.oneOf(["light", "regular", "medium", "bold"]),
    text: PropTypes.string,
  }),
  count: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  percentage: PropTypes.shape({
    color: PropTypes.oneOf([
      "primary",
      "secondary",
      "info",
      "success",
      "warning",
      "error",
      "dark",
      "white",
    ]),
    text: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  }),
  icon: PropTypes.shape({
    color: PropTypes.oneOf(["primary", "secondary", "info", "success", "warning", "error", "dark"]),
    component: PropTypes.node.isRequired,
  }).isRequired,
  isPrice: PropTypes.bool,
};

export default MiniStatisticsCard;