import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import AddIcon from "@mui/icons-material/Add";

// Soft UI Dashboard PRO React components
import SoftBox from "components/SoftBox";
import SoftButton from "components/SoftButton";

// "New reservation / New listing / ..." button above each list.
// (A "More Action" button used to sit next to it: white text on white, showing template
// items such as "Status: Paid" that did nothing. It was removed.)
// `extra`: optional buttons shown before it (e.g. "Export (Excel)").
function ListActionHeader({ title, clickAddHandler, extra = null }) {
  const { t } = useTranslation();

  return (
    <SoftBox display="flex" flexWrap="wrap" gap={1} justifyContent="flex-end" mb={{ xs: 2, md: 5 }}>
      {extra}
      <SoftButton variant="gradient" color="info" onClick={clickAddHandler} startIcon={<AddIcon />}>
        {t(title)}
      </SoftButton>
    </SoftBox>
  );
}

ListActionHeader.propTypes = {
  title: PropTypes.string.isRequired,
  clickAddHandler: PropTypes.func.isRequired,
  extra: PropTypes.node,
};

export default ListActionHeader;
