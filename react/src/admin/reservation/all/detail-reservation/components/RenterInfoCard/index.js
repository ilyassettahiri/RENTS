import PropTypes from 'prop-types';
import SoftBox from "components/SoftBox";
import SoftTypography from "components/SoftTypography";
import { useTranslation } from 'react-i18next';

// Phone number in the form WhatsApp links need: digits only, with the country code.
// "+212 6 12 34 56 78" / "00212612345678" -> "212612345678"; a Moroccan local number
// "0612345678" -> "212612345678". Returns null if it doesn't look like a phone number.
export function whatsappNumber(phone) {
  if (!phone) return null;
  let digits = String(phone).replace(/\D/g, "");
  if (digits.startsWith("00")) digits = digits.slice(2);
  else if (digits.length === 10 && digits.startsWith("0")) digits = `212${digits.slice(1)}`;
  return digits.length >= 8 && digits.length <= 15 ? digits : null;
}

function RenterInfoCard({ renter }) {
  const { t } = useTranslation();
  const waNumber = whatsappNumber(renter.phone);
  const waText = t("Hello {{name}}, this is about your booking on RENTS.ma.", { name: renter.name || "" });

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
        {/* WhatsApp: how most rental customers in Morocco expect to be contacted */}
        {waNumber && (
          <SoftBox
            component="a"
            href={`https://wa.me/${waNumber}?text=${encodeURIComponent(waText)}`}
            target="_blank"
            rel="noopener noreferrer"
            display="inline-flex"
            alignItems="center"
            gap={0.75}
            mt={0.75}
            px={1.5}
            py={0.6}
            borderRadius="lg"
            sx={{ bgcolor: "#25D366", color: "#fff !important", fontSize: 13, fontWeight: 600, textDecoration: "none" }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M17.5 14.4c-.3-.1-1.7-.8-2-.9-.3-.1-.5-.1-.7.1-.2.3-.8.9-.9 1.1-.2.2-.3.2-.6.1-.3-.1-1.2-.5-2.3-1.4-.9-.8-1.4-1.7-1.6-2-.2-.3 0-.5.1-.6l.4-.5c.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.4s1 2.8 1.2 3c.1.2 2 3.1 4.9 4.3.7.3 1.2.5 1.7.6.7.2 1.3.2 1.8.1.6-.1 1.7-.7 1.9-1.4.2-.7.2-1.2.2-1.4-.1-.1-.3-.2-.6-.3zM12 21.8c-1.8 0-3.5-.5-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4C2.7 15.6 2.2 13.8 2.2 12 2.2 6.6 6.6 2.2 12 2.2c2.6 0 5.1 1 6.9 2.9 1.8 1.8 2.9 4.3 2.9 6.9 0 5.4-4.4 9.8-9.8 9.8zm8.3-18.1C18.1 1.5 15.1.3 12 .3 5.5.3.3 5.5.3 12c0 2.1.5 4.1 1.6 5.9L.2 23.8l6-1.6c1.7.9 3.7 1.4 5.7 1.4 6.5 0 11.7-5.2 11.7-11.7.1-3.1-1.2-6.1-3.3-8.2z" />
            </svg>
            {t("WhatsApp")}
          </SoftBox>
        )}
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