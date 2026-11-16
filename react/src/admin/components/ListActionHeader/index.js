import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import AddIcon from "@mui/icons-material/Add";

// Soft UI Dashboard PRO React components
import SoftBox from "components/SoftBox";
import SoftButton from "components/SoftButton";

// "New reservation / New listing / ..." button above each list.
// (A "More Action" button used to sit next to it: white text on white, showing template
// items such as "Status: Paid" that did nothing. It was removed.)
function ListActionHeader({ title, clickAddHandler }) {
  const { t } = useTranslation();

  return (
    <SoftBox display="flex" justifyContent="flex-end" mb={{ xs: 2, md: 5 }}>
      <SoftButton variant="gradient" color="info" onClick={clickAddHandler} startIcon={<AddIcon />}>
        {t(title)}
      </SoftButton>
    </SoftBox>
  );
}

ListActionHeader.propTypes = {
  title: PropTypes.string.isRequired,
  clickAddHandler: PropTypes.func.isRequired,
};

export default ListActionHeader;
