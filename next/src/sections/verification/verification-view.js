'use client';

import { useContext, useState, useEffect } from "react";
import AuthService from 'src/services/auth-service';
import { AuthContext } from "src/context/AuthContextProvider";
import { useRouter } from "src/routes/hooks";

import { useTranslation } from 'react-i18next';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';

export default function VerificationView() {
  const { t } = useTranslation();
  const [canResend, setCanResend] = useState(true);

  // ⚡ Ensure you pull user/loading state if your AuthContext has them
  const { emailVerified, loading } = useContext(AuthContext);
  const router = useRouter();

  useEffect(() => {
    // ⚡ Don't redirect while auth state is still loading from storage/API
    if (loading) return;

    // ⚡ Strictly check that emailVerified is explicitly true
    if (emailVerified === true) {
      router.push('/');
    }
  }, [emailVerified, loading, router]);

  const handleResendVerification = async () => {
    if (!canResend) return;

    try {
      await AuthService.resendVerification();

      setCanResend(false);
      setTimeout(() => setCanResend(true), 60000); // 1-minute cooldown
    } catch (error) {
      console.error(error);
      alert('Failed to resend verification email. Please try again later.');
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
    </Container>
  );
}
