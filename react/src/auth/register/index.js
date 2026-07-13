// react-router-dom components
import { useContext, useState } from "react";
import { Link } from "react-router-dom";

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
import CoverLayout from "examples/LayoutContainers/PageLayout";
import Socials from "auth/components/Socials";
import Separator from "auth/components/Separator";

import { AuthContext } from "context";
import AuthService from "services/auth-service";

const imagePath = process.env.REACT_APP_IMAGE_PATH || '';
const curved6 = `${imagePath}/curved-images/curved9.jpg`;
export { curved6 };

function Register() {
  const { t } = useTranslation();
  const authContext = useContext(AuthContext);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [inputs, setInputs] = useState({
    name: "",
    email: "",
    password: "",
    confirmPass: "",
    agree: true,
    streetAddress: "",
    phoneNumber: "",
    city: "",
    zipCode: "",
    country: "Morocco",
  });

  const [errors, setErrors] = useState({
    nameError: false,
    emailError: false,
    passwordError: false,
    confirmPassError: false,
    agreeError: false,
    emailTaken: false,
    streetAddressError: false,
    phoneNumberError: false,
    cityError: false,
    zipCodeError: false,
    countryError: false,
  });

  // SUCCESS: Updates text or checkboxes while clearing targeted UI errors cleanly on type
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

  const submitHandler = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    const mailFormat = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (inputs.name.trim().length === 0 || inputs.name.length > 255) {
      setIsSubmitting(false);
      setErrors((prev) => ({ ...prev, nameError: true }));
      return;
    }

    const phone = inputs.phoneNumber.trim();
    if (phone.length < 10 || phone.length > 15 || !/^\d+$/.test(phone)) {
      setIsSubmitting(false);
      setErrors((prev) => ({ 
        ...prev, 
        phoneNumberError: true 
      }));
      return;
    }

    if (inputs.email.trim().length === 0 || !inputs.email.trim().match(mailFormat)) {
      setIsSubmitting(false);
      setErrors((prev) => ({ ...prev, emailError: true }));
      return;
    }

    if (inputs.password.trim().length < 8 || inputs.password.length > 255) {
      setIsSubmitting(false);
      setErrors((prev) => ({ ...prev, passwordError: true }));
      return;
    }

    if (inputs.confirmPass.trim() !== inputs.password.trim()) {
      setIsSubmitting(false);
      setErrors((prev) => ({ ...prev, confirmPassError: true }));
      return;
    }

    if (!inputs.agree) {
      setIsSubmitting(false);
      setErrors((prev) => ({ ...prev, agreeError: true }));
      return;
    }

    if (inputs.streetAddress.trim().length === 0 || inputs.streetAddress.length > 255) {
      setIsSubmitting(false);
      setErrors((prev) => ({ ...prev, streetAddressError: true }));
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

    const newUser = {
      name: inputs.name,
      email: inputs.email,
      password: inputs.password,
      streetAddress: inputs.streetAddress,
      phoneNumber: inputs.phoneNumber,
      city: inputs.city,
      zipCode: inputs.zipCode,
      country: inputs.country,
    };

    const myData = {
      data: {
        type: "users",
        attributes: { 
          ...newUser, 
          password_confirmation: newUser.password 
        },
      },
    };

    try {
      const response = await AuthService.register(myData);
      authContext.login(response.access_token);
    } catch (err) {
      setIsSubmitting(false);
      setErrors((prev) => ({ ...prev, emailTaken: true }));
      console.error(err);
    }
  };

  return (
    <Grid item xs={11} sm={10} md={8} lg={8} xl={6} sx={{ m: 3, mx: "auto" }}>
      <Card sx={{ boxShadow: 3 }}>
        <SoftBox my={3} textAlign="center">
          <SoftTypography variant="h4" color="dark" fontWeight="bold">
            Sign up
          </SoftTypography>
          <SoftTypography variant="button" color="text" fontWeight="regular">
            Already have an account?&nbsp;
            <SoftTypography
              component={Link}
              to="/auth/login"
              variant="button"
              color="info"
              fontWeight="bold"
              textGradient
            >
              Sign in
            </SoftTypography>
          </SoftTypography>
        </SoftBox>

        <SoftBox pt={2} pb={3} px={3}>
          <SoftBox component="form" role="form" onSubmit={submitHandler}>
            <Grid container spacing={3}>
              <Grid item xs={12} sm={6}>
                <FormField
                  placeholder="Full Name"
                  name="name"
                  value={inputs.name}
                  onChange={changeHandler}
                  error={errors.nameError}
                />
                {errors.nameError && (
                  <SoftTypography variant="caption" color="error" fontWeight="light" sx={{ mt: 0.5, display: "block" }}>
                    {t("Full name is required (max 255 characters).")}
                  </SoftTypography>
                )}
              </Grid>

              <Grid item xs={12} sm={6}>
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
                    {t("Phone must be numbers between 10 and 15 digits.")}
                  </SoftTypography>
                )}
              </Grid>

              <Grid item xs={12}>
                <SoftBox>
                  <SoftInput 
                    placeholder="Email Address"
                    type="email"
                    label="Email"
                    fullWidth
                    name="email"
                    value={inputs.email}
                    onChange={changeHandler}
                    error={errors.emailError}
                  />
                  {errors.emailError && (
                    <SoftTypography variant="caption" color="error" fontWeight="light" sx={{ mt: 0.5, display: "block" }}>
                      Please provide a valid email address.
                    </SoftTypography>
                  )}
                  {errors.emailTaken && (
                    <SoftTypography variant="caption" color="error" fontWeight="medium" sx={{ mt: 0.5, display: "block" }}>
                      This email address has already been taken.
                    </SoftTypography>
                  )}
                </SoftBox>
              </Grid>

              <Grid item xs={12} sm={6}>    
                <SoftBox>
                  <SoftInput 
                    placeholder="Password"
                    type="password"
                    label="Password"
                    fullWidth
                    name="password"
                    value={inputs.password}
                    onChange={changeHandler}
                    error={errors.passwordError}
                  />
                  {errors.passwordError && (
                    <SoftTypography variant="caption" color="error" fontWeight="light" sx={{ mt: 0.5, display: "block" }}>
                      Password must be at least 8 characters.
                    </SoftTypography>
                  )}
                </SoftBox>
              </Grid>

              <Grid item xs={12} sm={6}> 
                <SoftBox>
                  <SoftInput 
                    placeholder="Confirm Password"
                    type="password"
                    label="Confirm Password"
                    fullWidth
                    name="confirmPass"
                    value={inputs.confirmPass}
                    onChange={changeHandler}
                    error={errors.confirmPassError}
                  />
                  {errors.confirmPassError && (
                    <SoftTypography variant="caption" color="error" fontWeight="light" sx={{ mt: 0.5, display: "block" }}>
                      The passwords must match.
                    </SoftTypography>
                  )}
                </SoftBox>
              </Grid>

              <Grid item xs={12} sm={6}>
                <FormField
                  placeholder="Address"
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

              <Grid item xs={12} sm={3}>
                <FormField
                  placeholder="City"
                  name="city"
                  value={inputs.city}
                  onChange={changeHandler}
                  error={errors.cityError}
                />
                {errors.cityError && (
                  <SoftTypography variant="caption" color="error" fontWeight="light" sx={{ mt: 0.5, display: "block" }}>
                    {t("City is required.")}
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
                    {t("Zip Code is required.")}
                  </SoftTypography>
                )}
              </Grid>

              <Grid item xs={12}>
                <SoftBox mt={2}>
                  <SoftButton 
                    sx={{ py: 2 }} 
                    variant="gradient" 
                    color="info" 
                    fullWidth 
                    type="submit"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? "Signing up..." : "Sign up"}
                  </SoftButton>
                </SoftBox>
              </Grid>
            </Grid>
          </SoftBox>
        </SoftBox>

        <Separator />
        <SoftBox p={2} display="flex" justifyContent="center" alignItems="center">
          <Socials />
        </SoftBox>
      </Card>
    </Grid>
  );
}

export default Register;