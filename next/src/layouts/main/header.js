"use client";


import {useState, useEffect, useCallback, useMemo, useContext} from 'react';
import { useTranslate } from 'src/locales/use-locales';

import PropTypes from 'prop-types';
import Box from '@mui/material/Box';
import { useRouter } from 'src/routes/hooks';

import { initializeEcho } from 'src/utils/echo';

import { AuthContext } from 'src/context/AuthContextProvider';
import Alert from "@mui/material/Alert";

import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Container from '@mui/material/Container';
import { alpha, useTheme } from '@mui/material/styles';
import Badge from '@mui/material/Badge';
import IconButton from '@mui/material/IconButton';
import { RouterLink } from 'src/routes/components';
import Iconify from 'src/components/iconify';
import { paths as getPaths } from 'src/routes/paths';
import useAuthDialog from 'src/hooks/use-authdialog';
import { AnimateBorder } from 'src/components/animate/animate-border';


import { LanguagePopover } from 'src/layouts/main/language-popover';

import { allLangs } from 'src/locales';

import { useOffSetTop } from 'src/hooks/use-off-set-top';
import { useResponsive } from 'src/hooks/use-responsive';
import { bgBlur } from 'src/theme/css';
import Logo from 'src/components/logo/logo';
import LoginDialog from 'src/sections/auth/login-dialog';

import ChatIcon from 'src/assets/icons/ChatIcon';
import UserIcon from 'src/assets/icons/UserIcon';
import NavMobile from './nav/mobile';
import NavDesktop from './nav/desktop';
import { HEADER } from '../config-layout';
import { navConfig } from './config-navigation';
import HeaderShadow from './header-shadow';



export default function Header({ headerOnDark, onOpenNav, headerColor = 'white', headerColorMobile = 'white'}) {
  const theme = useTheme();
  const offset = useOffSetTop();


  const router = useRouter();




    const {t, currentLang } = useTranslate();

  const paths = getPaths(currentLang.value);

  const navigationData = navConfig(currentLang.value);


  const { requireAuth, loginDialogOpen, handleLoginDialogClose } = useAuthDialog();

  const {emailVerified, userId, isAuthenticated } = useContext(AuthContext);


  const [unreadCount, setUnreadCount] = useState(0);

  const handleFavoriteClick = useCallback(() => {
    requireAuth(() => {
      window.location.href = paths.eCommerce.wishlist;
    });
  }, [requireAuth, paths.eCommerce.wishlist]);



  useEffect(() => {
    if (!isAuthenticated || !userId) {
      console.log('User is not authenticated. Notifications will not be set up.');
      return undefined; // Explicitly return undefined for consistency
    }

    const echo = initializeEcho(); // Initialize Echo if authToken exists
    if (!echo) {
      console.log('Echo not initialized due to missing auth token.');
      return undefined; // Explicitly return undefined for consistency
    }

    const channel = echo.private(`notifications.${userId}`);

    // Listen for .notification.sent
    channel.listen('.notification.sent', (event) => {
      setUnreadCount((prev) => prev + 1); // Increment unread notifications
    });

    channel.error((err) => {
      console.error('Channel error:', err);
    });

    // Cleanup on component unmount
    return () => {
      channel.stopListening('.notification.sent');
      console.log(`Stopped listening for notifications on: notifications.${userId}`);
    };
  }, [userId, isAuthenticated]);


  const handleChatClick = useCallback(() => {
    requireAuth(() => {
      setUnreadCount(0); // Clear notifications on chat open
      window.location.href = paths.eCommerce.chat; // Navigate to chat
    });
  }, [requireAuth, paths.eCommerce.chat]);



  const renderContent = (
    <>
      <Box
          sx={{
            display: {
              xs: 'block', // Hide on extra-small screens
              md: 'none', // Show on medium and larger screens
            },
          }}
      >

        <NavMobile data={navigationData}/>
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
        <Stack spacing={1} direction="row" alignItems="center">






                <Box
                  sx={{
                    borderRadius: 1,
                    position: 'relative',
                    bgcolor: '#1e90ff',
                    color: 'background.paper',
                    display: { xs: 'none', md: 'inline-flex' },

                  }}
                >
                  <AnimateBorder
                    animate={{
                      duration: 12,
                      distance: 40,
                      color: ['#fff', '#D32F2F'],
                      outline: `135deg, ${alpha('#fff', 0.04)}, ${alpha('#D32F2F', 0.04)}`, // Use alpha from MUI
                    }}
                    sx={{ width: 1, height: 1, minHeight: 'auto', position: 'absolute' }}
                  />

                  <Button
                    variant="text"
                    rel="noopener"

                    target="_blank"
                    href="https://accounts.rents.ma/dashboard"
                    sx={{ px: 3, py:1 }}
                  >
                    {t('createListing')}
                  </Button>
                </Box>




          <Stack spacing={3} direction="row" alignItems="center" flexGrow={1} justifyContent="flex-end">

          <LanguagePopover data-slot="localization" data={allLangs} />


            <Badge badgeContent={unreadCount} color="error">
              <IconButton onClick={handleChatClick} size="small" color="inherit">
                <ChatIcon width={24} height={24}/>
              </IconButton>
            </Badge>

            <Badge badgeContent={0} color="info">
                <IconButton
                  onClick={onOpenNav} // This will open the Nav drawer or redirect to login
                  size="small"
                  color="inherit"
                  sx={{ p: 0 }}
                >
                  <UserIcon width={26} height={26}/>
                </IconButton>

            </Badge>
          </Stack>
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
            paddingLeft: { lg: '50px' },
            paddingRight: { lg: '50px' },
          }}
        >
          {!emailVerified && isAuthenticated && (
            <Alert
              severity="warning"
              sx={{ position: "fixed", top: 0, width: "100%", zIndex: 2000 }}
              action={
                <Button
                component={RouterLink} href={paths.verification}
                color="primary" variant="contained"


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
  onOpenNav: PropTypes.func, // Add this prop type
  headerColor: PropTypes.oneOf(['white', 'black']), // Add new prop
  headerColorMobile: PropTypes.oneOf(['white', 'black']), // New prop type

};
