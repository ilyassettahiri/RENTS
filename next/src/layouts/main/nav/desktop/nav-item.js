"use client";


import PropTypes from 'prop-types';
import { forwardRef } from 'react';
import { useTranslation } from 'react-i18next';
import IconButton from '@mui/material/IconButton';

import Link from '@mui/material/Link';
import { styled } from '@mui/material/styles';
import ListItemButton from '@mui/material/ListItemButton';

import { RouterLink } from 'src/routes/components';

import ChevronDownIcon from 'src/assets/icons/ChevronDownIcon';

// ----------------------------------------------------------------------

const NavItem = forwardRef(

  ({ title, path, open, active, subItem, hasChild, externalLink, disableLink, onClick, ...other }, ref) => {

    const { t } = useTranslation();


    const renderContent = (
      <StyledNavItem
        disableRipple
        disableTouchRipple
        ref={ref}
        open={open}
        active={active}
        subItem={subItem}
        onClick={onClick}

        {...other}
      >
        {t(title)}

        {hasChild && <IconButton
                  aria-label="Open menu"
                  size="small"
                  color="inherit"
                  sx={{ml: 0.5 }}
                >
                  <ChevronDownIcon width={15} height={15}/>
                </IconButton>}
      </StyledNavItem>
    );

    if (hasChild) {
      return renderContent;
    }

    if (disableLink) {
      return renderContent;
    }

    if (externalLink) {
      return (
        <Link href={path} target="_blank" rel="noopener" color="inherit" underline="none">
          {renderContent}
        </Link>
      );
    }

    return (
      <Link component={RouterLink} href={path} color="inherit" underline="none">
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
  disableLink: PropTypes.bool, // New prop
  onClick: PropTypes.func, // New prop


};

export default NavItem;

// ----------------------------------------------------------------------

const StyledNavItem = styled(ListItemButton, {
  shouldForwardProp: (prop) => prop !== 'active' && prop !== 'subItem',
})(({ active, open, subItem, theme }) => {
  const opened = open && !active;

  const dotStyles = {
    content: '""',
    borderRadius: '50%',
    position: 'absolute',
    width: 6,
    height: 6,
    left: -12,
    opacity: 1,
    backgroundColor: theme.palette.primary.main,
    transition: theme.transitions.create(['opacity'], {
      duration: theme.transitions.duration.shortest,
    }),
  };

  return {
    // Root item
    ...(!subItem && {
      ...theme.typography.body1,
      padding: 0,
      fontSize: 16,
      minHeight: '100%',
      fontWeight: theme.typography.fontWeightMedium,
      fontFamily: theme.typography.fontSecondaryFamily,
      '&:hover': {
        backgroundColor: 'transparent',
        '&:before': {
          ...dotStyles,
          opacity: 0.64,
        },
      },
      ...(active && {
        fontWeight: theme.typography.fontWeightSemiBold,
        '&:before': dotStyles,
      }),
    }),

    // Sub item
    ...(subItem && {
      ...theme.typography.body2,
      padding: 0,
      fontSize: 13,
      color: theme.palette.text.secondary,
      '&:hover': {
        backgroundColor: 'transparent',
        color: theme.palette.text.primary,
      },
      ...(active && {
        color: theme.palette.text.primary,
        fontWeight: theme.typography.fontWeightSemiBold,
        '&:before': dotStyles,
      }),
    }),

    // Open
    ...(opened && {
      '&:before': {
        ...dotStyles,
        opacity: 0.64,
      },
    }),
  };
});
