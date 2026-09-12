// react-router-dom components
import { useContext, useState } from "react";
import { Link } from "react-router-dom";

// @mui material components
import Card from "@mui/material/Card";
import Grid from "@mui/material/Grid";

// Soft UI Dashboard PRO React components
import SoftBox from "components/SoftBox";
import SoftTypography from "components/SoftTypography";
import SoftInput from "components/SoftInput";
import SoftButton from "components/SoftButton";
import FormField from "admin/components/FormField";
import SoftSelect from "components/SoftSelect";

import { useTranslation } from "react-i18next";
import Separator from "auth/components/Separator";
import Socials from "auth/components/Socials";

import { AuthContext } from "context";
import AuthService from "services/auth-service";

const imagePath = process.env.REACT_APP_IMAGE_PATH || "";
const curved6 = `${imagePath}/curved-images/curved9.jpg`;
export { curved6 };

function Register() {
  const { t } = useTranslation();
  const authContext = useContext(AuthContext);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [inputs, setInputs] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPass: "",
    agree: true,
    streetAddress: "",
    phoneNumber: "+212673044836",
    city: "",
    zipCode: "",
    country: "Morocco",
    gender: "",
    age: "",
  });

  const [errors, setErrors] = useState({
    firstNameError: false,
    lastNameError: false,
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
    genderError: false,
    ageError: false,
  });

  // Updates parameters while clearing targeted UI errors instantly on typing
  const changeHandler = (e) => {
    const { name, value, type, checked } = e.target;
    const resolvedValue = type === "checkbox" ? checked : value;

    setInputs((prev) => ({ ...prev, [name]: resolvedValue }));
    setErrors((prev) => ({
      ...prev,
      [`${name}Error`]: false,
      emailTaken: false,
    }));
  };

  // Dedicated change handler for SoftSelect component
  const handleGenderChange = (selectedOption) => {
    const genderValue = selectedOption ? selectedOption.value : "";
    setInputs((prev) => ({ ...prev, gender: genderValue }));
    setErrors((prev) => ({
      ...prev,
      genderError: !genderValue,
    }));
  };

  const submitHandler = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    const mailFormat = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (inputs.firstName.trim().length < 2 || inputs.firstName.length > 30) {
      setIsSubmitting(false);
      setErrors((prev) => ({ ...prev, firstNameError: true }));
      return;
    }

    if (inputs.lastName.trim().length < 2 || inputs.lastName.length > 30) {
      setIsSubmitting(false);
      setErrors((prev) => ({ ...prev, lastNameError: true }));
      return;
    }

    const phone = inputs.phoneNumber.trim();
    const phoneDigitsOnly = phone.replace(/\D/g, "");
    const isValidPhone =
      /^\+?[0-9\s\-]+$/.test(phone) &&
      phoneDigitsOnly.length >= 8 &&
      phoneDigitsOnly.length <= 15;

    if (!isValidPhone) {
      setIsSubmitting(false);
      setErrors((prev) => ({ ...prev, phoneNumberError: true }));
      return;
    }

    if (
      inputs.email.trim().length === 0 ||
      !inputs.email.trim().match(mailFormat)
    ) {
      setIsSubmitting(false);
      setErrors((prev) => ({ ...prev, emailError: true }));
      return;
    }

    if (!inputs.gender) {
      setIsSubmitting(false);
      setErrors((prev) => ({ ...prev, genderError: true }));
      return;
    }

    const parseAge = Number(inputs.age);
    if (!inputs.age || isNaN(parseAge) || parseAge < 18 || parseAge > 100) {
      setIsSubmitting(false);
      setErrors((prev) => ({ ...prev, ageError: true }));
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

    if (
      inputs.streetAddress.trim().length === 0 ||
      inputs.streetAddress.length > 255
    ) {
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

    if (inputs.country.trim().length === 0) {
      setIsSubmitting(false);
      setErrors((prev) => ({ ...prev, countryError: true }));
      return;
    }

    const fName = inputs.firstName.trim();
    const lName = inputs.lastName.trim();

    // Clean phone number: retains '+' and digits, strips spaces/dashes
    const cleanPhone = inputs.phoneNumber.replace(/[^\+0-9]/g, "");

    // Standardized database mapping configuration
    const myData = {
      name: `${fName} ${lName}`,
      first_name: fName,
      last_name: lName,
      email: inputs.email.trim(),
      password: inputs.password,
      password_confirmation: inputs.confirmPass,
      phone_number: cleanPhone,
      gender: inputs.gender,
      age: parseAge,
      address: inputs.streetAddress.trim(),
      city: inputs.city.trim(),
      zip: inputs.zipCode.trim(),
      country: inputs.country.trim(),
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
            Sign up as Seller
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
              {/* Identity Details */}
              <Grid item xs={12} sm={6}>
                <FormField
                  label={t("First Name")}
                  placeholder="Eg: Youssef"
                  name="firstName"
                  value={inputs.firstName}
                  onChange={changeHandler}
                  error={errors.firstNameError}
                />
                {errors.firstNameError && (
                  <SoftTypography
                    variant="caption"
                    color="error"
                    fontWeight="light"
                    sx={{ mt: 0.5, display: "block" }}
                  >
                    {t("First name is required (2-30 chars).")}
                  </SoftTypography>
                )}
              </Grid>

              <Grid item xs={12} sm={6}>
                <FormField
                  label={t("Last Name")}
                  placeholder="Eg: Benali"
                  name="lastName"
                  value={inputs.lastName}
                  onChange={changeHandler}
                  error={errors.lastNameError}
                />
                {errors.lastNameError && (
                  <SoftTypography
                    variant="caption"
                    color="error"
                    fontWeight="light"
                    sx={{ mt: 0.5, display: "block" }}
                  >
                    {t("Last name is required (2-30 chars).")}
                  </SoftTypography>
                )}
              </Grid>

              {/* Contact Information */}
              <Grid item xs={12} sm={6}>
                <FormField
                  label={t("Phone Number")}
                  placeholder="Eg: +212 6 12 34 56 78"
                  inputProps={{ type: "tel" }}
                  name="phoneNumber"
                  value={inputs.phoneNumber}
                  onChange={changeHandler}
                  error={errors.phoneNumberError}
                />
                {errors.phoneNumberError && (
                  <SoftTypography
                    variant="caption"
                    color="error"
                    fontWeight="light"
                    sx={{ mt: 0.5, display: "block" }}
                  >
                    {t(
                      "Invalid phone number. Include country code (e.g. +212 6 12 34 56 78)."
                    )}
                  </SoftTypography>
                )}
              </Grid>

              <Grid item xs={12} sm={6}>
                <FormField
                  label={t("Email Address")}
                  placeholder="Eg: seller@rents.ma"
                  inputProps={{ type: "email" }}
                  name="email"
                  value={inputs.email}
                  onChange={changeHandler}
                  error={errors.emailError}
                />
                {errors.emailError && (
                  <SoftTypography
                    variant="caption"
                    color="error"
                    fontWeight="light"
                    sx={{ mt: 0.5, display: "block" }}
                  >
                    Please provide a valid email address.
                  </SoftTypography>
                )}
                {errors.emailTaken && (
                  <SoftTypography
                    variant="caption"
                    color="error"
                    fontWeight="medium"
                    sx={{ mt: 0.5, display: "block" }}
                  >
                    This email address has already been taken.
                  </SoftTypography>
                )}
              </Grid>

              {/* Demographics */}
              <Grid item xs={12} sm={6}>
                <SoftTypography
                  component="label"
                  variant="caption"
                  fontWeight="bold"
                  textTransform="capitalize"
                >
                  {t("Gender")}{" "}
                  <span style={{ color: "red" }}> * </span>
                </SoftTypography>

                <SoftSelect
                  placeholder={t("Select gender")}
                  value={
                    inputs.gender
                      ? {
                          value: inputs.gender,
                          label: inputs.gender === "male" ? t("Male") : t("Female"),
                        }
                      : null
                  }
                  options={[
                    { value: "male", label: t("Male") },
                    { value: "female", label: t("Female") },
                  ]}
                  onChange={handleGenderChange}
                  error={errors.genderError}
                />
                {errors.genderError && (
                  <SoftTypography
                    variant="caption"
                    color="error"
                    fontWeight="light"
                    sx={{ mt: 0.5, display: "block" }}
                  >
                    Please select your gender.
                  </SoftTypography>
                )}
              </Grid>

              <Grid item xs={12} sm={6}>
                <FormField
                  label={t("Age")}
                  placeholder="Eg: 28"
                  inputProps={{ type: "number", min: "18", max: "100" }}
                  name="age"
                  value={inputs.age}
                  onChange={changeHandler}
                  error={errors.ageError}
                />
                {errors.ageError && (
                  <SoftTypography
                    variant="caption"
                    color="error"
                    fontWeight="light"
                    sx={{ mt: 0.5, display: "block" }}
                  >
                    Must be a valid number (18 or older).
                  </SoftTypography>
                )}
              </Grid>

              {/* Credentials */}
              <Grid item xs={12} sm={6}>
                <SoftTypography
                  component="label"
                  variant="caption"
                  fontWeight="bold"
                  textTransform="capitalize"
                >
                  {t("Password")}{" "}
                  <span style={{ color: "red" }}> * </span>
                </SoftTypography>
                <SoftBox>
                  <SoftInput
                    placeholder="Password"
                    type="password"
                    fullWidth
                    name="password"
                    value={inputs.password}
                    onChange={changeHandler}
                    error={errors.passwordError}
                  />
                  {errors.passwordError && (
                    <SoftTypography
                      variant="caption"
                      color="error"
                      fontWeight="light"
                      sx={{ mt: 0.5, display: "block" }}
                    >
                      Password must be at least 8 characters.
                    </SoftTypography>
                  )}
                </SoftBox>
              </Grid>

              <Grid item xs={12} sm={6}>
                <SoftTypography
                  component="label"
                  variant="caption"
                  fontWeight="bold"
                  textTransform="capitalize"
                >
                  {t("Confirm Password")}{" "}
                  <span style={{ color: "red" }}> * </span>
                </SoftTypography>

                <SoftBox>
                  <SoftInput
                    placeholder="Confirm Password"
                    type="password"
                    fullWidth
                    name="confirmPass"
                    value={inputs.confirmPass}
                    onChange={changeHandler}
                    error={errors.confirmPassError}
                  />
                  {errors.confirmPassError && (
                    <SoftTypography
                      variant="caption"
                      color="error"
                      fontWeight="light"
                      sx={{ mt: 0.5, display: "block" }}
                    >
                      The passwords must match.
                    </SoftTypography>
                  )}
                </SoftBox>
              </Grid>

              {/* Location Matrix */}
              <Grid item xs={12} sm={6}>
                <FormField
                  label={t("Street Address")}
                  placeholder="Eg: Boulevard Zerktouni"
                  name="streetAddress"
                  value={inputs.streetAddress}
                  onChange={changeHandler}
                  error={errors.streetAddressError}
                />
                {errors.streetAddressError && (
                  <SoftTypography
                    variant="caption"
                    color="error"
                    fontWeight="light"
                    sx={{ mt: 0.5, display: "block" }}
                  >
                    {t("Address is required.")}
                  </SoftTypography>
                )}
              </Grid>

              <Grid item xs={12} sm={3}>
                <FormField
                  label={t("City")}
                  placeholder="Eg: Taghazout"
                  name="city"
                  value={inputs.city}
                  onChange={changeHandler}
                  error={errors.cityError}
                />
                {errors.cityError && (
                  <SoftTypography
                    variant="caption"
                    color="error"
                    fontWeight="light"
                    sx={{ mt: 0.5, display: "block" }}
                  >
                    {t("City is required.")}
                  </SoftTypography>
                )}
              </Grid>

              <Grid item xs={12} sm={3}>
                <FormField
                  label={t("Zip Code")}
                  placeholder="Eg: 80000"
                  name="zipCode"
                  value={inputs.zipCode}
                  onChange={changeHandler}
                  error={errors.zipCodeError}
                />
                {errors.zipCodeError && (
                  <SoftTypography
                    variant="caption"
                    color="error"
                    fontWeight="light"
                    sx={{ mt: 0.5, display: "block" }}
                  >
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