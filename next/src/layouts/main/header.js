'use client';

import { useState, useEffect, useCallback, useContext } from 'react';
import PropTypes from 'prop-types';
import dynamic from 'next/dynamic';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Container from '@mui/material/Container';
import Alert from "@mui/material/Alert";
import IconButton from '@mui/material/IconButton';
import { useTheme } from '@mui/material/styles';

import { useTranslate } from 'src/locales/use-locales';
import { initializeEcho } from 'src/utils/echo';
import { AuthContext } from 'src/context/AuthContextProvider';
import { useOffSetTop } from 'src/hooks/use-off-set-top';
import { bgBlur } from 'src/theme/css';
import Logo from 'src/components/logo/logo';
import LoginDialog from 'src/sections/auth/login-dialog';
import UserIcon from 'src/assets/icons/UserIcon';
import { RouterLink } from 'src/routes/components';
import { paths as getPaths } from 'src/routes/paths';
import useAuthDialog from 'src/hooks/use-authdialog';

import { HEADER } from '../config-layout';
import { navConfig } from './config-navigation';
import HeaderShadow from './header-shadow';

const NavMobile = dynamic(() => import('./nav/mobile'), {
  ssr: false,
  loading: () => <Box sx={{ width: 40, height: 40 }} />
});

const NavDesktop = dynamic(() => import('./nav/desktop'), {
  ssr: false,
  loading: () => <Box sx={{ width: 100, height: 40 }} />
});

const LanguagePopover = dynamic(
  () => import('src/layouts/main/language-popover'),
  { ssr: false, loading: () => <Box sx={{ width: 33, height: 33, ml: 2 }} /> }
);

export default function Header({ headerOnDark, onOpenNav, headerColor = 'white', headerColorMobile = 'white' }) {
  const theme = useTheme();
  const offset = useOffSetTop();
  const { t, currentLang } = useTranslate();
  const paths = getPaths(currentLang.value);
  const navigationData = navConfig(currentLang.value);

  const { requireAuth, loginDialogOpen, handleLoginDialogClose } = useAuthDialog();
  const { emailVerified, userId, isAuthenticated, isLoading } = useContext(AuthContext);
  const [unreadCount, setUnreadCount] = useState(0);

  // Laravel Echo clean channel cleanup
  useEffect(() => {
    if (!isAuthenticated || !userId) {
      return undefined;
    }

    const echo = initializeEcho();
    if (!echo) {
      return undefined;
    }

    const channelName = `notifications.${userId}`;
    const channel = echo.private(channelName);

    channel.listen('.notification.sent', (event) => {
      setUnreadCount((prev) => prev + 1);
    });

    channel.error((err) => {
      console.error('Pusher Channel Error:', err);
    });

    return () => {
      channel.stopListening('.notification.sent');
      echo.leaveChannel(channelName);
    };
  }, [userId, isAuthenticated]);

  const renderContent = (
    <>
      <Box sx={{ display: { xs: 'block', md: 'none' } }}>
        <NavMobile data={navigationData} />
      </Box>

      <Box sx={{ lineHeight: 0, position: 'relative' }}>
        <Logo />
      </Box>

      <Stack
        flexGrow={1}
        alignItems="center"
        sx={{
          height: 1,
          display: { xs: 'none', md: 'flex' },
        }}
      >
        <NavDesktop data={navigationData} />
      </Stack>

      <Box sx={{ flexGrow: { xs: 1, md: 'unset' } }} />

      <Stack spacing={2} direction="row" alignItems="center" justifyContent="flex-end">
        <Stack spacing={3} direction="row" alignItems="center" flexGrow={1} justifyContent="flex-end">
          <LanguagePopover data-slot="localization" />

          <IconButton
            onClick={onOpenNav}
            size="small"
            color="inherit"
            aria-label="user info"
          >
            <UserIcon width={26} height={26} />
          </IconButton>
        </Stack>
      </Stack>

      <LoginDialog open={loginDialogOpen} onClose={handleLoginDialogClose} />
    </>
  );

  return (
    <AppBar>
      <Toolbar
        disableGutters
        sx={{
          height: {
            xs: HEADER.H_MOBILE,
            md: HEADER.H_DESKTOP,
          },
          transition: theme.transitions.create(['height', 'background-color'], {
            easing: theme.transitions.easing.easeInOut,
            duration: theme.transitions.duration.shorter,
          }),
          ...(headerOnDark && {
            color: {
              xs: headerColorMobile === 'white' ? 'common.white' : 'text.primary',
              md: headerColor === 'white' ? 'common.white' : 'text.primary',
            },
          }),
          ...(offset && {
            ...bgBlur({ color: theme.palette.background.default }),
            color: 'text.primary',
            height: {
              md: HEADER.H_DESKTOP - 16,
            },
          }),
        }}
      >
        <Container
          maxWidth={false}
          sx={{
            height: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            pl: { xs: '8px', lg: '50px' },
            pr: { xs: '8px', lg: '50px' },
          }}
        >
          {!isLoading && !emailVerified && isAuthenticated && (
            <Alert
              severity="warning"
              sx={{ position: "fixed", top: 0, left: 0, right: 0, width: "100%", zIndex: 2000 }}
              action={
                <Button
                  component={RouterLink}
                  href={paths.verification}
                  color="primary"
                  variant="contained"
                >
                  {t("Verify Now")}
                </Button>
              }
            >
              {t("Your email is not verified. Please check your inbox.")}
            </Alert>
          )}
          {renderContent}
        </Container>
      </Toolbar>
      {offset && <HeaderShadow />}
    </AppBar>
  );
}

Header.propTypes = {
  headerOnDark: PropTypes.bool,
  onOpenNav: PropTypes.func,
  headerColor: PropTypes.oneOf(['white', 'black']),
  headerColorMobile: PropTypes.oneOf(['white', 'black']),
};
