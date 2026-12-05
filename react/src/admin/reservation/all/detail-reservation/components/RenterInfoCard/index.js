import { useState } from 'react';
import { useQuery } from "@tanstack/react-query";
import CrudService from "services/cruds-service";
import publicListingUrl from "utils/public-listing-url";
import PropTypes from 'prop-types';
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import ListSubheader from "@mui/material/ListSubheader";
import {
  templateKeysFor,
  templateLabel,
  buildWhatsappMessage,
  guessCustomerLanguage,
} from "utils/whatsapp-templates";
import SoftBox from "components/SoftBox";
import SoftTypography from "components/SoftTypography";
import { useTranslation } from 'react-i18next';
import countryName from "utils/country-name";
import { startsOnSite } from "utils/booking-kind";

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

function RenterInfoCard({ renter, booking = null, store = {} }) {
  const { t, i18n } = useTranslation();
  const waNumber = whatsappNumber(renter.phone);
  const waText = t("Hello {{name}}, this is about your booking on RENTS.ma.", { name: renter.name || "" });

  // WhatsApp button opens a menu of ready-made messages (in French or English, guessed from
  // the customer's nationality; the seller can switch). WhatsApp opens with the text, so the
  // seller can still edit it before sending.
  const [waMenu, setWaMenu] = useState(null);
  const [waLang, setWaLang] = useState(() => guessCustomerLanguage(renter.nationality));
  // The rented listing's public page (for the "Thank you" message: that's where reviews are left)
  const { data: listingsData } = useQuery({ queryKey: ["listings"], queryFn: () => CrudService.getListings(), enabled: Boolean(booking) });
  const listing = (listingsData?.data || []).find((l) => String(l.id) === String(booking?.listing_id))?.attributes;
  const listingUrlFor = (lang) =>
    listing?.url && listing?.city ? publicListingUrl({ category: listing.category, url: listing.url, city: listing.city, lang }) : "";
  // "Thank you" message: the one-tap review link (no account needed, sent by the server once the
  // rental is completed), else the listing page. Reviews on the listing page need the customer to
  // sign in with an account that booked it, which walk-in / WhatsApp customers don't have.
  const reviewUrlFor = (lang) => booking?.review_links?.[lang] || listingUrlFor(lang);
  const openWhatsapp = (text) => {
    window.open(`https://wa.me/${waNumber}?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
    setWaMenu(null);
  };

  // Combine full address string
  const city = renter.city ? renter.city.charAt(0).toUpperCase() + renter.city.slice(1) : "";
  const formattedAddress = [renter.address, city, renter.zip, renter.country]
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
            component={booking ? "button" : "a"}
            type={booking ? "button" : undefined}
            onClick={booking ? (e) => setWaMenu(e.currentTarget) : undefined}
            aria-haspopup={booking ? "menu" : undefined}
            href={booking ? undefined : `https://wa.me/${waNumber}?text=${encodeURIComponent(waText)}`}
            target={booking ? undefined : "_blank"}
            rel={booking ? undefined : "noopener noreferrer"}
            display="inline-flex"
            alignItems="center"
            gap={0.75}
            mt={0.75}
            px={1.5}
            py={0.6}
            borderRadius="lg"
            sx={{ bgcolor: "#25D366", color: "#fff !important", fontSize: 13, fontWeight: 600, textDecoration: "none", border: 0, cursor: "pointer", fontFamily: "inherit" }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M17.5 14.4c-.3-.1-1.7-.8-2-.9-.3-.1-.5-.1-.7.1-.2.3-.8.9-.9 1.1-.2.2-.3.2-.6.1-.3-.1-1.2-.5-2.3-1.4-.9-.8-1.4-1.7-1.6-2-.2-.3 0-.5.1-.6l.4-.5c.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.4s1 2.8 1.2 3c.1.2 2 3.1 4.9 4.3.7.3 1.2.5 1.7.6.7.2 1.3.2 1.8.1.6-.1 1.7-.7 1.9-1.4.2-.7.2-1.2.2-1.4-.1-.1-.3-.2-.6-.3zM12 21.8c-1.8 0-3.5-.5-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4C2.7 15.6 2.2 13.8 2.2 12 2.2 6.6 6.6 2.2 12 2.2c2.6 0 5.1 1 6.9 2.9 1.8 1.8 2.9 4.3 2.9 6.9 0 5.4-4.4 9.8-9.8 9.8zm8.3-18.1C18.1 1.5 15.1.3 12 .3 5.5.3.3 5.5.3 12c0 2.1.5 4.1 1.6 5.9L.2 23.8l6-1.6c1.7.9 3.7 1.4 5.7 1.4 6.5 0 11.7-5.2 11.7-11.7.1-3.1-1.2-6.1-3.3-8.2z" />
            </svg>
            {t("WhatsApp")}
            {booking && <span aria-hidden="true" style={{ fontSize: 10 }}>▼</span>}
          </SoftBox>
        )}
        {waNumber && booking && (
          <Menu anchorEl={waMenu} open={Boolean(waMenu)} onClose={() => setWaMenu(null)}>
            <ListSubheader sx={{ lineHeight: 1.4, py: 1, display: "flex", alignItems: "center", gap: 1 }}>
              <span style={{ fontSize: 12 }}>{t("Message language")}:</span>
              {["fr", "en"].map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setWaLang(l)}
                  style={{
                    border: "1px solid #d2d6da",
                    borderRadius: 6,
                    padding: "2px 8px",
                    fontSize: 12,
                    cursor: "pointer",
                    background: waLang === l ? "#25D366" : "#fff",
                    color: waLang === l ? "#fff" : "#344767",
                  }}
                >
                  {l.toUpperCase()}
                </button>
              ))}
            </ListSubheader>
            {templateKeysFor(booking).map((k) => (
              <MenuItem key={k} onClick={() => openWhatsapp(buildWhatsappMessage(k, { booking, store, lang: waLang, listingUrl: reviewUrlFor(waLang) }))}>
                {t(templateLabel(k, booking))}
              </MenuItem>
            ))}
            <MenuItem onClick={() => openWhatsapp(waText)}>{t("Short message")}</MenuItem>
          </Menu>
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
            {/* stored as "male" / "female"; the translations are keyed "Male" / "Female" */}
            {renter.gender ? t(renter.gender.charAt(0).toUpperCase() + renter.gender.slice(1)) : t('N/A')}
          </SoftTypography>
      </SoftBox>

      {/* Nationality */}
      <SoftBox>
        <SoftTypography variant="caption" color="text" textTransform="uppercase" fontWeight="bold">
          {t('Nationality')}
        </SoftTypography>
        <SoftTypography variant="body2" fontWeight="medium">
          {countryName(renter.nationality, i18n.language) || t('N/A')}
        </SoftTypography>
      </SoftBox>

      {/* Location / Pickup Address */}
      <SoftBox>
        <SoftTypography variant="caption" color="text" textTransform="uppercase" fontWeight="bold">
          {t(startsOnSite(booking?.category) ? 'Address' : 'Location / Pickup Address')}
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
  booking: PropTypes.object, // reservation attributes: enables the ready-made messages
  store: PropTypes.object,
};

export default RenterInfoCard;