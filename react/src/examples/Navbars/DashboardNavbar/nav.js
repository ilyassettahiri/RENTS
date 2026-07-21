import { useContext, useCallback, memo } from 'react';
import { Link, useNavigate, useLocation } from "react-router-dom";
import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';

// @mui material components
import { 
  Stack, 
  Drawer, 
  Divider, 
  ListItemText, 
  ListItemIcon, 
  ListItemButton, 
  useMediaQuery 
} from '@mui/material';
import { alpha } from '@mui/material/styles';

// Soft UI Dashboard PRO React components
import Image from 'components/image';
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
  { title: 'Account', path: paths.nav.account, icon: <Iconify icon="carbon:user" /> },
  { title: 'Listings', path: paths.nav.listing, icon: <Iconify icon="carbon:favorite" /> },
  { title: 'Security', path: paths.nav.security, icon: <Iconify icon="carbon:chat" /> },
];

export default function Nav({ open, onClose, userDetails = {} }) {
  const authContext = useContext(AuthContext);
  const navigate = useNavigate();
  const { t } = useTranslation();
  const mdUp = useMediaQuery((theme) => theme.breakpoints.up('md'));

  // Optimize logout handler to prevent function recreation on drawer state changes
  const handleLogOut = useCallback(async () => {
    try {
      await AuthService.logout();
      authContext.logout();
      navigate(`/auth/login`);
    } catch (err) {
      console.error(err);
    }
  }, [authContext, navigate]);

  // Safe checks for user details variables to prevent layout/crashing issues during API delays
  const hasUser = userDetails && Object.keys(userDetails).length > 0;
  const userImageUrl = hasUser && userDetails.image 
    ? `${process.env.REACT_APP_IMAGE_BASE_URL}${userDetails.image}` 
    : '';

  const renderContent = (
    <Stack
      sx={{
        flexShrink: 0,
        borderRadius: 2,
        width: 1,
        ...(mdUp && {
          width: 280,
          border: (theme) => `solid 1px ${alpha(theme.palette.grey[500], 0.24)}`,
        }),
      }}
    >
      <Stack spacing={2} sx={{ p: 3, pb: 2 }} alignItems="center">
        <Stack spacing={2} direction="row" alignItems="center">
          {userImageUrl && (
            <Image
              src={userImageUrl}
              ratio="1/1"
              sx={{ width: 64, height: 64, borderRadius: '50px' }}
            />
          )}
        </Stack>

        <Stack spacing={0.5} alignItems="center">
          <SoftTypography variant="h5" color="dark" fontWeight="regular">
            {hasUser ? userDetails.name : t('Loading...')}
          </SoftTypography>
          <SoftTypography variant="caption" color="secondary" fontWeight="regular">
            {hasUser ? userDetails.email : t('Loading...')}
          </SoftTypography>
        </Stack>
      </Stack>

      <Divider sx={{ borderStyle: 'dashed' }} />

      <Stack sx={{ my: 1, px: 2 }}>
        {navigations.map((item) => (
          <NavItem key={item.title} item={item} onClose={onClose} />
        ))}
      </Stack>

      <Divider sx={{ borderStyle: 'dashed' }} />

      <Stack sx={{ my: 1, px: 2 }}>
        <ListItemButton
          sx={{ px: 1, height: 44, borderRadius: 1 }}
          onClick={handleLogOut}
        >
          <ListItemIcon>
            <Iconify icon="carbon:logout" />
          </ListItemIcon>
          <SoftTypography variant="body2" color="dark" fontWeight="regular" sx={{ width: '100%' }}>
            <ListItemText
              primary={t('Logout')}
              primaryTypographyProps={{ typography: 'body2' }}
            />
          </SoftTypography>
        </ListItemButton>
      </Stack>
    </Stack>
  );

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      PaperProps={{ sx: { width: 280 } }}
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

// React.memo stops items from re-rendering when the wrapper component state shifts
const NavItem = memo(function NavItem({ item, onClose }) {
  const { pathname } = useLocation();
  const { t } = useTranslation();
  const active = pathname === item.path;

  return (
    <Link
      to={item.path}
      style={{ textDecoration: 'none', color: 'inherit' }}
      onClick={onClose}
    >
      <ListItemButton sx={{ px: 1, height: 44, borderRadius: 1 }}>
        <ListItemIcon>{item.icon}</ListItemIcon>
        <SoftTypography variant="body2" color="dark" fontWeight="regular" sx={{ width: '100%' }}>
          <ListItemText
            primary={t(item.title)}
            primaryTypographyProps={{
              typography: 'body2',
              ...(active && { typography: 'subtitle2', fontWeight: 'bold' }),
            }}
          />
        </SoftTypography>
      </ListItemButton>
    </Link>
  );
});

NavItem.propTypes = {
  item: PropTypes.shape({
    icon: PropTypes.oneOfType([PropTypes.string, PropTypes.element]),
    path: PropTypes.string,
    title: PropTypes.string,
  }),
  onClose: PropTypes.func,
};