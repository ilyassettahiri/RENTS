import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";

// @mui material components
import Link from "@mui/material/Link";

// Soft UI Dashboard PRO React components
import SoftBox from "components/SoftBox";
import SoftTypography from "components/SoftTypography";

// Soft UI Dashboard PRO React base styles
import typography from "assets/theme/base/typography";

// Defaults as parameters: React 19's JSX runtime ignores Footer.defaultProps, so the "RENTS.ma"
// link went to "#" and the Contact / Blog links never showed (and "Contact us" pointed to
// rents.ma/contact/, a 404; the page is /contact-us).
const DEFAULT_COMPANY = { href: "https://rents.ma", name: "RENTS.ma" };
const DEFAULT_LINKS = [
  { href: "https://rents.ma/contact-us", name: "Contact us" },
  { href: "https://rents.ma/blog", name: "Blog" },
  { href: "https://rents.ma/terms-of-service", name: "Terms of service" },
];

function Footer({ company = DEFAULT_COMPANY, links = DEFAULT_LINKS }) {
  const { t } = useTranslation();
  const { href = "https://rents.ma", name = "RENTS.ma" } = company || {};
  const { size } = typography;

  // Safely map links with optional chaining
  const renderLinks = () =>
    (links || []).map((link, index) => (
      <SoftBox key={link?.name || index} component="li" px={2} lineHeight={1}>
        <Link href={link?.href || "https://rents.ma"} target="_blank" rel="noopener noreferrer">
          <SoftTypography variant="button" fontWeight="regular" color="text">
            {t(link?.name || "")}
          </SoftTypography>
        </Link>
      </SoftBox>
    ));

  return (
    <SoftBox
      width="100%"
      display="flex"
      flexDirection={{ xs: "column", lg: "row" }}
      justifyContent="space-between"
      alignItems="center"
      px={1.5}
    >
      <SoftBox
        display="flex"
        justifyContent="center"
        alignItems="center"
        flexWrap="wrap"
        color="text"
        fontSize={size.sm}
        px={1.5}
      >
        &copy; {new Date().getFullYear()},&nbsp;
        <Link href={href} target="_blank" rel="noreferrer">
          {name}
        </Link>
      </SoftBox>
      <SoftBox
        component="ul"
        sx={({ breakpoints }) => ({
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "center",
          listStyle: "none",
          mt: 3,
          mb: 0,
          p: 0,

          [breakpoints.up("lg")]: {
            mt: 0,
          },
        })}
      >
        {renderLinks()}
      </SoftBox>
    </SoftBox>
  );
}


// Typechecking props for the Footer
Footer.propTypes = {
  company: PropTypes.shape({
    href: PropTypes.string,
    name: PropTypes.string,
  }),
  links: PropTypes.arrayOf(
    PropTypes.shape({
      href: PropTypes.string,
      name: PropTypes.string,
    })
  ),
};

export default Footer;