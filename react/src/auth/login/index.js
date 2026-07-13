import { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Grid from "@mui/material/Grid";
import Card from "@mui/material/Card";
import Switch from "@mui/material/Switch";
import Box from "@mui/material/Box";
import { useTranslation } from 'react-i18next';
import SoftTypography from "components/SoftTypography";
import SoftInput from "components/SoftInput";
import SoftButton from "components/SoftButton";

import AuthService from "services/auth-service";
import { AuthContext } from "context";
import Socials from "auth/components/Socials";
import Separator from "auth/components/Separator";

const imagePath = process.env.REACT_APP_IMAGE_PATH || '';
const curved9 = `${imagePath}/curved-images/curved9.jpg`;
export { curved9 };

function Login() {
  const { t } = useTranslation();
  const authContext = useContext(AuthContext);
  const navigate = useNavigate();

  const [userId, setUserId] = useState(null);
  const [accessToken, setAccessToken] = useState(null); 
  const [refreshToken, setRefreshToken] = useState(null); 
  const [rememberMe, setRememberMe] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [role, setRole] = useState(null);

  const [inputs, setInputs] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({
    emailError: false,
    passwordError: false,
    credentialsErrors: false,
    textError: "",
  });

  const handleSetRememberMe = () => setRememberMe(!rememberMe);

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
      data: {
        type: "token",
        attributes: { email: inputs.email, password: inputs.password },
      },
    };

    try {
      const response = await AuthService.login(myData);

      setAccessToken(response.access_token);
      setRefreshToken(response.refresh_token);

      if (response.roles[0] === "seller") {
        authContext.login(response.access_token, response.refresh_token);
      } else {
        setIsSubmitting(false);
        setUserId(response.id);
        setRole(response.roles[0]);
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
    <Grid item xs={11} sm={10} md={8} lg={8} xl={4} sx={{ m: 3, mx: "auto" }}>
      <Card sx={{ boxShadow: 3 }}>
        <Box p={2.6}>
          <Box mb={3} textAlign="center">
            <SoftTypography variant="h4" color="dark" fontWeight="bold">
              Login
            </SoftTypography>
            <SoftTypography variant="button" color="text" fontWeight="regular">
              Don’t have an account?&nbsp;
              <SoftTypography
                component={Link}
                to="/auth/register"
                variant="button"
                color="info"
                fontWeight="bold"
                textGradient
              >
                Get started
              </SoftTypography>
            </SoftTypography>
          </Box>

          <Box component="form" role="form" method="POST" onSubmit={submitHandler}>
            <Box mb={3}>
              <SoftInput 
                type="email"
                label="Email"
                fullWidth
                name="email"
                value={inputs.email}
                placeholder="Email Address"
                onChange={changeHandler}
                error={errors.emailError} 
              />
            </Box>
            <Box mb={3}>
              <SoftInput 
                type="password"
                label="Password"
                fullWidth
                name="password"
                value={inputs.password}
                placeholder="Password"
                onChange={changeHandler}
                error={errors.passwordError}
              />
            </Box>
            
            <Box display="flex" alignItems="center">
              <Switch checked={rememberMe} onChange={handleSetRememberMe} />
              <SoftTypography
                variant="button"
                fontWeight="regular"
                color="text"
                onClick={handleSetRememberMe}
                sx={{ cursor: "pointer", userSelect: "none", ml: -1 }}
              >
                &nbsp;&nbsp; Remember me
              </SoftTypography>
            </Box>

            {errors.credentialsErrors && (
              <Box mt={2}>
                <SoftTypography variant="caption" color="error" fontWeight="medium">
                  {errors.textError}
                </SoftTypography>
              </Box>
            )}

            {(role === "seller" || role === null) && (
              <Box mt={4} mb={1}>
                <SoftButton 
                  sx={{ py: 2 }} 
                  variant="gradient" 
                  color="info" 
                  fullWidth 
                  type="submit"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Sign in..." : "Sign in"}
                </SoftButton>
              </Box>
            )}

            {role && role !== "seller" && (
              <Box mt={2}>
                <SoftTypography
                  variant="body2"
                  color="error"
                  fontWeight="medium"
                  textAlign="center"
                  mb={2}
                >
                  You aren’t currently a seller. To access seller features, please upgrade your account.
                </SoftTypography>
                <SoftButton
                  sx={{ py: 1.8 }}
                  variant="gradient"
                  color="info"
                  fullWidth
                  onClick={() => {
                    if (inputs.email) {
                      localStorage.setItem("sellerEmail", inputs.email);
                      localStorage.setItem("userID", userId);
                      authContext.loginseller(accessToken, refreshToken);
                    }
                  }}
                >
                  Become a seller
                </SoftButton>
              </Box>
            )}
          </Box>
        </Box>

        <Separator />
        <Box py={2} display="flex" justifyContent="center" alignItems="center">
          <Socials />
        </Box>
      </Card>
    </Grid>
  );
}

export default Login;