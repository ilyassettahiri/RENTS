'use client';

import PropTypes from 'prop-types';
import { useContext, useState, useMemo, useEffect } from 'react';
import { useQuery, useQueryClient } from "@tanstack/react-query";

import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Drawer from '@mui/material/Drawer';
import Avatar from '@mui/material/Avatar';
import IconButton from '@mui/material/IconButton';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import ListItemText from '@mui/material/ListItemText';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemButton from '@mui/material/ListItemButton';
import LoadingButton from '@mui/lab/LoadingButton';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Switch from '@mui/material/Switch';
import { alpha } from '@mui/material/styles';

import { useTranslate } from 'src/locales/use-locales';
import { paths as getPaths } from 'src/routes/paths';
import { useRouter, useActiveLink } from 'src/routes/hooks';
import { RouterLink } from 'src/routes/components';
import { AuthContext } from 'src/context/AuthContextProvider';
import { useSettingsContext } from 'src/components/settings/context';

import Iconify from 'src/components/iconify';
import TextMaxLine from 'src/components/text-max-line';
import Verified from 'src/sections/components/listings/list/verified';
import CrudService from 'src/services/cruds-service';
import AuthService from 'src/services/auth-service';

import UserIcon from 'src/assets/icons/UserIcon';
import ChatIcon from 'src/assets/icons/ChatIcon';
import FavoriteIcon from 'src/assets/icons/FavoriteIcon';

