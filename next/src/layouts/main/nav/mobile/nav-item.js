"use client";



import PropTypes from 'prop-types';
import { forwardRef } from 'react';
import { useTranslation } from 'react-i18next';

import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import { alpha, styled } from '@mui/material/styles';
import ListItemButton from '@mui/material/ListItemButton';

import { RouterLink } from 'src/routes/components';

import Iconify from 'src/components/iconify';

// ----------------------------------------------------------------------

// Icon in front of each main menu link (phone menu)
const ICONS = {
  Scooters: 'solar:scooter-bold-duotone',
  Motorcycles: 'solar:scooter-bold-duotone',
  Cars: 'solar:wheel-bold-duotone',
  Surf: 'solar:swimming-bold-duotone',
  'Airport Taxis': 'solar:plain-bold-duotone',
  Activities: 'solar:compass-big-bold-duotone',
  Tours: 'solar:map-bold-duotone',
  Services: 'solar:box-bold-duotone',
  Stores: 'solar:shop-bold-duotone',
};

const NavItem = forwardRef(
  ({ title, path, open, active, hasChild, externalLink, ...other }, ref) => {

    const { t } = useTranslation();

    const renderContent = (
      <StyledNavItem ref={ref} active={active} {...other}>
        {ICONS[title] && (
          <Iconify icon={ICONS[title]} width={22} sx={{ mr: 1.75, flexShrink: 0, color: active ? 'primary.main' : 'text.secondary' }} />
        )}
        <Box component="span" sx={{ flexGrow: 1 }}>


          {t(title)}

        </Box>

        {hasChild && (
          <Iconify
            width={16}
            icon={open ? 'carbon:chevron-down' : 'carbon:chevron-right'}
            sx={{ ml: 0.75 }}
          />
        )}
      </StyledNavItem>
    );

    if (hasChild) {
      return renderContent;
    }

    if (externalLink) {
      return (
        <Link href={path} target="_blank" rel="noopener" underline="none">
          {renderContent}
        </Link>
      );
    }

    return (
      <Link component={RouterLink} href={path} underline="none">
        {renderContent}
      </Link>
    );
  }
);

NavItem.propTypes = {
  open: PropTypes.bool,
  active: PropTypes.bool,
  path: PropTypes.string,
  subItem: PropTypes.bool,
  title: PropTypes.string,
  hasChild: PropTypes.bool,
  externalLink: PropTypes.bool,
};

export default NavItem;

// ----------------------------------------------------------------------

const StyledNavItem = styled(ListItemButton, {
  shouldForwardProp: (prop) => prop !== 'active',
})(({ active, theme }) => ({
  ...theme.typography.body1,
  minHeight: 48,
  margin: theme.spacing(0, 1.5),
  borderRadius: theme.shape.borderRadius * 1.5,
  paddingLeft: theme.spacing(1.5),
  paddingRight: theme.spacing(1.5),
  color: theme.palette.text.primary,
  fontWeight: theme.typography.fontWeightMedium,
  fontFamily: theme.typography.fontSecondaryFamily,
  ...(active && {
    color: theme.palette.primary.main,
    fontWeight: theme.typography.fontWeightSemiBold,
    backgroundColor: alpha(theme.palette.primary.main, theme.palette.action.selectedOpacity),
  }),
}));
