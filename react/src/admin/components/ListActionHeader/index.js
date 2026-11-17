import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import AddIcon from "@mui/icons-material/Add";

// Soft UI Dashboard PRO React components
import SoftBox from "components/SoftBox";
import SoftButton from "components/SoftButton";
import SoftTypography from "components/SoftTypography";

// "New reservation / New listing / ..." button above each list.
// (A "More Action" button used to sit next to it: white text on white, showing template
// items such as "Status: Paid" that did nothing. It was removed.)
// `extra`: optional buttons shown before it (e.g. "Export (Excel)").
// `heading` / `subheading`: optional page title and one-line summary on the left (the list
// pages had no title).
function ListActionHeader({ title, clickAddHandler, extra = null, heading = null, subheading = null }) {
  const { t } = useTranslation();

  return (
    <SoftBox
      display="flex"
      flexWrap="wrap"
      gap={1.5}
      justifyContent={heading ? "space-between" : "flex-end"}
      alignItems="flex-end"
      mb={{ xs: 2, md: heading ? 3 : 5 }}
    >
      {heading && (
        <SoftBox minWidth={0}>
          <SoftTypography variant="h4" fontWeight="bold" lineHeight={1.2}>
            {heading}
          </SoftTypography>
          {subheading && (
            <SoftTypography variant="button" color="text" fontWeight="regular">
              {subheading}
            </SoftTypography>
          )}
        </SoftBox>
      )}
      <SoftBox display="flex" flexWrap="wrap" gap={1} justifyContent="flex-end">
        {extra}
        <SoftButton variant="gradient" color="info" onClick={clickAddHandler} startIcon={<AddIcon />}>
          {t(title)}
        </SoftButton>
      </SoftBox>
    </SoftBox>
  );
}

ListActionHeader.propTypes = {
  title: PropTypes.string.isRequired,
  clickAddHandler: PropTypes.func.isRequired,
  extra: PropTypes.node,
  heading: PropTypes.node,
  subheading: PropTypes.node,
};

export default ListActionHeader;
