'use client';

import { useContext, useState, useEffect } from "react";
import AuthService from 'src/services/auth-service';
import { AuthContext } from "src/context/AuthContextProvider";
import { useRouter } from "src/routes/hooks";

import { useTranslation } from 'react-i18next';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Alert from '@mui/material/Alert';

export default function VerificationView() {
  const { t, i18n } = useTranslation();
  const [canResend, setCanResend] = useState(true);
  // Feedback after "Resend": nothing was shown on success, and a browser alert() in English on error
  const [status, setStatus] = useState(null); // 'sent' | 'error' | null

  // ⚡ Ensure you pull user/loading state if your AuthContext has them
  const { emailVerified, loading } = useContext(AuthContext);
  const router = useRouter();

  useEffect(() => {
    // ⚡ Don't redirect while auth state is still loading from storage/API
    if (loading) return;

    // ⚡ Strictly check that emailVerified is explicitly true
    if (emailVerified === true) {
      // Was '/', the English home: go to the home page in the visitor's language
      router.push(i18n?.language?.startsWith('fr') ? '/fr' : '/en');
    }
  }, [emailVerified, loading, router, i18n?.language]);

  const handleResendVerification = async () => {
    if (!canResend) return;

    try {
      await AuthService.resendVerification();

      setStatus('sent');
      setCanResend(false);
      setTimeout(() => setCanResend(true), 60000); // 1-minute cooldown
    } catch (error) {
      console.error(error);
      setStatus('error');
    }
  };

  if (loading) {
    return null; // Or a loading spinner
  }

  return (
    <Container
      sx={{
        pt: { xs: 5, md: 10 },
        pb: { xs: 10, md: 15 },
      }}
    >
      <Typography variant="h2" paragraph>
        {t('Verify Your Email')}
      </Typography>
      <Typography variant="body1" paragraph sx={{ mt: 3 }}>
        {t('A verification link has been sent to your email. Please check your inbox and click on the link to verify your account.')}
      </Typography>

      <Button
        sx={{ mt: 3, px: 3, py: 1.5 }}
        color="primary"
        variant="contained"
        onClick={handleResendVerification}
        disabled={!canResend}
      >
        {canResend ? t('Resend Verification Email') : t('Please wait...')}
      </Button>

      {status === 'sent' && (
        <Alert severity="success" sx={{ mt: 3, maxWidth: 560 }}>
          {t('A new link has been sent. Check your inbox and your spam folder.')}
        </Alert>
      )}
      {status === 'error' && (
        <Alert severity="error" sx={{ mt: 3, maxWidth: 560 }}>
          {t('The email could not be sent. Please try again in a few minutes.')}
        </Alert>
      )}
    </Container>
  );
}
