import PropTypes from 'prop-types';
import SoftBox from "components/SoftBox";
import SoftTypography from "components/SoftTypography";
import { useTranslation } from 'react-i18next';

function RenterInfoCard({ renter }) {
  const { t } = useTranslation();

  // Combine full address string
  const formattedAddress = [renter.address, renter.city, renter.zip, renter.country]
    .filter(Boolean)
    .join(', ');

  return (
    <SoftBox display="flex" flexDirection="column" gap={1.5}>
      {/* Full Name */}
      <SoftBox>
        <SoftTypography variant="caption" color="text" textTransform="uppercase" fontWeight="bold">
          {t('Full Name')}
        </SoftTypography>
        <SoftTypography variant="body2" fontWeight="medium">
          {renter.name || t('N/A')}
        </SoftTypography>
      </SoftBox>

      {/* Phone Number */}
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

      {/* Email */}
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

      {/* Age & Gender Row */}
      <SoftBox display="flex" gap={2}>
        <SoftBox flex={1}>
          <SoftTypography variant="caption" color="text" textTransform="uppercase" fontWeight="bold">
            {t('Age')}
          </SoftTypography>
          <SoftTypography variant="body2" fontWeight="medium">
            {renter.age ? `${renter.age} ${t('yrs')}` : t('N/A')}
          </SoftTypography>
        </SoftBox>


      </SoftBox>


      <SoftBox flex={1}>
          <SoftTypography variant="caption" color="text" textTransform="uppercase" fontWeight="bold">
            {t('Gender')}
          </SoftTypography>
          <SoftTypography variant="body2" fontWeight="medium" textTransform="capitalize">
            {renter.gender ? t(renter.gender) : t('N/A')}
          </SoftTypography>
      </SoftBox>

      {/* Nationality */}
      <SoftBox>
        <SoftTypography variant="caption" color="text" textTransform="uppercase" fontWeight="bold">
          {t('Nationality')}
        </SoftTypography>
        <SoftTypography variant="body2" fontWeight="medium">
          {renter.nationality || t('N/A')}
        </SoftTypography>
      </SoftBox>

      {/* Location / Pickup Address */}
      <SoftBox>
        <SoftTypography variant="caption" color="text" textTransform="uppercase" fontWeight="bold">
          {t('Location / Pickup Address')}
        </SoftTypography>
        <SoftTypography variant="body2" fontWeight="medium">
          {formattedAddress || t('N/A')}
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
    age: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    gender: PropTypes.string,
    nationality: PropTypes.string,
    address: PropTypes.string,
    city: PropTypes.string,
    zip: PropTypes.string,
    country: PropTypes.string,
  }).isRequired,
};

export default RenterInfoCard;