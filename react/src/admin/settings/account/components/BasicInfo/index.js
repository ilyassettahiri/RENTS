/* eslint-disable react/prop-types */
import { useContext, useEffect, useState } from "react";
import { AuthContext } from "context";
import { format, parseISO } from "date-fns";
import Card from "@mui/material/Card";
import Grid from "@mui/material/Grid";
import SoftBox from "components/SoftBox";
import { useTranslation } from 'react-i18next';
import SoftTypography from "components/SoftTypography";
import SoftSelect from "components/SoftSelect";
import SoftAlert from "components/SoftAlert";
import SoftDatePicker from "components/SoftDatePicker";
import SoftButton from "components/SoftButton";
import FormField from "admin/components/FormField";
import AuthService from "services/auth-service";
import CrudService from "services/cruds-service";
import { toast } from "components/snackbar";
import showFirstError from "utils/show-first-error";

// Countries of the account owner: stored as the English name, shown in the page language
const COUNTRY_CODES = {
  Morocco: "MA", France: "FR", Spain: "ES", Belgium: "BE", Netherlands: "NL", Germany: "DE",
  "United Kingdom": "GB", Italy: "IT", Portugal: "PT", Switzerland: "CH", Ireland: "IE",
  Sweden: "SE", Denmark: "DK", Norway: "NO", Poland: "PL", Austria: "AT", "United States": "US",
  Canada: "CA", Australia: "AU", Algeria: "DZ", Tunisia: "TN", Senegal: "SN", Mauritania: "MR",
  Egypt: "EG", "Saudi Arabia": "SA", "United Arab Emirates": "AE", Qatar: "QA", Brazil: "BR",
};
const countryLabel = (name, lang) => {
  const code = COUNTRY_CODES[name];
  if (!code) return name;
  try {
    return new Intl.DisplayNames([lang === "fr" ? "fr" : "en"], { type: "region" }).of(code) || name;
  } catch (e) {
    return name;
  }
};
const COUNTRY_OPTIONS = (lang) =>
  Object.keys(COUNTRY_CODES)
    .map((name) => ({ value: name, label: countryLabel(name, lang) }))
    // Morocco first, then alphabetical in the page language
    .sort((a, b) => (b.value === "Morocco") - (a.value === "Morocco") || a.label.localeCompare(b.label, lang));