export default function Nav({ open, onClose }) {
  const authContext = useContext(AuthContext);
  const router = useRouter();
  const queryClient = useQueryClient();
  const settings = useSettingsContext();

  const { t, currentLang } = useTranslate();
  const paths = getPaths(currentLang.value);

  const navigations = useMemo(
    () => [
      { title: 'PersonalInfo', path: paths.eCommerce.personal, icon: <UserIcon /> },
      { title: 'Wishlist', path: paths.eCommerce.wishlist, icon: <FavoriteIcon /> },
      { title: 'Messages', path: paths.eCommerce.chat, icon: <ChatIcon width="24" /> },
      { title: 'Reservations', path: paths.eCommerce.reservations, icon: <Iconify icon="carbon:document" width={24} /> },
      { title: 'Payment', path: paths.eCommerce.payment, icon: <Iconify icon="carbon:purchase" width={24} /> },
    ],
    [paths]
  );

  const [imageUrl, setImageUrl] = useState(null);
  const [fileState, setFileState] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  // Synchronized user data fetching via React Query
  const { data: userProfile } = useQuery({
    queryKey: ["userProfile"],
    queryFn: AuthService.getProfile,
  });

  const user = useMemo(() => {
    if (!userProfile?.data?.attributes) return null;
    const userData = userProfile.data.attributes;
    const firstName = userData.firstName || userData.first_name || '';
    const lastName = userData.lastName || userData.last_name || '';
    const fullName = userData.name || `${firstName} ${lastName}`.trim();
    return {
      name: fullName || 'User',
      emailAddress: userData.email || '',
    };
  }, [userProfile]);

  const defaultAvatar = `${process.env.NEXT_PUBLIC_STATIC_IMAGE_BASE_URL}/images/member.jpg`;

  const image = useMemo(() => {
    if (!userProfile?.data?.attributes) return defaultAvatar;
    const userData = userProfile.data.attributes;
    return userData.profile_image
      ? `${process.env.NEXT_PUBLIC_IMAGE_BASE_URL}${userData.profile_image}`
      : defaultAvatar;
  }, [userProfile, defaultAvatar]);

  const changeHandler = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("attachment", file);
    setFileState(formData);

    const localUrl = URL.createObjectURL(file);
    setImageUrl(localUrl);
  };

  // Revoke Object URLs to protect browser performance
  useEffect(() => () => {
    if (imageUrl && imageUrl.startsWith('blob:')) {
      URL.revokeObjectURL(imageUrl);
    }
  }, [imageUrl]);

  const submitHandler = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const { url } = await CrudService.imageUpload(fileState);
      const userData = {
        data: {
          type: "profile",
          attributes: { profile_image: url },
        },
      };
      await AuthService.updateProfile(JSON.stringify(userData));

      await queryClient.invalidateQueries({ queryKey: ["userProfile"] });

      setImageUrl(null);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogOut = async () => {
    try {
      await AuthService.logout();
      authContext.logout();
      router.push(paths.auth.login);
    } catch (err) {
      console.error(err);
    }
  };

  const renderContent = (
    <Stack sx={{ height: 1, py: 2.5, px: 2 }}>
      {/* Top Bar with Title & Close Action */}
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 2, px: 1 }}>
        <Typography variant="h6" sx={{ fontWeight: 700 }}>
          {t('Account')}
        </Typography>
        <IconButton onClick={onClose} size="small" sx={{ bgcolor: (theme) => alpha(theme.palette.grey[500], 0.08) }}>
          <Iconify icon="carbon:close" width={20} />
        </IconButton>
      </Stack>

      {/* Profile Header & Interactive Avatar */}
      <Stack spacing={1.5} alignItems="center" sx={{ textAlign: 'center', pb: 2, pt: 1 }}>
        <Box sx={{ position: 'relative' }}>
          <Avatar
            src={imageUrl || image}
            alt={user ? user.name : ''}
            sx={{
              width: 72,
              height: 72,
              boxShadow: (theme) => `0 4px 16px ${alpha(theme.palette.common.black, 0.08)}`,
              border: (theme) => `3px solid ${theme.palette.background.paper}`,
            }}
          />
          <Box
            component="label"
            htmlFor="mobile-profile-image-upload"
            sx={{
              position: 'absolute',
              bottom: 0,
              right: 0,
              width: 26,
              height: 26,
              borderRadius: '50%',
              bgcolor: 'primary.main',
              color: 'primary.contrastText',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              boxShadow: (theme) => `0 2px 8px ${alpha(theme.palette.primary.main, 0.4)}`,
              transition: 'all 0.2s ease-in-out',
              '&:hover': {
                transform: 'scale(1.1)',
                bgcolor: 'primary.dark',
              },
            }}
          >
            <Iconify icon="carbon:camera" width={15} />
          </Box>
          <input
            type="file"
            accept="image/*"
            onChange={changeHandler}
            style={{ display: 'none' }}
            id="mobile-profile-image-upload"
          />
        </Box>

        {imageUrl && (
          <LoadingButton
            size="small"
            variant="contained"
            color="primary"
            loading={isSaving}
            onClick={submitHandler}
            sx={{ borderRadius: 2, px: 2, textTransform: 'none' }}
          >
            {t('Save Photo')}
          </LoadingButton>
        )}

        <Stack spacing={0.5} alignItems="center" sx={{ width: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <TextMaxLine variant="subtitle1" line={1} sx={{ fontWeight: 700 }}>
              {user ? user.name : '...'}
            </TextMaxLine>
            <Verified />
          </Box>
          <TextMaxLine variant="body2" line={1} sx={{ color: 'text.secondary', fontSize: '0.825rem' }}>
            {user ? user.emailAddress : '...'}
          </TextMaxLine>
        </Stack>
      </Stack>

      <Divider sx={{ borderStyle: 'dashed', my: 1 }} />

      {/* Navigation Links */}
      <Stack spacing={0.5} sx={{ my: 1, flexGrow: 1 }}>
        {navigations.map((item) => (
          <NavItem key={item.title} item={item} onClose={onClose} />
        ))}
      </Stack>

      <Divider sx={{ borderStyle: 'dashed', my: 1 }} />

      {/* Dark/Light Theme Toggle */}
      <Paper
        elevation={0}
        onClick={() => settings.onUpdate('themeMode', settings.themeMode === 'dark' ? 'light' : 'dark')}
        sx={{
          p: 1.5,
          my: 1,
          borderRadius: 2,
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          bgcolor: (theme) => alpha(theme.palette.grey[500], 0.08),
          transition: 'all 0.2s ease-in-out',
          '&:hover': {
            bgcolor: (theme) => alpha(theme.palette.grey[500], 0.14),
          },
        }}
      >
        <Stack direction="row" alignItems="center" spacing={1.5}>
          <Iconify
            icon={settings.themeMode === 'dark' ? 'carbon:moon' : 'carbon:sun'}
            width={20}
            sx={{ color: settings.themeMode === 'dark' ? 'warning.main' : 'primary.main' }}
          />
          <Typography variant="body2" sx={{ fontWeight: 600 }}>
            {settings.themeMode === 'dark' ? t('DarkMode') : t('LightMode')}
          </Typography>
        </Stack>
        <Switch
          size="small"
          checked={settings.themeMode === 'dark'}
          onChange={() => settings.onUpdate('themeMode', settings.themeMode === 'dark' ? 'light' : 'dark')}
        />
      </Paper>

      {/* Logout */}
      <ListItemButton
        onClick={handleLogOut}
        sx={{
          px: 1.5,
          height: 44,
          borderRadius: 1.5,
          color: 'error.main',
          transition: 'all 0.2s ease-in-out',
          '&:hover': {
            bgcolor: (theme) => alpha(theme.palette.error.main, 0.08),
          },
        }}
      >
        <ListItemIcon sx={{ color: 'inherit', minWidth: 36 }}>
          <Iconify icon="carbon:logout" width={22} />
        </ListItemIcon>
        <ListItemText
          primary={t('Logout')}
          primaryTypographyProps={{ typography: 'body2', fontWeight: 600 }}
        />
      </ListItemButton>
    </Stack>
  );

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: {
          width: 300,
          borderRadius: '16px 0 0 16px',
          boxShadow: (theme) => `-8px 0 32px ${alpha(theme.palette.common.black, 0.12)}`,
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
};

/* ---------------------------------------------------------------------- */

function NavItem({ item, onClose }) {
  const active = useActiveLink(item.path);
  const { t } = useTranslate();

  return (
    <Link
      component={RouterLink}
      href={item.path}
      underline="none"
      onClick={onClose}
      sx={{ color: 'inherit' }}
    >
      <ListItemButton
        sx={{
          px: 1.5,
          height: 46,
          borderRadius: 1.5,
          color: active ? 'primary.main' : 'text.secondary',
          bgcolor: active ? (theme) => alpha(theme.palette.primary.main, 0.08) : 'transparent',
          fontWeight: active ? 'bold' : 'normal',
          transition: (theme) =>
            theme.transitions.create(['background-color', 'color', 'padding-left'], {
              duration: 150,
            }),
          '&:hover': {
            bgcolor: active
              ? (theme) => alpha(theme.palette.primary.main, 0.12)
              : (theme) => alpha(theme.palette.action.hover, 0.06),
            color: active ? 'primary.main' : 'text.primary',
            pl: 2,
          },
        }}
      >
        <ListItemIcon
          sx={{
            color: active ? 'primary.main' : 'text.secondary',
            minWidth: 36,
          }}
        >
          {item.icon}
        </ListItemIcon>
        <ListItemText
          primary={t(item.title)}
          primaryTypographyProps={{
            typography: 'body2',
            fontWeight: active ? 700 : 500,
          }}
        />
        {active && (
          <Box
            sx={{
              width: 4,
              height: 18,
              borderRadius: 1,
              bgcolor: 'primary.main',
            }}
          />
        )}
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
