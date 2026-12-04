/* eslint-disable react/prop-types */

import Grid from "@mui/material/Grid";
import SoftBox from "components/SoftBox";
import SoftSelect from "components/SoftSelect";

import FormField from "admin/components/FormField";
import SoftTypography from "components/SoftTypography";

import { useTranslation } from "react-i18next";


function Address({ address, onAddressChange, zipRequired = false }) {

  const { t } = useTranslation();


  return (
    <SoftBox>
      <SoftBox mt={2}>
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <FormField
              type="text"
              label={t("Address")}
              name="address"
              value={address.address.value}
              onChange={onAddressChange}
              placeholder={t("Eg. Center Ville")}
              error={address.address.error}
            />

            {address.address.error && (
              <SoftTypography variant="caption" color="error" fontWeight="light">
                {t(address.address.textError || "Address is required")}
              </SoftTypography>
            )}
          </Grid>

          <Grid item xs={12} md={6}>


       


            <SoftBox mb={1} ml={0.5} lineHeight={0} display="inline-block">
              <SoftTypography component="label" variant="caption" fontWeight="bold" textTransform="capitalize">
              {t("City")}
                <span style={{ color: "red" }}> *</span>
              </SoftTypography>
            </SoftBox>
            <SoftSelect
              

              // empty until chosen (the forms used to start on Tamraght)
              // The chosen city showed its stored code ("tamraght"); the list shows "Tamraght"
              value={address.city.value ? { value: address.city.value, label: t(address.city.value.charAt(0).toUpperCase() + address.city.value.slice(1)) } : null}
              placeholder={t("Choose a city")}
              error={!!address.city.error}
              options={[
                
                { value: 'agadir', label: t('Agadir') },
                
                { value: 'marrakech', label: t('Marrakech') },
                { value: 'fes', label: t('Fes') },
                { value: 'tangier', label: t('Tangier') },
                { value: 'rabat', label: t('Rabat') },
                { value: 'casablanca', label: t('Casablanca') },
                { value: 'tetouan', label: t('Tetouan') },
                { value: 'chefchaouen', label: t('Chefchaouen') },

                { value: 'errachidia', label: t('Errachidia') },
                { value: 'ouarzazate', label: t('Ouarzazate') },
                { value: 'merzouga', label: t('Merzouga') },

                { value: 'taghazout', label: t('Taghazout') },
                { value: 'tamraght', label: t('Tamraght') },

                { value: 'imsouane', label: t('Imsouane') },

                { value: 'essaouira', label: t('Essaouira') },
                { value: 'ouazzane', label: t('Ouazzane') },
                { value: 'dakhla', label: t('Dakhla') },
                { value: 'hoceima', label: t('Hoceima') }

              ]}
              onChange={(option) => onAddressChange(null, "city", option.value)}
            />
            {address.city.error && (
              <SoftTypography variant="caption" color="error" fontWeight="light">
                {t(address.city.textError || "Please choose a city.")}
              </SoftTypography>
            )}

            


          </Grid>

          {/* <Grid item xs={12} md={5}>
            <FormField
              type="text"
              label={t("Country")}
              name="country"
              value={address.country.value}
              onChange={onAddressChange}
              placeholder={t("Eg. Argentina")}
              error={address.country.error}
            />

            {address.country.error && (
              <SoftTypography variant="caption" color="error" fontWeight="light">
                {t(address.country.textError || "Country is required")}
              </SoftTypography>
            )}
          </Grid> */}

          <Grid item xs={12} md={6}>
            <FormField
              type="text"
              label={zipRequired ? t("Zip") : `${t("Zip")} (${t("optional")})`}
              required={zipRequired}
              inputProps={{ maxLength: 10 }}
              name="zip"
              value={address.zip.value}
              onChange={onAddressChange}
              placeholder={t("Eg. 123456")}
              error={address.zip.error}
            />

            {address.zip.error && (
              <SoftTypography variant="caption" color="error" fontWeight="light">
                {t(address.zip.textError || "Zip code is required")}
              </SoftTypography>
            )}
          </Grid>
        </Grid>
      </SoftBox>
    </SoftBox>
  );
}

export default Address;