function BasicInfo({ user }) {

  const { t, i18n } = useTranslation();



      const [userId, setUserId] = useState(null);

      const [name, setName] = useState({
        text: "",
        error: false,
        textError: "",
      });

      const [firstName, setFirstName] = useState({
        text: "",
        error: false,
        textError: "",
      });

      const [lastName, setLastName] = useState({
        text: "",
        error: false,
        textError: "",
      });

      const [email, setEmail] = useState({
        text: "",
        error: false,
        textError: "",
      });

      const [phoneNumber, setPhoneNumber] = useState({
        text: "",
        error: false,
        textError: "",
      });

      const [birthday, setBirthday] = useState({
        text: "",
        error: false,
        textError: "",
      });

      const [gender, setGender] = useState({
        text: "",
        error: false,
        textError: "",
      });

      const [streetAddress, setStreetAddress] = useState({
        text: "",
        error: false,
        textError: "",
      });

      const [zipCode, setZipCode] = useState({
        text: "",
        error: false,
        textError: "",
      });

      const [city, setCity] = useState({
        text: "",
        error: false,
        textError: "",
      });

      const [country, setCountry] = useState({
        text: "",
        error: false,
        textError: "",
      });

      const [oldPassword, setOldPassword] = useState({
        text: "",
        error: false,
        textError: "",
      });

      const [newPassword, setNewPassword] = useState({
        text: "",
        error: false,
        textError: "",
      });

      const [confirmNewPassword, setConfirmNewPassword] = useState({
        text: "",
        error: false,
        textError: "",
      });


  
  
      const [notification, setNotification] = useState({ value: false, color: "info", message: "" });

      useEffect(() => {
        if (notification.value === true) {
          let timer = setTimeout(() => {
            setNotification({ value: false, color: "info", message: "" });
          }, 5000);
        }
      }, [notification]);

      

      useEffect(() => {
        if (!user) return;
      
        setUserId(user.id);
      
        setName({
          text: user.name || "",
          error: false,
          textError: "",
        });
      
        setFirstName({
          text: user.firstName || "",
          error: false,
          textError: "",
        });
      
        setLastName({
          text: user.lastName || "",
          error: false,
          textError: "",
        });
      
        setEmail({
          text: user.emailAddress || "",
          error: false,
          textError: "",
        });
      
        setPhoneNumber({
          text: user.phoneNumber || "",
          error: false,
          textError: "",
        });
      
        setBirthday({
          text: user.birthday || "",
          error: false,
          textError: "",
        });
      
        setGender({
          text: user.gender || "",
          error: false,
          textError: "",
        });
      
        setStreetAddress({
          text: user.streetAddress || "",
          error: false,
          textError: "",
        });
      
        setZipCode({
          text: user.zipCode || "",
          error: false,
          textError: "",
        });
      
        setCity({
          text: user.city || "",
          error: false,
          textError: "",
        });
      
        setCountry({
          text: user.country || "",
          error: false,
          textError: "",
        });
      
        setOldPassword({
          text: user.oldPassword || "",
          error: false,
          textError: "",
        });
      
        setNewPassword({
          text: user.newPassword || "",
          error: false,
          textError: "",
        });
      
        setConfirmNewPassword({
          text: user.confirmNewPassword || "",
          error: false,
          textError: "",
        });
      }, [user]);
      



      const changeNameHandler = (e) => {
        const newValue = e.target.value;
        setName({
          ...name,
          text: newValue,
          error: newValue.trim().length < 1 || newValue.length > 255 || /https?:\/\/[^\s]+/.test(newValue),
          textError:
            newValue.trim().length < 1
              ? "The Name is required."
              : newValue.length > 255
              ? "The Name cannot exceed 255 characters."
              : /https?:\/\/[^\s]+/.test(newValue)
              ? "The Name cannot contain a URL."
              : "",
        });
      };
      
      const changeFirstNameHandler = (e) => {
        const newValue = e.target.value;
        setFirstName({
          ...firstName,
          text: newValue,
          error: newValue.trim().length < 1 || newValue.length > 255 || /https?:\/\/[^\s]+/.test(newValue),
          textError:
            newValue.trim().length < 1
              ? "The First Name is required."
              : newValue.length > 255
              ? "The First Name cannot exceed 255 characters."
              : /https?:\/\/[^\s]+/.test(newValue)
              ? "The First Name cannot contain a URL."
              : "",
        });
      };
      
      const changeLastNameHandler = (e) => {
        const newValue = e.target.value;
        setLastName({
          ...lastName,
          text: newValue,
          error: newValue.trim().length < 1 || newValue.length > 255 || /https?:\/\/[^\s]+/.test(newValue),
          textError:
            newValue.trim().length < 1
              ? "The Last Name is required."
              : newValue.length > 255
              ? "The Last Name cannot exceed 255 characters."
              : /https?:\/\/[^\s]+/.test(newValue)
              ? "The Last Name cannot contain a URL."
              : "",
        });
      };
      
      const changeEmailHandler = (e) => {
        const newValue = e.target.value;
        setEmail({
          ...email,
          text: newValue,
          error: newValue.trim().length < 1 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newValue),
          textError:
            newValue.trim().length < 1
              ? "The Email is required."
              : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newValue)
              ? "The Email format is invalid."
              : "",
        });
      };
      
      const changePhoneNumberHandler = (e) => {
        const newValue = e.target.value;
        setPhoneNumber({
          ...phoneNumber,
          text: newValue,
          error: newValue.trim().length < 1 || !/^\+?[\d\s\-().]+$/.test(newValue) || newValue.replace(/\D/g, "").length < 9 || newValue.replace(/\D/g, "").length > 15,
          textError:
            newValue.trim().length < 1
              ? "The Phone Number is required."
              : !/^\+?[\d\s\-().]+$/.test(newValue)
              ? "Use digits, with an optional + and country code (e.g. +212 6 12 34 56 78)."
              : newValue.replace(/\D/g, "").length < 9 || newValue.replace(/\D/g, "").length > 15
              ? "The phone number must have 9 to 15 digits."
              : "",
        });
      };
      
      const changeStreetAddressHandler = (e) => {
        const newValue = e.target.value;
        setStreetAddress({
          ...streetAddress,
          text: newValue,
          error: newValue.trim().length < 1 || newValue.length > 255 || /https?:\/\/[^\s]+/.test(newValue),
          textError:
            newValue.trim().length < 1
              ? "The Street Address is required."
              : newValue.length > 255
              ? "The Street Address cannot exceed 255 characters."
              : /https?:\/\/[^\s]+/.test(newValue)
              ? "The Street Address cannot contain a URL."
              : "",
        });
      };
      
      const changeCityHandler = (e) => {
        const newValue = e.target.value;
        setCity({
          ...city,
          text: newValue,
          error: newValue.trim().length < 1 || newValue.length > 255 || /https?:\/\/[^\s]+/.test(newValue),
          textError:
            newValue.trim().length < 1
              ? "The City is required."
              : newValue.length > 255
              ? "The City cannot exceed 255 characters."
              : /https?:\/\/[^\s]+/.test(newValue)
              ? "The City cannot contain a URL."
              : "",
        });
      };
      
      const changeZipCodeHandler = (e) => {
        const newValue = e.target.value;
        setZipCode({
          ...zipCode,
          text: newValue,
          error: newValue.trim().length < 1 || newValue.length > 255,
          textError:
            newValue.trim().length < 1
              ? "The Zip Code is required."
              : newValue.length > 255
              ? "The Zip Code cannot exceed 255 characters."
              : "",
        });
      };
      
      const changeCountryHandler = (e) => {
        const newValue = e.target.value;
        setCountry({
          ...country,
          text: newValue,
          error: newValue.trim().length < 1 || newValue.length > 255 || /https?:\/\/[^\s]+/.test(newValue),
          textError:
            newValue.trim().length < 1
              ? "The Country is required."
              : newValue.length > 255
              ? "The Country cannot exceed 255 characters."
              : /https?:\/\/[^\s]+/.test(newValue)
              ? "The Country cannot contain a URL."
              : "",
        });
      };
      
      const changeGenderHandler = (selectedOption) => {
        setGender({
          ...gender,
          text: selectedOption.value,
          error: selectedOption.value.trim().length < 1,
          textError: selectedOption.value.trim().length < 1 ? "The Gender is required." : "",
        });
      };
      
      const changeBirthdayHandler = (date) => {
        const formattedDate = date ? date[0] : "";
        setBirthday({
          ...birthday,
          text: formattedDate,
          error: false, // optional
          textError: "",
        });
      };
      
      const changePasswordHandler = (e) => {
        const newValue = e.target.value;
        setNewPassword({
          ...newPassword,
          text: newValue,
          error: newValue.trim().length < 6 || newValue.length > 255,
          textError:
            newValue.trim().length < 6
              ? "The Password must be at least 6 characters long."
              : newValue.length > 255
              ? "The Password cannot exceed 255 characters."
              : "",
        });
      };
      
      const changeConfirmPasswordHandler = (e) => {
        const newValue = e.target.value;
        setConfirmNewPassword({
          ...confirmNewPassword,
          text: newValue,
          error: newValue !== newPassword.text,
          textError: newValue !== newPassword.text ? "Passwords do not match." : "",
        });
      };
      





  const [isSubmitting, setIsSubmitting] = useState(false);
  const { fetchUserData } = useContext(AuthContext);

  const submitHandler = async (e) => {
      e.preventDefault();
      // Bring the first error into view: Save is at the bottom, the fields far above it.
      const form = e.currentTarget;

      setIsSubmitting(true);



        // (No check on "name": the page has no such field and does not send it, so an empty one
        // blocked every save with an error nobody could see or fix.)

      // First Name validation
      if (firstName.text.trim().length === 0 || firstName.text.length > 255 || /https?:\/\/[^\s]+/.test(firstName.text)) {
        setFirstName({
          ...firstName,
          error: true,
          textError:
            firstName.text.trim().length === 0
              ? "The First Name is required."
              : firstName.text.length > 255
              ? "The First Name cannot exceed 255 characters."
              : "The First Name cannot contain a URL.",
        });
        setIsSubmitting(false);
        showFirstError(form);
        return;
      } else {
        setFirstName({ ...firstName, error: false, textError: "" });
      }

      // Last Name validation
      if (lastName.text.trim().length === 0 || lastName.text.length > 255 || /https?:\/\/[^\s]+/.test(lastName.text)) {
        setLastName({
          ...lastName,
          error: true,
          textError:
            lastName.text.trim().length === 0
              ? "The Last Name is required."
              : lastName.text.length > 255
              ? "The Last Name cannot exceed 255 characters."
              : "The Last Name cannot contain a URL.",
        });
        setIsSubmitting(false);
        showFirstError(form);
        return;
      } else {
        setLastName({ ...lastName, error: false, textError: "" });
      }

      // Email validation
      const mailFormat = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (email.text.trim().length === 0 || !mailFormat.test(email.text)) {
        setEmail({
          ...email,
          error: true,
          textError:
            email.text.trim().length === 0
              ? "The Email is required."
              : "The Email format is invalid.",
        });
        setIsSubmitting(false);
        showFirstError(form);
        return;
      } else {
        setEmail({ ...email, error: false, textError: "" });
      }

      // Phone Number validation
      if (
        phoneNumber.text.trim().length === 0 ||
        !/^\+?[\d\s\-().]+$/.test(phoneNumber.text) ||
        phoneNumber.text.replace(/\D/g, "").length < 9 ||
        phoneNumber.text.replace(/\D/g, "").length > 15
      ) {
        setPhoneNumber({
          ...phoneNumber,
          error: true,
          textError:
            phoneNumber.text.trim().length === 0
              ? "The Phone Number is required."
              : !/^\+?[\d\s\-().]+$/.test(phoneNumber.text)
              ? "Use digits, with an optional + and country code (e.g. +212 6 12 34 56 78)."
              : "The phone number must have 9 to 15 digits.",
        });
        setIsSubmitting(false);
        showFirstError(form);
        return;
      } else {
        setPhoneNumber({ ...phoneNumber, error: false, textError: "" });
      }

      // Street Address validation
      if (
        streetAddress.text.length > 255 ||
        /https?:\/\/[^\s]+/.test(streetAddress.text)
      ) {
        setStreetAddress({
          ...streetAddress,
          error: true,
          textError:
            streetAddress.text.trim().length === 0
              ? "The Street Address is required."
              : streetAddress.text.length > 255
              ? "The Street Address cannot exceed 255 characters."
              : "The Street Address cannot contain a URL.",
        });
        setIsSubmitting(false);
        showFirstError(form);
        return;
      } else {
        setStreetAddress({ ...streetAddress, error: false, textError: "" });
      }

      // City validation
      if (city.text.length > 255 || /https?:\/\/[^\s]+/.test(city.text)) {
        setCity({
          ...city,
          error: true,
          textError:
            city.text.trim().length === 0
              ? "The City is required."
              : city.text.length > 255
              ? "The City cannot exceed 255 characters."
              : "The City cannot contain a URL.",
        });
        setIsSubmitting(false);
        showFirstError(form);
        return;
      } else {
        setCity({ ...city, error: false, textError: "" });
      }

      // Zip Code validation
      if (zipCode.text.length > 255) {
        setZipCode({
          ...zipCode,
          error: true,
          textError:
            zipCode.text.trim().length === 0
              ? "The Zip Code is required."
              : "The Zip Code cannot exceed 255 characters.",
        });
        setIsSubmitting(false);
        showFirstError(form);
        return;
      } else {
        setZipCode({ ...zipCode, error: false, textError: "" });
      }

      // Country validation
      if (country.text.trim().length === 0 || country.text.length > 255 || /https?:\/\/[^\s]+/.test(country.text)) {
        setCountry({
          ...country,
          error: true,
          textError:
            country.text.trim().length === 0
              ? "The Country is required."
              : country.text.length > 255
              ? "The Country cannot exceed 255 characters."
              : "The Country cannot contain a URL.",
        });
        setIsSubmitting(false);
        showFirstError(form);
        return;
      } else {
        setCountry({ ...country, error: false, textError: "" });
      }

      // Birthday validation
      // optional (the server accepts it empty); only a future date is refused
      if (birthday.text && new Date(birthday.text) > new Date()) {
        setBirthday({
          ...birthday,
          error: true,
          textError: !birthday.text
            ? "The Birthday is required."
            : "The Birthday cannot be in the future.",
        });
        setIsSubmitting(false);
        showFirstError(form);
        return;
      } else {
        setBirthday({ ...birthday, error: false, textError: "" });
      }

    


    try {
      const data = {
        firstName: firstName.text,
        lastName: lastName.text,
        emailAddress: email.text,
        // stored like everywhere else: +212612345678 (no spaces; a local 06... gets +212)
        phoneNumber: (() => {
          let p = phoneNumber.text.replace(/[^\d+]/g, "");
          if (p.startsWith("00")) p = `+${p.slice(2)}`;
          else if (/^0\d{9}$/.test(p)) p = `+212${p.slice(1)}`;
          return p;
        })(),
        birthday: birthday.text ? format(new Date(birthday.text), 'yyyy-MM-dd') : null,
        gender: gender.text,
        streetAddress: streetAddress.text,
        zipCode: zipCode.text,
        city: city.text,
        country: country.text,
      };
      

      const result = await CrudService.updateUser(data, userId);

      // A new email must be confirmed: the server sent a link to it. Reload the profile so the
      // "email not verified" banner shows again (it kept the old state until the next login).
      setNotification({
        value: true,
        color: "info",
        message: result?.email_changed
          ? t("Saved. We sent a confirmation link to {{email}}: open it to confirm your new address.", { email: data.emailAddress })
          : "Your profile has been updated",
      });
      if (result?.email_changed && fetchUserData) fetchUserData().catch(() => {});
    } catch (error) {

      setIsSubmitting(false);

      // Say why (it only went to the console): e.g. the email is already used by another account
      {
        const fe = error?.errors || {};
        const first = Object.values(fe).flat()[0];
        toast.error(first ? t(first) : error?.message ? t(error.message) : t("Your profile could not be saved."));
      }
      console.error("Failed to update profile:", error);
    }

    setIsSubmitting(false);

  };

  return (
    <Card id="basic-info" sx={{ overflow: "visible" }}>
      <SoftBox p={3}>
        <SoftTypography variant="h5">{t("Basic Info")}</SoftTypography>
      </SoftBox>
      <SoftBox pb={3} px={3} component="form" onSubmit={submitHandler} encType="multipart/form-data">
        <Grid container spacing={3}>
          <Grid item xs={12} sm={6}>
            <FormField
              label={t("First Name")}
              placeholder={t("Eg: first name")}
              name="firstName"
              value={firstName.text}
              onChange={changeFirstNameHandler}
              error={firstName.error}
            />

              {firstName.error && (
                <SoftTypography variant="caption" color="error" fontWeight="light">
                  {t(firstName.textError)}
                </SoftTypography>
              )}


          </Grid>
          <Grid item xs={12} sm={6}>
            <FormField
              label={t("Last Name")}
              placeholder={t("Eg: last name")}
              inputProps={{ type: "lastName" }}
              name="lastName"
              value={lastName.text}
              onChange={changeLastNameHandler}
              error={lastName.error}
            />



              {lastName.error && (
                <SoftTypography variant="caption" color="error" fontWeight="light">
                  {t(lastName.textError)}
                </SoftTypography>
              )}
          </Grid>

          <Grid item xs={12}>
            <Grid container spacing={3}>
              <Grid item xs={12} sm={6}>
                <SoftBox display="flex" flexDirection="column" justifyContent="flex-end" height="100%">
                  <SoftBox mb={1} ml={0.5} lineHeight={0} display="inline-block">
                    <SoftTypography component="label" variant="caption" fontWeight="bold" textTransform="capitalize">
                    {t("I'm")}
                    </SoftTypography>
                  </SoftBox>
                  <SoftSelect
                    placeholder={t("Select Gender")}
                    options={[
                      { value: "male", label: t("Male") },
                      { value: "female", label: t("Female") },
                    ]}
                    // Empty until chosen, so "Select Gender" shows (an empty box looked broken)
                    value={gender.text ? { value: gender.text, label: t(gender.text.charAt(0).toUpperCase() + gender.text.slice(1)) } : null}
                    onChange={(selectedOption) => setGender({ ...gender, text: selectedOption.value })}
                    error={gender.error}
                  />


                    {gender.error && (
                      <SoftTypography variant="caption" color="error" fontWeight="light">
                        {t(gender.textError)}
                      </SoftTypography>
                    )}

                </SoftBox>
              </Grid>

              <Grid item xs={12} sm={6}>
                <SoftBox display="flex" flexDirection="column" justifyContent="flex-end" height="100%">
                  <SoftBox mb={1} ml={0.5} lineHeight={0} display="inline-block">
                    <SoftTypography component="label" variant="caption" fontWeight="bold" textTransform="capitalize">
                    {t("Birthday")}
                    </SoftTypography>
                  </SoftBox>
                  <SoftDatePicker
                      // day/month/year, as in Morocco and France (it showed month/day/year, so
                      // 03/04 read as 3 April or 4 March depending on the reader)
                      input={{
                        placeholder: t("Select a date"),
                        value: birthday.text ? format(new Date(birthday.text), "dd/MM/yyyy") : "",
                      }}
                      dateFormat="d/m/Y"
                      maxDate="today"
                      onChange={(date) => setBirthday({ ...birthday, text: date[0] })}
                      error={birthday.error}                  

                  />


                      {birthday.error && (
                        <SoftTypography variant="caption" color="error" fontWeight="light">
                          {t(birthday.textError)}
                        </SoftTypography>
                      )}
                </SoftBox>
              </Grid>
            </Grid>
          </Grid>
          <Grid item xs={12} sm={6}>
            <FormField
              label={t("Email")}
              placeholder={t("Eg: example@email.com")}
              inputProps={{ type: "email" }}
              name="email"
              value={email.text}
              onChange={changeEmailHandler}
              error={email.error}
            />


              {email.error && (
                <SoftTypography variant="caption" color="error" fontWeight="light">
                  {t(email.textError)}
                </SoftTypography>
              )}


          </Grid>
          <Grid item xs={12} sm={6}>
            <FormField
              label={t("Address")}
              required={false}
              placeholder={t("Eg: your address")}
    
              name="streetAddress"
              value={streetAddress.text}
              onChange={changeStreetAddressHandler}
              error={streetAddress.error}
            />


              {streetAddress.error && (
                <SoftTypography variant="caption" color="error" fontWeight="light">
                  {t(streetAddress.textError)}
                </SoftTypography>
              )}


          </Grid>
          <Grid item xs={12} sm={6}>
            <FormField
              label={t("Phone")}
              placeholder={t("Eg: 0611111111")}
              inputProps={{ type: "tel" }}
              name="phoneNumber"
              value={phoneNumber.text}
              onChange={changePhoneNumberHandler}
              error={phoneNumber.error}
            />



                {phoneNumber.error && (
                  <SoftTypography variant="caption" color="error" fontWeight="light">
                    {t(phoneNumber.textError)}
                  </SoftTypography>
                )}

          </Grid>

          <Grid item xs={12} sm={5}>
            <FormField
              label={t("City")}
              required={false}
              placeholder={t("Eg: Marrakech")}
              name="city"
              value={city.text}
              onChange={changeCityHandler}
              error={city.error}
            />


                {city.error && (
                  <SoftTypography variant="caption" color="error" fontWeight="light">
                    {t(city.textError)}
                  </SoftTypography>
                )}


          </Grid>
          <Grid item xs={12} md={2}>
            <FormField
              label={t("Zip")}
              required={false}
              placeholder={t("Eg: 40000")}
              name="zipCode"
              value={zipCode.text}
              onChange={changeZipCodeHandler}
              error={zipCode.error}
            />


              {zipCode.error && (
                <SoftTypography variant="caption" color="error" fontWeight="light">
                  {t(zipCode.textError)}
                </SoftTypography>
              )}


          </Grid>
          <Grid item xs={12} sm={5}>
            <SoftTypography component="label" variant="caption" fontWeight="bold" textTransform="capitalize">
            {t("Country")} <span style={{ color: "red",}}> * </span>
            </SoftTypography>
            <SoftSelect
              label={t("Country")}
              placeholder={t("Eg: Morocco")}
              // Stored as the English name ("Morocco"), shown in the page language. The list had only
              // the US, Canada and Morocco, and Morocco saved "MR" (Mauritania's code).
              options={COUNTRY_OPTIONS(i18n.language)}
              value={country.text ? { value: country.text, label: countryLabel(country.text, i18n.language) } : null}
              onChange={(selectedOption) => setCountry({ ...country, text: selectedOption.value })}
              error={country.error}
            />


                {country.error && (
                  <SoftTypography variant="caption" color="error" fontWeight="light">
                    {t(country.textError)}
                  </SoftTypography>
                )}


          </Grid>
        </Grid>
        <Grid item xs={12} mt={8}>
          <Grid container spacing={3}>
            <SoftBox ml="auto" display="flex" flexDirection="column">
              <SoftButton sx={{ py: 1.5 }} variant="gradient" color="info" size="small" type="submit"
              
              disabled={isSubmitting}
              >
                
                {isSubmitting ? t("Saving...") : t("Save Changes")}
              </SoftButton>
            </SoftBox>
          </Grid>
        </Grid>
      </SoftBox>
      {notification.value === true && (
        <SoftAlert color={notification.color} mt="20px">
          <SoftTypography variant="body2" color="white">
            {t(notification.message)}
          </SoftTypography>
        </SoftAlert>
      )}
    </Card>
  );
}

export default BasicInfo;
