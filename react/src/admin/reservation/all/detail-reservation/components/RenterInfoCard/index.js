import PropTypes from 'prop-types';
import SoftBox from "components/SoftBox";
import SoftTypography from "components/SoftTypography";
import { useTranslation } from 'react-i18next';

function RenterInfoCard({ renter }) {
  const { t } = useTranslation();

  return (
    <SoftBox display="flex" flexDirection="column" gap={1.5}>
      <SoftBox>
        <SoftTypography variant="caption" color="text" textTransform="uppercase" fontWeight="bold">
          {t('Full Name')}
        </SoftTypography>
        <SoftTypography variant="body2" fontWeight="bold" color="dark">
          {renter.name || t('N/A')}
        </SoftTypography>
      </SoftBox>

      <SoftBox>
        <SoftTypography variant="caption" color="text" textTransform="uppercase" fontWeight="bold">
          {t('Phone Number')}
        </SoftTypography>
        <SoftTypography variant="body2" fontWeight="medium">
          {renter.phone ? (
            <a href={`tel:${renter.phone}`} style={{ textDecoration: 'none', color: 'inherit' }}>
              📞 {renter.phone}
            </a>
          ) : t('N/A')}
        </SoftTypography>
      </SoftBox>

      <SoftBox>
        <SoftTypography variant="caption" color="text" textTransform="uppercase" fontWeight="bold">
          {t('Email')}
        </SoftTypography>
        <SoftTypography variant="body2" fontWeight="medium">
          {renter.email ? (
            <a href={`mailto:${renter.email}`} style={{ textDecoration: 'none', color: 'inherit' }}>
              ✉️ {renter.email}
            </a>
          ) : t('N/A')}
        </SoftTypography>
      </SoftBox>

      <SoftBox>
        <SoftTypography variant="caption" color="text" textTransform="uppercase" fontWeight="bold">
          {t('Location / Pickup Address')}
        </SoftTypography>
        <SoftTypography variant="body2" fontWeight="medium">
          {renter.address || renter.city ? `${renter.address || ''} ${renter.city ? `(${renter.city})` : ''}` : t('N/A')}
        </SoftTypography>
      </SoftBox>
    </SoftBox>
  );
}

RenterInfoCard.propTypes = {
  renter: PropTypes.shape({
    name: PropTypes.string,
    phone: PropTypes.string,
    email: PropTypes.string,
    city: PropTypes.string,
    address: PropTypes.string,
    zip: PropTypes.string,
  }).isRequired,
};

export default RenterInfoCard;