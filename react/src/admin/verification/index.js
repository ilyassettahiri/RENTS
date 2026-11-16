import { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

// @mui material components
import Card from "@mui/material/Card";
import Icon from "@mui/material/Icon";

// Soft UI Dashboard PRO React components
import SoftBox from "components/SoftBox";
import SoftButton from "components/SoftButton";
import SoftTypography from "components/SoftTypography";
import SoftAlert from "components/SoftAlert";

import AuthService from "services/auth-service";
import { AuthContext } from "context";

// Email verification page (/verification), opened from the "Your email is not verified"
// banner. The seller can resend the link (the server allows 6 sends a minute; the page
// waits 60 s between sends) and re-check the status after clicking the link in the email.

const RESEND_WAIT_SECONDS = 60;

function Verification() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user, fetchUserData } = useContext(AuthContext);

  const email = user?.attributes?.email || "";
  const isVerified = Boolean(user?.attributes?.email_verified_at);

  const [secondsLeft, setSecondsLeft] = useState(0);
  const [sending, setSending] = useState(false);
  const [checking, setChecking] = useState(false);
  const [message, setMessage] = useState(null); // { color, text }

  // Countdown before the next resend.
  useEffect(() => {
    if (secondsLeft <= 0) return undefined;
    const timer = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [secondsLeft]);

  const handleResend = async () => {
    if (sending || secondsLeft > 0) return;
    setSending(true);
    setMessage(null);
    try {
      const response = await AuthService.resendVerification();
      if (response?.verified) {
        // Already verified (for example in another tab): refresh the status.
        await fetchUserData();
      } else {
        setMessage({ color: "success", text: t("A new verification link has been sent.") });
        setSecondsLeft(RESEND_WAIT_SECONDS);
      }
    } catch (error) {
      // The HTTP helper throws the response body ({ message: "Too Many Attempts." } for 429).
      const tooMany =
        error?.status === 429 ||
        error?.response?.status === 429 ||
        /too many attempts/i.test(error?.message || "");
      setMessage({
        color: "error",
        text: tooMany
          ? t("Too many attempts. Please wait a minute and try again.")
          : t("The email could not be sent. Please try again later."),
      });
      if (tooMany) setSecondsLeft(RESEND_WAIT_SECONDS);
    } finally {
      setSending(false);
    }
  };

  const handleCheck = async () => {
    setChecking(true);
    setMessage(null);
    try {
      const { profileData } = await fetchUserData();
      if (!profileData?.attributes?.email_verified_at) {
        setMessage({ color: "warning", text: t("Not verified yet. Click the link in the email first.") });
      }
    } finally {
      setChecking(false);
    }
  };

  let resendLabel = t("Resend the email");
  if (sending) resendLabel = t("Sending...");
  else if (secondsLeft > 0) resendLabel = t("Resend in {{seconds}}s", { seconds: secondsLeft });

  return (
    <SoftBox mt={3} mb={8} display="flex" justifyContent="center">
      <Card sx={{ width: "100%", maxWidth: 560 }}>
        <SoftBox p={{ xs: 3, md: 4 }} textAlign="center">
          <SoftBox
            display="inline-flex"
            alignItems="center"
            justifyContent="center"
            width="64px"
            height="64px"
            borderRadius="50%"
            bgColor={isVerified ? "success" : "info"}
            variant="gradient"
            color="white"
            mb={2}
          >
            <Icon fontSize="large">{isVerified ? "verified" : "mark_email_unread"}</Icon>
          </SoftBox>

          {isVerified ? (
            <>
              <SoftTypography variant="h4" fontWeight="bold">
                {t("Your email is verified")}
              </SoftTypography>
              <SoftTypography variant="body2" color="text" mt={1.5}>
                {email}
              </SoftTypography>
              <SoftTypography variant="body2" color="text" mt={1}>
                {t("Thanks, your account is fully set up.")}
              </SoftTypography>
              <SoftBox mt={3}>
                <SoftButton variant="gradient" color="info" onClick={() => navigate("/dashboard")}>
                  {t("Go to dashboard")}
                </SoftButton>
              </SoftBox>
            </>
          ) : (
            <>
              <SoftTypography variant="h4" fontWeight="bold">
                {t("Verify your email")}
              </SoftTypography>
              <SoftTypography variant="body2" color="text" mt={1.5}>
                {t("We sent a verification link to")}
              </SoftTypography>
              <SoftTypography variant="body2" fontWeight="bold" sx={{ wordBreak: "break-all" }}>
                {email}
              </SoftTypography>
              <SoftTypography variant="body2" color="text" mt={1.5}>
                {t("Open the email and click the link to verify your account. Check your spam folder if you can't find it.")}
              </SoftTypography>

              {message && (
                <SoftAlert color={message.color} mt={3} mb={0}>
                  <SoftTypography variant="body2" color="white" fontWeight="medium">
                    {message.text}
                  </SoftTypography>
                </SoftAlert>
              )}

              <SoftBox
                mt={3}
                display="flex"
                flexDirection={{ xs: "column", sm: "row" }}
                justifyContent="center"
                gap={1.5}
              >
                <SoftButton
                  variant="gradient"
                  color="info"
                  onClick={handleResend}
                  disabled={sending || secondsLeft > 0}
                >
                  {resendLabel}
                </SoftButton>
                <SoftButton variant="outlined" color="dark" onClick={handleCheck} disabled={checking}>
                  {checking ? t("Checking...") : t("I have verified it")}
                </SoftButton>
              </SoftBox>
            </>
          )}
        </SoftBox>
      </Card>
    </SoftBox>
  );
}

export default Verification;
