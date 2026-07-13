import { useContext } from 'react';
import { Link, useNavigate, useLocation } from "react-router-dom";
import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';

// @mui material components
import Stack from '@mui/material/Stack';
import Drawer from '@mui/material/Drawer';
import Divider from '@mui/material/Divider';
import ListItemText from '@mui/material/ListItemText';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemButton from '@mui/material/ListItemButton';
import useMediaQuery from '@mui/material/useMediaQuery';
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

export default function Nav({ open, onClose, userDetails }) {
  const authContext = useContext(AuthContext);
  const navigate = useNavigate();
  const { t } = useTranslation();
  const mdUp = useMediaQuery((theme) => theme.breakpoints.up('md'));

  const handleLogOut = async () => {
    try {
      await AuthService.logout();
      authContext.logout();
      navigate(`/`);
    } catch (err) {
      console.error(err);
    }
  };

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
          <Image
            src={`${process.env.REACT_APP_IMAGE_BASE_URL}${userDetails.image}`}
            ratio="1/1"
            sx={{ width: 64, height: 64, borderRadius: '50px' }}
          />
        </Stack>

        <Stack spacing={0.5} alignItems="center">
          <SoftTypography variant="h5" color="dark" fontWeight="regular">
            {userDetails ? `${userDetails.name}` : t('Loading...')}
          </SoftTypography>
          <SoftTypography variant="caption" color="secondary" fontWeight="regular">
            {userDetails ? userDetails.email : t('Loading...')}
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
  }).isRequired,
};

function NavItem({ item, onClose }) {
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
}

NavItem.propTypes = {
  item: PropTypes.shape({
    icon: PropTypes.oneOfType([PropTypes.string, PropTypes.element]),
    path: PropTypes.string,
    title: PropTypes.string,
  }),
  onClose: PropTypes.func,
};