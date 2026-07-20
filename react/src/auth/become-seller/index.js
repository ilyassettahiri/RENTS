// react-router-dom components
import { useContext, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

// @mui material components
import Card from "@mui/material/Card";
import Checkbox from "@mui/material/Checkbox";
import Grid from "@mui/material/Grid";
import CircularProgress from "@mui/material/CircularProgress";

// Soft UI Dashboard PRO React components
import SoftBox from "components/SoftBox";
import SoftTypography from "components/SoftTypography";
import SoftInput from "components/SoftInput";
import SoftButton from "components/SoftButton";
import SoftSelect from "components/SoftSelect";
import FormField from "admin/components/FormFieldCollap";

import { useTranslation } from 'react-i18next';
import CrudService from "services/cruds-service";
import AuthService from "services/auth-service";
import { AuthContext } from "context";

const imagePath = process.env.REACT_APP_IMAGE_PATH || '';
const curved6 = `${imagePath}/curved-images/curved9.jpg`;
export { curved6 };

function BecomeSeller() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const authContext = useContext(AuthContext);

  const [userId, setUserId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [inputs, setInputs] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phoneNumber: "",
    nationality: "",
    age: "",
    streetAddress: "",
    city: "",
    zipCode: "",
    country: "Morocco",
    agree: false,
  });

  const [errors, setErrors] = useState({
    emailError: false,
    agreeError: false,
    firstNameError: false,
    lastNameError: false,
    streetAddressError: false,
    phoneNumberError: false,
    cityError: false,
    zipCodeError: false,
    countryError: false,
    submissionError: false,
  });

  // 1. Fetch current profile and pre-fill existing customer information along with user ID
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const response = await AuthService.getProfile();
        
        // Extract user ID and attributes safely
        const currentUserId = response?.data?.id || response?.id || null;
        const attrs = response?.data?.attributes || response?.data || {};

        if (currentUserId) {
          setUserId(currentUserId);
        }

        setInputs((prev) => ({
          ...prev,
          firstName: attrs.first_name || attrs.name?.split(" ")[0] || "",
          lastName: attrs.last_name || attrs.name?.split(" ").slice(1).join(" ") || "",
          email: attrs.email || "",
          phoneNumber: attrs.phone_number || attrs.phone || "",
          nationality: attrs.nationality || "",
          age: attrs.age || "",
          streetAddress: attrs.address || attrs.street_address || "",
          city: attrs.city || "",
          zipCode: attrs.zip || attrs.zip_code || "",
          country: attrs.country || "Morocco",
        }));
      } catch (err) {
        console.error("Failed to load user profile for vendor conversion:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, []);

  const changeHandler = (e) => {
    const { name, value, type, checked } = e.target;
    const resolvedValue = type === "checkbox" ? checked : value;

    setInputs((prev) => ({ ...prev, [name]: resolvedValue }));
    setErrors((prev) => ({
      ...prev,
      [`${name}Error`]: false,
      submissionError: false,
    }));
  };

  const submitHandler = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Validation Rules for Missing/Required Parameters
    if (!inputs.agree) {
      setIsSubmitting(false);
      setErrors((prev) => ({ ...prev, agreeError: true }));
      return;
    }

    if (inputs.firstName.trim().length === 0) {
      setIsSubmitting(false);
      setErrors((prev) => ({ ...prev, firstNameError: true }));
      return;
    }

    if (inputs.lastName.trim().length === 0) {
      setIsSubmitting(false);
      setErrors((prev) => ({ ...prev, lastNameError: true }));
      return;
    }

    if (inputs.streetAddress.trim().length === 0) {
      setIsSubmitting(false);
      setErrors((prev) => ({ ...prev, streetAddressError: true }));
      return;
    }

    if (inputs.phoneNumber.trim().length === 0) {
      setIsSubmitting(false);
      setErrors((prev) => ({ ...prev, phoneNumberError: true }));
      return;
    }

    if (inputs.city.trim().length === 0) {
      setIsSubmitting(false);
      setErrors((prev) => ({ ...prev, cityError: true }));
      return;
    }

    if (inputs.zipCode.trim().length === 0) {
      setIsSubmitting(false);
      setErrors((prev) => ({ ...prev, zipCodeError: true }));
      return;
    }

    const fullName = `${inputs.firstName.trim()} ${inputs.lastName.trim()}`;

    // Flattened data object for multi-tenant vendor conversion
    const myData = {
      name: fullName,
      first_name: inputs.firstName.trim(),
      last_name: inputs.lastName.trim(),
      email: inputs.email.trim(),
      phone_number: inputs.phoneNumber.trim(),
      nationality: inputs.nationality.trim(),
      age: inputs.age ? Number(inputs.age) : null,
      street_address: inputs.streetAddress.trim(),
      city: inputs.city.trim(),
      zip_code: inputs.zipCode.trim(),
      country: inputs.country,
    };

    try {
      // Execute patch endpoint using payload and user ID
      await CrudService.becomeSeller(myData, userId);

      if (authContext.setIsAuthenticated) {
        authContext.setIsAuthenticated(true);
      }
      
      // Redirect directly to vendor operational dashboard
      navigate("/dashboard");
    } catch (err) {
      setIsSubmitting(false);
      setErrors((prev) => ({ ...prev, submissionError: true }));
      console.error("Vendor upgrade execution error:", err);
    }
  };

  if (loading) {
    return (
      <SoftBox display="flex" justifyContent="center" alignItems="center" minHeight="50vh">
        <CircularProgress color="info" />
      </SoftBox>
    );
  }

  return (
    <Grid item xs={11} sm={10} md={8} lg={8} xl={6} sx={{ m: 3, mx: "auto" }}>
      <Card sx={{ boxShadow: 3 }}>
        <SoftBox p={3} textAlign="center">
          <SoftTypography variant="h5" color="dark" fontWeight="bold" sx={{ mb: 1 }}>
            Upgrade to Merchant Fleet Operator
          </SoftTypography>
          <SoftTypography variant="body2" color="text" fontWeight="regular">
            We pre-filled your customer profile details below. Complete your business location details to launch your shop on rents.ma.
          </SoftTypography>
        </SoftBox>

        <SoftBox px={3} pb={5}>
          <SoftBox component="form" role="form" onSubmit={submitHandler}>
            <Grid container spacing={3}>
              
              {/* Existing User Demographics (Read-only / Pre-filled) */}
              <Grid item xs={12} sm={6}>
                <FormField
                  placeholder={t("First Name")}
                  name="firstName"
                  value={inputs.firstName}
                  onChange={changeHandler}
                  error={errors.firstNameError}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <FormField
                  placeholder={t("Last Name")}
                  name="lastName"
                  value={inputs.lastName}
                  onChange={changeHandler}
                  error={errors.lastNameError}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <SoftInput 
                  type="email"
                  fullWidth
                  name="email"
                  value={inputs.email}
                  onChange={changeHandler}
                  disabled
                  placeholder="Email Address"
                />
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
                    {t("Valid phone number is required.")}
                  </SoftTypography>
                )}
              </Grid>

              {/* Missing Fleet Location Specifications */}
              <Grid item xs={12} sm={8}>
                <FormField
                  placeholder={t("Street / Shop Address")}
                  name="streetAddress"
                  value={inputs.streetAddress}
                  onChange={changeHandler}
                  error={errors.streetAddressError}
                />
                {errors.streetAddressError && (
                  <SoftTypography variant="caption" color="error" fontWeight="light" sx={{ mt: 0.5, display: "block" }}>
                    {t("Shop address is required to register your business.")}
                  </SoftTypography>
                )}
              </Grid>

              <Grid item xs={12} sm={4}>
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

              <Grid item xs={12} sm={6}>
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

              <Grid item xs={12} sm={6}>
                <SoftSelect
                  label={t("Country")}
                  placeholder={t("Country")}
                  options={[
                    { value: "Morocco", label: "Morocco" },
                    { value: "France", label: "France" },
                    { value: "Spain", label: "Spain" },
                  ]}
                  value={inputs.country ? { value: inputs.country, label: inputs.country } : null}
                  onChange={(selectedOption) => {
                    setInputs((prev) => ({ ...prev, country: selectedOption ? selectedOption.value : "" }));
                  }}
                />
              </Grid>

              {/* Terms Checkbox & Form Controls */}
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
                      &nbsp;&nbsp;I agree to the Merchant Service&nbsp;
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
                      You must agree to the Terms and Conditions to launch your shop.
                    </SoftTypography>
                  )}
                  {errors.submissionError && (
                    <SoftTypography variant="caption" color="error" fontWeight="medium" sx={{ mt: 1 }}>
                      Unable to upgrade profile. Please verify your details or contact support.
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
                    {isSubmitting ? "Activating Merchant Account..." : "Launch Merchant Shop"}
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

export default BecomeSeller;