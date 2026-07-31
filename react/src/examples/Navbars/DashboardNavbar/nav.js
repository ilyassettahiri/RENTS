import { useContext, useCallback, memo } from 'react';
import { Link, useNavigate, useLocation } from "react-router-dom";
import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';

// @mui material components
import { 
  Box,
  Stack, 
  Drawer, 
  Divider, 
  ListItemText, 
  ListItemIcon, 
  ListItemButton, 
  IconButton,
  Avatar,
  useTheme
} from '@mui/material';
import { alpha } from '@mui/material/styles';

// Soft UI Dashboard PRO React components
import SoftTypography from "components/SoftTypography";
import { Iconify } from 'components/iconify';

// Internal global items
import { AuthContext } from 'context';
import AuthService from 'services/auth-service';

export const paths = {
  nav: {
    account: '/settings/account',
    listing: '/listing/all',
    security: '/settings/security',
  },
};

const navigations = [
  { title: 'Account', path: paths.nav.account, icon: 'carbon:user-avatar' },
  { title: 'Listings', path: paths.nav.listing, icon: 'carbon:list-boxes' },
  { title: 'Security', path: paths.nav.security, icon: 'carbon:security' },
];

export default function Nav({ open, onClose, userDetails = {} }) {
  const authContext = useContext(AuthContext);
  const navigate = useNavigate();
  const { t } = useTranslation();
  const theme = useTheme();

  // Optimize logout handler to prevent function recreation on drawer state changes
  const handleLogOut = useCallback(async () => {
    try {
      await AuthService.logout();
      authContext.logout();
      navigate(`/auth/login`);
    } catch (err) {
      console.error('Logout error:', err);
    }
  }, [authContext, navigate]);

  // Safe checks for user details variables
  const hasUser = userDetails && Object.keys(userDetails).length > 0;
  const userImageUrl = hasUser && userDetails.image 
    ? `${process.env.REACT_APP_IMAGE_BASE_URL}${userDetails.image}` 
    : '';

  const renderContent = (
    <Box
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        p: 2.5,
      }}
    >
      {/* Top Section: Header + Profile Card + Nav Items */}
      <Box>
        {/* Close Button Header */}
        <Box display="flex" justifyContent="flex-end" mb={1}>
          <IconButton 
            onClick={onClose}
            size="small"
            sx={{
              color: 'text.secondary',
              '&:hover': { bgcolor: alpha(theme.palette.dark.main, 0.06) },
            }}
          >
            <Iconify icon="carbon:close" width={22} />
          </IconButton>
        </Box>

        {/* Profile Card */}
        <Box
          sx={{
            p: 2,
            mb: 2.5,
            borderRadius: 3,
            bgcolor: alpha(theme.palette.info.main, 0.05),
            border: `1px solid ${alpha(theme.palette.info.main, 0.12)}`,
            display: 'flex',
            alignItems: 'center',
            gap: 2,
          }}
        >
          <Avatar
            src={userImageUrl}
            alt={userDetails?.name || 'User'}
            sx={{
              width: 52,
              height: 52,
              boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
              border: `2px solid ${theme.palette.white.main}`,
            }}
          />

          <Stack spacing={0.25} sx={{ minWidth: 0, flex: 1 }}>
            <SoftTypography
              variant="button"
              fontWeight="bold"
              color="dark"
              noWrap
              display="block"
            >
              {hasUser ? userDetails.name : t('Loading...')}
            </SoftTypography>
            <SoftTypography
              variant="caption"
              color="text"
              fontWeight="regular"
              noWrap
              display="block"
            >
              {hasUser ? userDetails.email : t('Loading...')}
            </SoftTypography>
          </Stack>
        </Box>

        {/* Navigation Section */}
        <Stack spacing={0.75}>
          <SoftTypography 
            variant="caption" 
            color="text" 
            fontWeight="bold" 
            sx={{ px: 1, mb: 0.5, textTransform: 'uppercase', letterSpacing: '0.5px', fontSize: '0.65rem' }}
          >
            {t('Menu')}
          </SoftTypography>

          {navigations.map((item) => (
            <NavItem key={item.title} item={item} onClose={onClose} />
          ))}
        </Stack>
      </Box>

      {/* Bottom Section: Logout Button */}
      <Box pt={2}>
        <Divider sx={{ my: 1.5, borderStyle: 'dashed' }} />
        <ListItemButton
          onClick={handleLogOut}
          sx={{
            px: 2,
            py: 1.25,
            borderRadius: 2.5,
            color: 'error.main',
            transition: 'all 0.2s ease-in-out',
            '&:hover': {
              bgcolor: alpha(theme.palette.error.main, 0.08),
              transform: 'translateX(4px)',
            },
          }}
        >
          <ListItemIcon sx={{ color: 'error.main', minWidth: 36 }}>
            <Iconify icon="carbon:logout" width={20} />
          </ListItemIcon>
          <SoftTypography variant="button" fontWeight="bold" color="error">
            {t('Logout')}
          </SoftTypography>
        </ListItemButton>
      </Box>
    </Box>
  );

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: {
          width: 310,
          borderRadius: '16px 0 0 16px',
          boxShadow: '-10px 0 30px rgba(0, 0, 0, 0.07)',
          borderLeft: `1px solid ${alpha(theme.palette.grey[300], 0.5)}`,
        },
      }}
    >
      {renderContent}
    </Drawer>
  );
}

Nav.propTypes = {
  onClose: PropTypes.func,
  open: PropTypes.bool,
  userDetails: PropTypes.shape({
    name: PropTypes.string,
    email: PropTypes.string,
    image: PropTypes.string,
  }),
};

// NavItem Component with Active State Styling
const NavItem = memo(function NavItem({ item, onClose }) {
  const { pathname } = useLocation();
  const { t } = useTranslation();
  const theme = useTheme();
  const active = pathname === item.path;

  return (
    <Link
      to={item.path}
      style={{ textDecoration: 'none', color: 'inherit' }}
      onClick={onClose}
    >
      <ListItemButton
        sx={{
          px: 2,
          py: 1.25,
          borderRadius: 2.5,
          transition: 'all 0.2s ease-in-out',
          ...(active ? {
            bgcolor: alpha(theme.palette.info.main, 0.12),
            color: 'info.main',
            '&:hover': {
              bgcolor: alpha(theme.palette.info.main, 0.18),
            },
          } : {
            color: 'text.secondary',
            '&:hover': {
              bgcolor: alpha(theme.palette.dark.main, 0.04),
              transform: 'translateX(4px)',
              color: 'dark.main',
            },
          }),
        }}
      >
        <ListItemIcon 
          sx={{ 
            minWidth: 36, 
            color: active ? 'info.main' : 'inherit',
          }}
        >
          <Iconify icon={item.icon} width={20} />
        </ListItemIcon>

        <ListItemText
          primary={t(item.title)}
          primaryTypographyProps={{
            variant: 'button',
            fontWeight: active ? 'bold' : 'medium',
            color: active ? 'info' : 'dark',
          }}
        />

        {active && (
          <Box
            sx={{
              width: 6,
              height: 6,
              borderRadius: '50%',
              bgcolor: 'info.main',
            }}
          />
        )}
      </ListItemButton>
    </Link>
  );
});

NavItem.propTypes = {
  item: PropTypes.shape({
    icon: PropTypes.string,
    path: PropTypes.string,
    title: PropTypes.string,
  }),
  onClose: PropTypes.func,
};