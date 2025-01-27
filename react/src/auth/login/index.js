import axios from 'axios';


import { useContext, useState } from "react";

// react-router-dom components
import { Link } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import Grid from "@mui/material/Grid";

// @mui material components
import Card from "@mui/material/Card";
import Switch from "@mui/material/Switch";

// Soft UI Dashboard PRO React components
import SoftBox from "components/SoftBox";
import { useTranslation } from 'react-i18next';
import SoftTypography from "components/SoftTypography";
import SoftInput from "components/SoftInput";
import SoftButton from "components/SoftButton";

import AuthService from "services/auth-service";
import { AuthContext } from "context";



import PageLayout from "examples/LayoutContainers/PageLayout";

import Socials from "auth/components/Socials";
import Separator from "auth/components/Separator";

// Images
const imagePath = process.env.REACT_APP_IMAGE_PATH || '';

// Define the dynamic path for the image
const curved9 = `${imagePath}/curved-images/curved9.jpg`;

export {
  curved9
};


function Login() {
  const { t } = useTranslation();

  const [userId, setUserId] = useState(null);
  const [accessToken, setAccessToken] = useState(null); 
  const [refreshToken, setRefreshToken] = useState(null); 

  const authContext = useContext(AuthContext);
  const [rememberMe, setRememberMe] = useState(false);
  const [inputs, setInputs] = useState({
    email: "",
    password: "",
  });
  const [errors, setErrors] = useState({
    emailError: false,
    passwordError: false,
    credentialsErros: false,
    textError: "",
  });

  const navigate = useNavigate();

  const [role, setRole] = useState(null); // Track user role

  const handleSetRememberMe = () => setRememberMe(!rememberMe);

  const changeHandler = (e) => {
    setInputs({
      ...inputs,
      [e.target.name]: e.target.value,
    });
  };


  const [isSubmitting, setIsSubmitting] = useState(false);


  const submitHandler = async (e) => {
    e.preventDefault();

    setIsSubmitting(true);


    const mailFormat =  /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (inputs.email.trim().length === 0 || !inputs.email.trim().match(mailFormat)) {
      setIsSubmitting(false);

      setErrors({ ...errors, emailError: true });
      return;
    }

    if (inputs.password.trim().length < 6 || inputs.password.length > 255) {
      setIsSubmitting(false);

      setErrors({ ...errors, passwordError: true });
      return;
    }

    const newUser = { email: inputs.email, password: inputs.password };

    const myData = {
      data: {
        type: "token",
        attributes: { ...newUser },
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
      if (res.hasOwnProperty("message")) {
        setIsSubmitting(false);

        setErrors({ ...errors, credentialsErros: true, textError: res.message });
      } else {
        setIsSubmitting(false);

        setErrors({ ...errors, credentialsErros: true, textError: res.errors[0].detail });
      }
    }

    return () => {
      setInputs({
        email: "",
        password: "",
      });

      setErrors({
        emailError: false,
        passwordError: false,
        credentialsErros: false,
        textError: "",
      });

      setIsSubmitting(false);

    };



  };



 


  return (
    <Grid item xs={11} sm={10} md={8} lg={8} xl={4} sx={{ m: 3, mx: "auto" }}>



        <Card sx={{ boxShadow: 3 }}>
          


          <SoftBox p={2.6}>


            <SoftBox mb={3} textAlign="center">

              <SoftTypography  variant="h4" color="dark" fontWeight="bold">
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
            </SoftBox>

            <SoftBox component="form"  role="form" method="POST" onSubmit={submitHandler}>
              <SoftBox mb={3}>
                <SoftInput type="email"
                  label="Email"
                  fullWidth
                  name="email"
                  placeholder="Email Address"
                  onChange={changeHandler}
                  error={errors.emailError} />
              </SoftBox>
              <SoftBox mb={3}>
                <SoftInput 
                type="password"
                label="Password"
                fullWidth
                name="password"
                placeholder="Password"
                onChange={changeHandler}
                error={errors.passwordError}
                 />
              </SoftBox>
              <SoftBox display="flex" alignItems="center">
                <Switch checked={rememberMe} onChange={handleSetRememberMe} />
                <SoftTypography
                  variant="button"
                  fontWeight="regular"
                  color="text"
                  onClick={handleSetRememberMe}
                  sx={{ cursor: "pointer", userSelect: "none", ml: -1 }}
                >
                  &nbsp;&nbsp;  Remember me
                </SoftTypography>
              </SoftBox>

              {errors.credentialsErros && (
                <SoftTypography variant="caption" color="error" fontWeight="light">
                  {errors.textError}
                </SoftTypography>
              )}

              {(role === "seller" || role === null) && (
                <SoftBox mt={4} mb={1}>
                  <SoftButton  sx={{  py: 2 }} variant="gradient" color="info" fullWidth type="submit"
                  
                  disabled={isSubmitting}


                  >
                    

                    {isSubmitting ? "Sign in..." : "Sign in"}
                  </SoftButton>
                </SoftBox>

              )}

              {role && role !== "seller" && (
                <SoftBox mt={2}>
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

                        
                        authContext.loginseller(accessToken,refreshToken);

                      } else {
                        alert("Please enter an email address.");
                      }
                    }}

                  >
                    Become a seller
                  </SoftButton>
                </SoftBox>
              )}

             

              
              
            </SoftBox>
          </SoftBox>

          <Separator />
          <SoftBox py={2}  display="flex" justifyContent="center" alignItems="center">
           
          

           <Socials />
         
          </SoftBox>

          

        </Card>

      

    </Grid>
  );
}

export default Login;
