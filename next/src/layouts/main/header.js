'use client';

import PropTypes from 'prop-types';
import dynamic from 'next/dynamic';
import { useQueryClient } from '@tanstack/react-query';
import { useState, useEffect, useContext } from 'react';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Badge from '@mui/material/Badge';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Collapse from '@mui/material/Collapse';
import Snackbar from '@mui/material/Snackbar';
import Container from '@mui/material/Container';
import IconButton from '@mui/material/IconButton';
import { alpha, useTheme } from '@mui/material/styles';

import { usePathname } from 'src/routes/hooks';
import { RouterLink } from 'src/routes/components';
import { paths as getPaths } from 'src/routes/paths';

import useAuthDialog from 'src/hooks/use-authdialog';
import { useOffSetTop } from 'src/hooks/use-off-set-top';

import { bgBlur } from 'src/theme/css';
import UserIcon from 'src/assets/icons/UserIcon';
import MenuIcon from 'src/assets/icons/MenuIcon';
import { useTranslate } from 'src/locales/use-locales';
import { AuthContext } from 'src/context/AuthContextProvider';
import { useListedCategories } from 'src/context/listed-categories';

import Logo from 'src/components/logo/logo';

import { HEADER } from '../config-layout';
import HeaderShadow from './header-shadow';
import { navConfig } from './config-navigation';
import navStyles from './header-nav.module.css';

// The login form (yup + react-hook-form) is downloaded only when someone opens the dialog.
// A normal import put it in the JavaScript of every page, once in the header and once per card.
const LoginDialog = dynamic(() => import('src/sections/auth/login-dialog'), { ssr: false });

// Dynamic imports with sleek skeletons
// Phone menu drawer: downloaded the first time someone taps the menu button.
const NavMobile = dynamic(() => import('./nav/mobile'), { ssr: false });


const CurrencyPopover = dynamic(() => import('./currency-popover'), { ssr: false });
const LanguagePopover = dynamic(
  () => import('src/layouts/main/language-popover'),
  { ssr: false, loading: () => <Box sx={{ width: 36, height: 36 }} /> }
);

// ----------------------------------------------------------------------

