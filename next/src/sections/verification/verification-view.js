'use client';

import { useTranslation } from 'react-i18next';
import { useState, useEffect, useContext } from "react";

import Link from '@mui/material/Link';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

import { useRouter } from "src/routes/hooks";
import { RouterLink } from 'src/routes/components';
import { paths as getPaths } from 'src/routes/paths';

import AuthService from 'src/services/auth-service';
import { AuthContext } from "src/context/AuthContextProvider";

const COOLDOWN_SECONDS = 60;

export default function VerificationView() {
  const { t, i18n } = useTranslation();
  const lang = i18n?.language?.startsWith('fr') ? 'fr' : 'en';
  const paths = getPaths(lang);
  // Seconds before "Resend" works again (it said "Please wait..." for a minute with no count).
  const [secondsLeft, setSecondsLeft] = useState(0);
  // Feedback after "Resend": nothing was shown on success, and a browser alert() in English on error
  const [status, setStatus] = useState(null); // 'sent' | 'error' | null

  // The context names it isLoading: reading "loading" gave undefined, so the guard below never ran.
  const { emailVerified, isLoading, isAuthenticated, user } = useContext(AuthContext);
  const email = user?.attributes?.email ?? user?.email ?? '';
  const router = useRouter();

  useEffect(() => {
    // Don't redirect while auth state is still loading from storage/API
    if (isLoading) return;

    // Strictly check that emailVerified is explicitly true
    if (emailVerified === true) {
      // Was '/', the English home: go to the home page in the visitor's language
      router.push(`/${lang}`);
    }
  }, [emailVerified, isLoading, router, lang]);

  useEffect(() => {
    if (secondsLeft <= 0) return undefined;
    const timer = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [secondsLeft]);

  const handleResendVerification = async () => {
    if (secondsLeft > 0) return;

    try {
      await AuthService.resendVerification();

      setStatus('sent');
      setSecondsLeft(COOLDOWN_SECONDS);
    } catch (error) {
      console.error(error);
      setStatus('error');
    }
  };

  if (isLoading) {
    return null;
  }

  return (
    // Narrow and centred like the sign-in pages (it was a left-aligned page-wide block)
    <Container
      maxWidth="sm"
      sx={{
        pt: { xs: 5, md: 10 },
        pb: { xs: 10, md: 15 },
        textAlign: 'center',
      }}
    >
      <Typography variant="h3" component="h1" paragraph>
        {t('Verify Your Email')}
      </Typography>

      {isAuthenticated ? (
        <>
          <Typography variant="body1" paragraph sx={{ mt: 3 }}>
            {/* Which address it went to: a customer who mistyped it could not tell. */}
            {email
              ? t('We sent a verification link to {{email}}. Open it to confirm your account (check your spam folder too).', { email })
              : t('A verification link has been sent to your email. Please check your inbox and click on the link to verify your account.')}
          </Typography>
          {email && (
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              {t('Wrong address?')}{' '}
              <Link component={RouterLink} href={paths.eCommerce.personal} underline="always">
                {t('Correct it in your personal information')}
              </Link>
            </Typography>
          )}

          <Button
            sx={{ mt: 3, px: 3, py: 1.5 }}
            color="primary"
            variant="contained"
            onClick={handleResendVerification}
            disabled={secondsLeft > 0}
          >
            {secondsLeft > 0
              ? t('Resend possible in {{count}} s', { count: secondsLeft })
              : t('Resend Verification Email')}
          </Button>

          {status === 'sent' && (
            <Alert severity="success" sx={{ mt: 3, textAlign: 'left' }}>
              {t('A new link has been sent. Check your inbox and your spam folder.')}
            </Alert>
          )}
          {status === 'error' && (
            <Alert severity="error" sx={{ mt: 3, textAlign: 'left' }}>
              {t('The email could not be sent. Please try again in a few minutes.')}
            </Alert>
          )}
        </>
      ) : (
        <>
          {/* Signed out: "Resend" could only fail. */}
          <Typography variant="body1" paragraph sx={{ mt: 3 }}>
            {t('Sign in to get a new verification link.')}
          </Typography>
          {/* Back here after signing in, where the link can be resent (it went to the home page) */}
          <Button
            component={RouterLink}
            href={`${paths.login}?redirect=${encodeURIComponent(paths.verification)}`}
            sx={{ mt: 1, px: 3, py: 1.5 }}
            color="primary"
            variant="contained"
          >
            {t('Sign in')}
          </Button>
        </>
      )}
    </Container>
  );
}
