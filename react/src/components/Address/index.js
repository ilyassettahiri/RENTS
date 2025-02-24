/* eslint-disable react/prop-types */

import Grid from "@mui/material/Grid";
import SoftBox from "components/SoftBox";
import SoftSelect from "components/SoftSelect";

import FormField from "admin/components/FormField";
import SoftTypography from "components/SoftTypography";

import { useTranslation } from "react-i18next";


function Address({ address, onAddressChange }) {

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
              placeholder="Eg. Center Ville"
              error={address.address.error}
            />

            {address.address.error && (
              <SoftTypography variant="caption" color="error" fontWeight="light">
                {address.address.textError || "Address is required"}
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
              

              value={{ value: address.city.value, label: t(address.city.value) }}
              options={[
                

                { value: 'Casablanca', label: t('Casablanca') },
                { value: 'Marrakech', label: t('Marrakech') },
                { value: 'Fes', label: t('Fes') },
                { value: 'Sale', label: t('Sale') },
                { value: 'Tangier', label: t('Tangier') },
                { value: 'Rabat', label: t('Rabat') },
                { value: 'Meknes', label: t('Meknes') },
                { value: 'Oujda', label: t('Oujda') },
                { value: 'Kenitra', label: t('Kenitra') },
                { value: 'Agadir', label: t('Agadir') },
                { value: 'Tetouan', label: t('Tetouan') },
                { value: 'Safi', label: t('Safi') },
                { value: 'Temara', label: t('Temara') },
                { value: 'Inzegan', label: t('Inzegan') },
                { value: 'Mohammedia', label: t('Mohammedia') },
                { value: 'Laayoune', label: t('Laayoune') },
                { value: 'Khouribga', label: t('Khouribga') },
                { value: 'Beni-mellal', label: t('Beni Mellal') },
                { value: 'El-jadida', label: t('El Jadida') },
                { value: 'Taza', label: t('Taza') },
                { value: 'Ait-melloul', label: t('Ait Melloul') },
                { value: 'Nador', label: t('Nador') },
                { value: 'Settat', label: t('Settat') },
                { value: 'Ksar-el-kbir', label: t('Ksar El Kbir') },
                { value: 'Larache', label: t('Larache') },
                { value: 'Chefchaouen', label: t('Chefchaouen') },

                { value: 'Khemisset', label: t('Khemisset') },
                { value: 'Guelmim', label: t('Guelmim') },
                { value: 'Berrechid', label: t('Berrechid') },
                { value: 'Wad-zam', label: t('Wad Zam') },
                { value: 'Fikih-ben-saleh', label: t('Fkih Ben Saleh') },
                { value: 'Taourirt', label: t('Taourirt') },
                { value: 'Berkane', label: t('Berkane') },
                { value: 'Sidi-slimane', label: t('Sidi Slimane') },
                { value: 'Errachidia', label: t('Errachidia') },
                { value: 'Sidi-kacem', label: t('Sidi Kacem') },
                { value: 'Khenifra', label: t('Khenifra') },
                { value: 'Tifelt', label: t('Tifelt') },
                { value: 'Ouarzazate', label: t('Ouarzazate') },
                { value: 'Zagora', label: t('Zagora') },
                { value: 'Merzouga', label: t('Merzouga') },

                { value: 'Taghazout', label: t('Taghazout') },
                { value: 'Essaouira', label: t('Essaouira') },
                { value: 'Taroudant', label: t('Taroudant') },
                { value: 'El-kelaa-des-sraghna', label: t('El Kelaa des Sraghna') },
                { value: 'Oulad-teima', label: t('Oulad Teima') },
                { value: 'Youssoufia', label: t('Youssoufia') },
                { value: 'Sefrou', label: t('Sefrou') },
                { value: 'Ben-guerir', label: t('Ben Guerir') },
                { value: 'Tan-tan', label: t('Tan-Tan') },
                { value: 'Ouazzane', label: t('Ouazzane') },
                { value: 'Guercif', label: t('Guercif') },
                { value: 'Dakhla', label: t('Dakhla') },
                { value: 'Hoceima', label: t('Hoceima') }
              ]}
              onChange={(option) => onAddressChange(null, "city", option.value)}
            />

            


          </Grid>

          {/* <Grid item xs={12} md={5}>
            <FormField
              type="text"
              label={t("Country")}
              name="country"
              value={address.country.value}
              onChange={onAddressChange}
              placeholder="Eg. Argentina"
              error={address.country.error}
            />

            {address.country.error && (
              <SoftTypography variant="caption" color="error" fontWeight="light">
                {address.country.textError || "Country is required"}
              </SoftTypography>
            )}
          </Grid> */}

          <Grid item xs={12} md={6}>
            <FormField
              type="text"
              label={t("Zip")}
              name="zip"
              value={address.zip.value}
              onChange={onAddressChange}
              placeholder="Eg. 123456"
              error={address.zip.error}
            />

            {address.zip.error && (
              <SoftTypography variant="caption" color="error" fontWeight="light">
                {address.zip.textError || "Zip code is required"}
              </SoftTypography>
            )}
          </Grid>
        </Grid>
      </SoftBox>
    </SoftBox>
  );
}

export default Address;
