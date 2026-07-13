// react-router-dom components
import { useContext, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

// @mui material components
import Card from "@mui/material/Card";
import Checkbox from "@mui/material/Checkbox";
import Grid from "@mui/material/Grid";

// Soft UI Dashboard PRO React components
import SoftBox from "components/SoftBox";
import SoftTypography from "components/SoftTypography";
import SoftInput from "components/SoftInput";
import SoftButton from "components/SoftButton";
import SoftSelect from "components/SoftSelect";
import FormField from "admin/components/FormFieldCollap";

import { useTranslation } from 'react-i18next';
import CrudService from "services/cruds-service";
import { AuthContext } from "context";

const imagePath = process.env.REACT_APP_IMAGE_PATH || '';
const curved6 = `${imagePath}/curved-images/curved9.jpg`;
export { curved6 };

function Loginseller() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const authContext = useContext(AuthContext);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [inputs, setInputs] = useState({
    name: "",
    email: "",
    agree: false,
    firstName: "",
    lastName: "",
    streetAddress: "",
    phoneNumber: "",
    city: "",
    zipCode: "",
    country: "Morocco",
  });

  const [errors, setErrors] = useState({
    nameError: false,
    emailError: false,
    agreeError: false,
    emailTaken: false,
    firstNameError: false,
    lastNameError: false,
    streetAddressError: false,
    phoneNumberError: false,
    cityError: false,
    zipCodeError: false,
    countryError: false,
  });

  // SUCCESS: Now supports both standard values and target checking variations dynamically
  const changeHandler = (e) => {
    const { name, value, type, checked } = e.target;
    const resolvedValue = type === "checkbox" ? checked : value;

    setInputs((prev) => ({ ...prev, [name]: resolvedValue }));
    setErrors((prev) => ({ 
      ...prev, 
      [`${name}Error`]: false,
      emailTaken: false 
    }));
  };

  useEffect(() => {
    const storedEmail = localStorage.getItem("sellerEmail");
    if (storedEmail) {
      setInputs((prev) => ({ ...prev, email: storedEmail }));
    }
  }, []);

  const submitHandler = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    const mailFormat = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (inputs.email.trim().length === 0 || !inputs.email.trim().match(mailFormat)) {
      setIsSubmitting(false);
      setErrors((prev) => ({ ...prev, emailError: true }));
      return;
    }

    if (!inputs.agree) {
      setIsSubmitting(false);
      setErrors((prev) => ({ ...prev, agreeError: true }));
      return;
    }

    if (inputs.firstName.trim().length === 0 || inputs.firstName.length > 255) {
      setIsSubmitting(false);
      setErrors((prev) => ({ ...prev, firstNameError: true }));
      return;
    }
    
    if (inputs.lastName.trim().length === 0 || inputs.lastName.length > 255) {
      setIsSubmitting(false);
      setErrors((prev) => ({ ...prev, lastNameError: true }));
      return;
    }
    
    if (inputs.streetAddress.trim().length === 0 || inputs.streetAddress.length > 255) {
      setIsSubmitting(false);
      setErrors((prev) => ({ ...prev, streetAddressError: true }));
      return;
    }
    
    if (inputs.phoneNumber.trim().length === 0 || inputs.phoneNumber.length > 15) {
      setIsSubmitting(false);
      setErrors((prev) => ({ ...prev, phoneNumberError: true }));
      return;
    }
    
    if (inputs.city.trim().length === 0 || inputs.city.length > 100) {
      setIsSubmitting(false);
      setErrors((prev) => ({ ...prev, cityError: true }));
      return;
    }
    
    if (inputs.zipCode.trim().length === 0 || !/^\d+$/.test(inputs.zipCode)) {
      setIsSubmitting(false);
      setErrors((prev) => ({ ...prev, zipCodeError: true }));
      return;
    }
    
    if (inputs.country.trim().length === 0) {
      setIsSubmitting(false);
      setErrors((prev) => ({ ...prev, countryError: true }));
      return;
    }

    const fullName = `${inputs.firstName.trim()} ${inputs.lastName.trim()}`;
    const userId = localStorage.getItem("userID");

    const myData = {
      data: {
        type: "users",
        attributes: { 
          name: fullName,
          email: inputs.email,
          firstName: inputs.firstName,
          lastName: inputs.lastName,
          streetAddress: inputs.streetAddress,
          phoneNumber: inputs.phoneNumber,
          city: inputs.city,
          zipCode: inputs.zipCode,
          country: inputs.country,
        },
      },
    };

    try {
      await CrudService.becomeSeller(myData, userId);
      // Synchronize the main context profile parsing state
      if (authContext.setIsAuthenticated) {
        authContext.setIsAuthenticated(true);
      }
      navigate("/dashboard");
    } catch (err) {
      setIsSubmitting(false);
      setErrors((prev) => ({ ...prev, emailTaken: true }));
      console.error(err);
    }
  };

  return (
    <Grid item xs={11} sm={10} md={8} lg={8} xl={6} sx={{ m: 3, mx: "auto" }}>
      <Card sx={{ boxShadow: 3 }}>
        <SoftBox p={3} textAlign="center">
          <SoftTypography variant="h5" color="dark" fontWeight="bold" sx={{ mb: 1 }}>
            Complete Your Fleet Profile
          </SoftTypography>
          <SoftTypography variant="body2" color="text" fontWeight="regular">
            Enter your information below to become a seller and start managing your vehicles.
          </SoftTypography>
        </SoftBox>

        <SoftBox px={3} pb={5}>
          <SoftBox component="form" role="form" onSubmit={submitHandler}>
            <Grid container spacing={3}>
              <Grid item xs={12} sm={6}>
                <FormField
                  placeholder={t("First Name")}
                  name="firstName"
                  value={inputs.firstName}
                  onChange={changeHandler}
                  error={errors.firstNameError}
                />
                {errors.firstNameError && (
                  <SoftTypography variant="caption" color="error" fontWeight="light" sx={{ mt: 0.5, display: "block" }}>
                    {t("First name is required (max 255 characters).")}
                  </SoftTypography>
                )}
              </Grid>

              <Grid item xs={12} sm={6}>
                <FormField
                  placeholder={t("Last Name")}
                  name="lastName"
                  value={inputs.lastName}
                  onChange={changeHandler}
                  error={errors.lastNameError}
                />
                {/* SUCCESS: Fixed logical check to correctly depend on lastNameError state parameters */}
                {errors.lastNameError && (
                  <SoftTypography variant="caption" color="error" fontWeight="light" sx={{ mt: 0.5, display: "block" }}>
                    {t("Last name is required (max 255 characters).")}
                  </SoftTypography>
                )}
              </Grid>

              <Grid item xs={12}>
                <SoftBox>
                  <SoftInput 
                    type="email"
                    label="Email"
                    fullWidth
                    name="email"
                    value={inputs.email}
                    onChange={changeHandler}
                    error={errors.emailError}
                    placeholder="Email Address"
                  />
                  {errors.emailError && (
                    <SoftTypography variant="caption" color="error" fontWeight="light" sx={{ mt: 0.5, display: "block" }}>
                      Please provide a valid email address.
                    </SoftTypography>
                  )}
                </SoftBox>
              </Grid>

              <Grid item xs={12} sm={8}>
                <FormField
                  placeholder={t("Address")}
                  name="streetAddress"
                  value={inputs.streetAddress}
                  onChange={changeHandler}
                  error={errors.streetAddressError}
                />
                {errors.streetAddressError && (
                  <SoftTypography variant="caption" color="error" fontWeight="light" sx={{ mt: 0.5, display: "block" }}>
                    {t("Address is required (max 255 characters).")}
                  </SoftTypography>
                )}
              </Grid>

              <Grid item xs={12} sm={4}>
                <FormField
                  placeholder="Phone Number"
                  inputProps={{ type: "tel" }}
                  name="phoneNumber"
                  value={inputs.phoneNumber}
                  onChange={changeHandler}
                  error={errors.phoneNumberError}
                />
                {errors.phoneNumberError && (
                  <SoftTypography variant="caption" color="error" fontWeight="light" sx={{ mt: 0.5, display: "block" }}>
                    {t("Valid phone number required.")}
                  </SoftTypography>
                )}
              </Grid>

              <Grid item xs={12} sm={5}>
                <FormField
                  placeholder="City"
                  name="city"
                  value={inputs.city}
                  onChange={changeHandler}
                  error={errors.cityError}
                />
                {errors.cityError && (
                  <SoftTypography variant="caption" color="error" fontWeight="light" sx={{ mt: 0.5, display: "block" }}>
                    {t("City name is required.")}
                  </SoftTypography>
                )}
              </Grid>

              <Grid item xs={12} sm={3}>
                <FormField
                  placeholder="Zip Code"
                  name="zipCode"
                  value={inputs.zipCode}
                  onChange={changeHandler}
                  error={errors.zipCodeError}
                />
                {errors.zipCodeError && (
                  <SoftTypography variant="caption" color="error" fontWeight="light" sx={{ mt: 0.5, display: "block" }}>
                    {t("Numeric Zip Code required.")}
                  </SoftTypography>
                )}
              </Grid>

              <Grid item xs={12} sm={4}>
                <SoftSelect
                  label={t("Country")}
                  placeholder={t("Country")}
                  options={[
                    { value: "United States", label: "United States" },
                    { value: "Canada", label: "Canada" },
                    { value: "Morocco", label: "Morocco" },
                  ]}
                  value={inputs.country ? { value: inputs.country, label: inputs.country } : null}
                  onChange={(selectedOption) => {
                    setInputs((prev) => ({ ...prev, country: selectedOption ? selectedOption.value : "" }));
                    setErrors((prev) => ({ ...prev, countryError: false }));
                  }}
                  error={errors.countryError}
                />
                {errors.countryError && (
                  <SoftTypography variant="caption" color="error" fontWeight="light" sx={{ mt: 0.5, display: "block" }}>
                    {t("Please select your country.")}
                  </SoftTypography>
                )}
              </Grid>

              <Grid item xs={12}>
                <SoftBox display="flex" flexDirection="column">
                  <SoftBox display="flex" alignItems="center">
                    <Checkbox 
                      name="agree" 
                      id="agree" 
                      checked={inputs.agree} 
                      onChange={changeHandler} 
                    />
                    <SoftTypography
                      variant="button"
                      fontWeight="regular"
                      color="text"
                      sx={{ cursor: "pointer", userSelect: "none" }}
                      component="label"
                      htmlFor="agree"
                    >
                      &nbsp;&nbsp;I agree to the&nbsp;
                    </SoftTypography>
                    <SoftTypography
                      component="a"
                      href="#"
                      variant="button"
                      fontWeight="bold"
                      textGradient
                      color="info"
                    >
                      Terms and Conditions
                    </SoftTypography>
                  </SoftBox>
                  
                  {errors.agreeError && (
                    <SoftTypography variant="caption" color="error" fontWeight="medium" sx={{ mt: 1 }}>
                      You must agree to the Terms and Conditions to proceed.
                    </SoftTypography>
                  )}
                  {errors.emailTaken && (
                    <SoftTypography variant="caption" color="error" fontWeight="medium" sx={{ mt: 1 }}>
                      This email address has already been claimed.
                    </SoftTypography>
                  )}
                </SoftBox>
              </Grid>

              <Grid item xs={12}>
                <SoftBox mt={1}>
                  <SoftButton 
                    sx={{ py: 1.8 }} 
                    variant="gradient" 
                    color="info" 
                    fullWidth 
                    type="submit"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? "Registering Business..." : "Start Selling"}
                  </SoftButton>
                </SoftBox>
              </Grid>
            </Grid>
          </SoftBox>
        </SoftBox>
      </Card>
    </Grid>
  );
}

export default Loginseller;