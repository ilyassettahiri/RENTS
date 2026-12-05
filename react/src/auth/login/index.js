/* eslint-disable react/prop-types */
import { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Grid from "@mui/material/Grid";
import Card from "@mui/material/Card";
import Icon from "@mui/material/Icon";
import Checkbox from "@mui/material/Checkbox";
import Box from "@mui/material/Box";
import { useTranslation } from 'react-i18next';
import LangSwitch from "auth/components/LangSwitch";
import SoftTypography from "components/SoftTypography";
import SoftInput from "components/SoftInput";
import SoftButton from "components/SoftButton";

import AuthService from "services/auth-service";
import { AuthContext } from "context";

const imagePath = process.env.REACT_APP_IMAGE_PATH || '';
const curved9 = `${imagePath}/curved-images/curved9.jpg`;
export { curved9 };

// Visible label above each field (the fields only had placeholders, which disappear when typing)
function Label({ htmlFor, children }) {
  return (
    <SoftTypography component="label" htmlFor={htmlFor} variant="caption" fontWeight="bold" display="block" mb={0.75} ml={0.25}>
      {children}
    </SoftTypography>
  );
}

function Login() {
  const { t, i18n } = useTranslation();
  const authContext = useContext(AuthContext);
  const navigate = useNavigate();

  const [userId, setUserId] = useState(null);
  const [accessToken, setAccessToken] = useState(null); 
  const [refreshToken, setRefreshToken] = useState(null); 
  const [showPassword, setShowPassword] = useState(false);
  // Ticked: stay signed in 30 days (the server's session length); unticked: until the browser closes
  const [keepSignedIn, setKeepSignedIn] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [role, setRole] = useState(null);

  const [inputs, setInputs] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({
    emailError: false,
    passwordError: false,
    credentialsErrors: false,
    textError: "",
  });


  // SUCCESS: Typing now dynamically clears field-specific red error borders
  const changeHandler = (e) => {
    const { name, value } = e.target;
    setInputs((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({
      ...prev,
      [`${name}Error`]: false,
      credentialsErrors: false, // Clear global alert once user edits fields
    }));
  };

  const submitHandler = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    const mailFormat = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!inputs.email.trim() || !inputs.email.trim().match(mailFormat)) {
      setIsSubmitting(false);
      setErrors((prev) => ({ ...prev, emailError: true }));
      return;
    }

    if (inputs.password.trim().length < 6 || inputs.password.length > 255) {
      setIsSubmitting(false);
      setErrors((prev) => ({ ...prev, passwordError: true }));
      return;
    }

    const myData = {
      email: inputs.email.trim(),
      password: inputs.password,
    };

    try {
      const response = await AuthService.login(myData);

      setAccessToken(response.access_token);
      setRefreshToken(response.refresh_token);

      // An account can have several roles: a traveller who became a seller keeps "customer" and
      // gets "seller" ([customer, seller]). Only the first role was checked, so those sellers were
      // told "not a seller account yet" at every sign-in (2026-12-02).
      const roles = (response.roles || []).map((r) => String(r).toLowerCase());
      if (roles.includes("seller") || roles.includes("super-admin")) {
        authContext.login(response.access_token, response.refresh_token, { remember: keepSignedIn });
      } else {
        setIsSubmitting(false);
        setUserId(response.id);
        setRole(roles[0] || "customer");
      }
    } catch (res) {
      setIsSubmitting(false);
      const errorMessage = res.hasOwnProperty("message") 
        ? res.message 
        : (res.errors?.[0]?.detail || "An unexpected error occurred.");
      
      setErrors((prev) => ({
        ...prev,
        credentialsErrors: true,
        textError: errorMessage
      }));
    }
  };

  return (
    <Grid item xs={11} sm={8} md={6} lg={5} xl={4} sx={{ m: 3, mx: "auto" }}>
      <Card sx={{ boxShadow: 3 }}>
        <Box p={{ xs: 2.5, sm: 3.5 }}>
          <Box mb={3} textAlign="center">
            <SoftTypography variant="h4" color="dark" fontWeight="bold">
              {t("Sign in")}
            </SoftTypography>
            {/* What this is: the seller side of rents.ma */}
            <SoftTypography variant="button" color="text" fontWeight="regular" display="block">
              {t("Seller dashboard: your bookings, listings and customers on rents.ma.")}
            </SoftTypography>
          </Box>

          <Box component="form" role="form" method="POST" onSubmit={submitHandler} noValidate>
            <Box mb={2.5}>
              <Label htmlFor="login-email">{t("Email Address")}</Label>
              <SoftInput
                id="login-email"
                type="email"
                fullWidth
                name="email"
                autoComplete="email"
                inputMode="email"
                value={inputs.email}
                placeholder="you@example.com"
                onChange={changeHandler}
                error={errors.emailError}
              />
              {errors.emailError && (
                <SoftTypography variant="caption" color="error" display="block" mt={0.5}>
                  {t("Enter a valid email address.")}
                </SoftTypography>
              )}
            </Box>

            <Box mb={1}>
              <Box display="flex" justifyContent="space-between" alignItems="baseline">
                <Label htmlFor="login-password">{t("Password")}</Label>
                {/* The reset page existed but nothing linked to it */}
                <SoftTypography component={Link} to="/auth/forgot-password" variant="caption" color="info" fontWeight="medium">
                  {t("Forgot password?")}
                </SoftTypography>
              </Box>
              <SoftInput
                id="login-password"
                type={showPassword ? "text" : "password"}
                fullWidth
                name="password"
                autoComplete="current-password"
                value={inputs.password}
                placeholder="••••••••"
                onChange={changeHandler}
                error={errors.passwordError}
                icon={{
                  direction: "right",
                  component: (
                    <Box
                      component="button"
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? t("Hide password") : t("Show password")}
                      title={showPassword ? t("Hide password") : t("Show password")}
                      sx={{ border: 0, background: "none", p: 0, cursor: "pointer", color: "#8392ab", display: "flex" }}
                    >
                      <Icon fontSize="small">{showPassword ? "visibility_off" : "visibility"}</Icon>
                    </Box>
                  ),
                }}
              />
              {errors.passwordError && (
                <SoftTypography variant="caption" color="error" display="block" mt={0.5}>
                  {t("The password has at least 6 characters.")}
                </SoftTypography>
              )}
            </Box>

            <Box display="flex" alignItems="center" ml={-1} mt={0.5}>
              <Checkbox id="keep-signed-in" size="small" checked={keepSignedIn} onChange={(e) => setKeepSignedIn(e.target.checked)} />
              <SoftTypography component="label" htmlFor="keep-signed-in" variant="button" color="text" fontWeight="regular" sx={{ cursor: "pointer", userSelect: "none" }}>
                {t("Keep me signed in")}
              </SoftTypography>
            </Box>

            {errors.credentialsErrors && (
              <Box mt={2} p={1.25} borderRadius="md" sx={{ bgcolor: "#fef2f2", border: "1px solid #fecaca" }}>
                <SoftTypography variant="caption" color="error" fontWeight="medium">
                  {t(errors.textError)}
                </SoftTypography>
              </Box>
            )}

            {(role === "seller" || role === null) && (
              <Box mt={3} mb={1}>
                <SoftButton sx={{ py: 1.75 }} variant="gradient" color="info" fullWidth type="submit" disabled={isSubmitting}>
                  {isSubmitting ? t("Signing in...") : t("Sign in")}
                </SoftButton>
              </Box>
            )}

            {role && role !== "seller" && (
              <Box mt={2}>
                <SoftTypography variant="body2" color="error" fontWeight="medium" textAlign="center" mb={2}>
                  {t("This account is not a seller account yet. Become a seller to list your offers on rents.ma.")}
                </SoftTypography>
                <SoftButton
                  sx={{ py: 1.75 }}
                  variant="gradient"
                  color="info"
                  fullWidth
                  onClick={() => {
                    if (inputs.email) {
                      localStorage.setItem("sellerEmail", inputs.email);
                      localStorage.setItem("userID", userId);
                      authContext.loginseller(accessToken, refreshToken, { remember: keepSignedIn });
                    }
                  }}
                >
                  {t("Become a seller")}
                </SoftButton>
                {/* A traveller who came here by mistake: their bookings are on rents.ma. And the
                    Sign in button was gone, so another account could not be tried. */}
                <SoftButton
                  sx={{ mt: 1.25, py: 1.5 }}
                  variant="outlined"
                  color="info"
                  fullWidth
                  component="a"
                  href={i18n.language === "fr" ? "https://rents.ma/fr/dashboard/reservations" : "https://rents.ma/en/dashboard/reservations"}
                >
                  {t("I'm a traveller: see my bookings on rents.ma")}
                </SoftButton>
                <Box textAlign="center" mt={1.5}>
                  <SoftTypography
                    component="button"
                    type="button"
                    variant="button"
                    color="text"
                    fontWeight="medium"
                    onClick={() => {
                      setRole(null);
                      setInputs({ email: "", password: "" });
                    }}
                    sx={{ background: "none", border: 0, cursor: "pointer", textDecoration: "underline" }}
                  >
                    {t("Use another account")}
                  </SoftTypography>
                </Box>
              </Box>
            )}
          </Box>

          {/* (Facebook / Apple / Google buttons removed: they had no action and did nothing.) */}
          <Box mt={3} pt={2.5} textAlign="center" sx={{ borderTop: "1px solid #f0f2f5" }}>
            <SoftTypography variant="button" color="text" fontWeight="regular">
              {t("New on rents.ma?")}{" "}
              <SoftTypography component={Link} to="/auth/register" variant="button" color="info" fontWeight="bold">
                {t("Create a seller account")}
              </SoftTypography>
            </SoftTypography>
          </Box>
        </Box>
      </Card>
      <Box mt={2} textAlign="center">
        <SoftTypography component="a" href={i18n.language?.startsWith("fr") ? "https://rents.ma/fr" : "https://rents.ma"} variant="caption" color="text">
          ← {t("Back to rents.ma")}
        </SoftTypography>
        <LangSwitch />
      </Box>
    </Grid>
  );
}

export default Login;