export default function Header({
  headerOnDark,
  onOpenNav,
  headerColor = 'white',
  headerColorMobile = 'white',
}) {
  const theme = useTheme();
  const offset = useOffSetTop();
  const { t, currentLang } = useTranslate();
  const paths = getPaths(currentLang.value);
  const listedCategories = useListedCategories();
  const navigationData = navConfig(currentLang.value, listedCategories);

  const { requireAuth, loginDialogOpen, handleLoginDialogClose } = useAuthDialog();
  const { emailVerified, userId, isAuthenticated, isLoading } = useContext(AuthContext);
  const [unreadCount, setUnreadCount] = useState(0);
  const pathname = usePathname();
  const [mobileMenu, setMobileMenu] = useState({ loaded: false, open: false });

  // Laravel Echo real-time listener
  useEffect(() => {
    if (!isAuthenticated || !userId) {
      return undefined;
    }

    // Pusher + Echo (~90 KB) are downloaded only here, for logged-in users. A normal import
    // put them in the JavaScript of every page for every visitor.
    let cancelled = false;
    let cleanup = () => {};

    import('src/utils/echo').then(({ initializeEcho }) => {
      if (cancelled) return;

      const echo = initializeEcho();
      if (!echo) return;

      const channelName = `notifications.${userId}`;
      const channel = echo.private(channelName);

      channel.listen('.notification.sent', () => {
        setUnreadCount((prev) => prev + 1);
      });

      channel.error((err) => {
        console.error('Pusher Channel Error:', err);
      });

      cleanup = () => {
        channel.stopListening('.notification.sent');
        echo.leaveChannel(channelName);
      };
    });

    return () => {
      cancelled = true;
      cleanup();
    };
  }, [userId, isAuthenticated]);

  // Arriving from the confirmation email (?verified=true|already): nothing was shown, and the
  // cached profile kept the "email not verified" banner for up to 30 minutes.
  const queryClient = useQueryClient();
  const [justVerified, setJustVerified] = useState(false);
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const verified = params.get('verified');
    if (verified !== 'true' && verified !== 'already') return undefined;

    setJustVerified(true);
    queryClient.invalidateQueries({ queryKey: ['user-profile'] });
    params.delete('verified');
    const query = params.toString();
    window.history.replaceState(null, '', `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash}`);
    const timer = setTimeout(() => setJustVerified(false), 8000);
    return () => clearTimeout(timer);
  }, [queryClient]);

  // Not on the verification page itself: its "Verify now" button pointed to the page already open.
  const showVerificationAlert =
    !isLoading && !emailVerified && isAuthenticated && !justVerified && pathname !== paths.verification;

  const renderContent = (
    <Stack
      direction="row"
      alignItems="center"
      justifyContent="space-between"
      sx={{
        width: 1,
        height: 1,

      }}
    >
      {/* Phone menu: plain button; the drawer is downloaded on the first tap */}
      <button
        type="button"
        className={navStyles.menuButton}
        aria-label={t('Open menu') || 'Open menu'}
        onClick={() => setMobileMenu({ loaded: true, open: true })}
      >
        <MenuIcon width={24} height={24} />
      </button>
      {mobileMenu.loaded && (
        <NavMobile
          data={navigationData}
          open={mobileMenu.open}
          onClose={() => setMobileMenu({ loaded: true, open: false })}
        />
      )}

      {/* Brand Logo */}
      <Box sx={{ lineHeight: 0, position: 'relative' }}>
        <Logo />
      </Box>

      {/* Desktop menu: plain links rendered on the server (they were browser-only, so the
          header links to Activités, Visites, Services and Boutiques were not in the HTML). */}
      <Stack flexGrow={1} alignItems="center" justifyContent="center" sx={{ height: 1 }}>
        <nav className={navStyles.nav}>
          {navigationData.filter((item) => !item.mobileOnly).map((item) => {
            const active = pathname === item.path || pathname?.startsWith(`${item.path}/`);
            return (
              <RouterLink
                key={item.title}
                href={item.path}
                className={`${navStyles.item} ${active ? navStyles.active : ''}`}
                aria-current={active ? 'page' : undefined}
              >
                {t(item.title)}
              </RouterLink>
            );
          })}
        </nav>
      </Stack>

      {/* Action Toolbar */}
      <Stack direction="row" alignItems="center" spacing={{ xs: 1, sm: 1.5 }}>
        {/* Wide screens: a way in for rental companies (the partner page was only in the footer) */}
        <Button
          component={RouterLink}
          href={currentLang.value === 'fr' ? '/fr/partners' : '/partners'}
          color="inherit"
          size="small"
          sx={{ display: { xs: 'none', lg: 'inline-flex' }, textTransform: 'none', fontWeight: 600, whiteSpace: 'nowrap' }}
        >
          {t('headerForCompanies')}
        </Button>

        <CurrencyPopover />
        <LanguagePopover data-slot="localization" />

        {/* Visitors: a visible "Sign in" next to the account icon (wide screens; tight below 1200px) */}
        {!isLoading && !isAuthenticated && (
          <Button
            component={RouterLink}
            href={`/${currentLang.value === 'fr' ? 'fr' : 'en'}/auth/login`}
            variant="outlined"
            color="inherit"
            size="small"
            sx={{
              display: { xs: 'none', lg: 'inline-flex' },
              textTransform: 'none',
              fontWeight: 700,
              whiteSpace: 'nowrap',
              borderRadius: 5,
              px: 2,
              borderColor: alpha(theme.palette.grey[500], 0.32),
            }}
          >
            {t('Sign in')}
          </Button>
        )}

        <IconButton
          onClick={onOpenNav}
          aria-label={t('Account')}
          sx={{
            p: 0.75,
            // 44px tap area on phones without changing the look (the button is 34px)
            '&::after': { content: '""', position: 'absolute', inset: -5 },
            borderRadius: '50%',
            color: 'inherit',
            transition: theme.transitions.create(['background-color', 'transform'], {
              duration: theme.transitions.duration.shortest,
            }),
            bgcolor: alpha(theme.palette.grey[500], 0.08),
            '&:hover': {
              bgcolor: alpha(theme.palette.primary.main, 0.12),
              transform: 'scale(1.05)',
            },
          }}
        >
          <Badge
            badgeContent={unreadCount}
            color="error"
            max={99}
            sx={{
              '& .MuiBadge-badge': {
                fontWeight: 700,
                fontSize: '0.65rem',
                height: 18,
                minWidth: 18,
                px: 0.5,
              },
            }}
          >
            <UserIcon width={22} height={22} />
          </Badge>
        </IconButton>
      </Stack>
    </Stack>
  );

  // The header is fixed, so a bar placed above it was hidden under it (on phones its text ran
  // through the logo). The bar is shown inside the header, under the logo row, and an invisible
  // copy at the top of the page moves the page down by exactly its height.
  const verificationAlert = (
    <Alert
      severity="warning"
      variant="filled"
      sx={{
        borderRadius: 0,
        alignItems: 'center',
        py: 0.5,
        px: 2,
        typography: 'caption',
        fontWeight: 600,
        bgcolor: 'warning.main',
        color: 'warning.contrastText',
        '& .MuiAlert-message': { py: 0.5, flexGrow: 1 },
      }}
      action={
        <Button
          component={RouterLink}
          href={paths.verification}
          size="small"
          color="inherit"
          variant="outlined"
          sx={{
            borderRadius: '8px',
            borderColor: alpha(theme.palette.common.white, 0.4),
            typography: 'caption',
            fontWeight: 700,
            py: 0.25,
            px: 1.5,
            '&:hover': {
              bgcolor: alpha(theme.palette.common.white, 0.15),
              borderColor: 'common.white',
            },
          }}
        >
          {t('Verify Now') || 'Verify Now'}
        </Button>
      }
    >
      {t('Your email is not verified. Please check your inbox.') ||
        'Your email is not verified. Please check your inbox.'}
    </Alert>
  );

  return (
    <>
      {/* Floating Verification Banner. unmountOnExit: when hidden it is not in the HTML at all
          (before, "Your email is not verified" was in every page's HTML for guests and Google). */}
      {/* Floating (the fixed header covered a bar placed above it) */}
      <Snackbar
        open={justVerified}
        onClose={() => setJustVerified(false)}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        sx={{ top: { xs: 72, md: 88 } }}
      >
        <Alert severity="success" variant="filled" onClose={() => setJustVerified(false)} sx={{ fontWeight: 600 }}>
          {t('Your email address is confirmed. Thank you!')}
        </Alert>
      </Snackbar>

      {/* Not on pages whose photo runs under the header: it left a white strip there. */}
      <Collapse in={showVerificationAlert && !headerOnDark} unmountOnExit>
        <Box aria-hidden sx={{ visibility: 'hidden' }}>
          {verificationAlert}
        </Box>
      </Collapse>

      {/* Main Glassmorphic Header */}
      <AppBar
        sx={{
          bgcolor: 'transparent',
          boxShadow: 'none',
          color: headerOnDark
            ? {
                xs: headerColorMobile === 'white' ? 'common.white' : 'text.primary',
                md: headerColor === 'white' ? 'common.white' : 'text.primary',
              }
            : 'text.primary',
        }}
      >
        <Toolbar
          disableGutters
          sx={{
            height: {
              xs: HEADER.H_MOBILE,
              md: HEADER.H_DESKTOP,
            },
            transition: theme.transitions.create(
              ['height', 'background-color', 'box-shadow', 'padding'],
              {
                easing: theme.transitions.easing.easeInOut,
                duration: theme.transitions.duration.shorter,
              }
            ),
            ...(offset && {
              ...bgBlur({
                color: theme.palette.background.default,
                opacity: 0.82,
              }),
              height: {
                xs: HEADER.H_MOBILE - 8,
                md: HEADER.H_DESKTOP - 16,
              },
              color: 'text.primary',
              borderBottom: '1px solid',
              borderColor: alpha(theme.palette.divider, 0.08),
              boxShadow: `0 12px 32px -4px ${alpha(theme.palette.common.black, 0.08)}`,
            }),
          }}
        >
          <Container
            maxWidth="xl"
            sx={{
              height: 1,
              display: 'flex',
              alignItems: 'center',
              px: { xs: 1, lg: 4 },
            }}
          >
            {renderContent}
          </Container>
        </Toolbar>

        {showVerificationAlert && verificationAlert}

        {offset && <HeaderShadow />}
      </AppBar>

      {loginDialogOpen && <LoginDialog open onClose={handleLoginDialogClose} />}
    </>
  );
}

Header.propTypes = {
  headerOnDark: PropTypes.bool,
  onOpenNav: PropTypes.func,
  headerColor: PropTypes.oneOf(['white', 'black']),
  headerColorMobile: PropTypes.oneOf(['white', 'black']),
};
