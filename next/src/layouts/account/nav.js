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
import { alpha } from '@mui/material/styles';
import { Box } from '@mui/system';

import { useTranslate } from 'src/locales/use-locales';
import { useResponsive } from 'src/hooks/use-responsive';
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
  const mdUp = useResponsive('up', 'md');
  const settings = useSettingsContext();

  const { t, currentLang } = useTranslate();
  const paths = getPaths(currentLang.value);

  const navigations = [
    { title: 'PersonalInfo', path: paths.eCommerce.personal, icon: <UserIcon /> },
    { title: 'Wishlist', path: paths.eCommerce.wishlist, icon: <FavoriteIcon /> },
    { title: 'Messages', path: paths.eCommerce.chat, icon: <ChatIcon width="24"/> },
    { title: 'Reservations', path: paths.eCommerce.orders, icon: <Iconify icon="carbon:document" width={25}/> },
    { title: 'Payment', path: paths.eCommerce.payment, icon: <Iconify icon="carbon:purchase" width={25}/> },
  ];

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
    return {
      name: userData.name || userData.firstName || '',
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

  // Revoke Object URLs to protect performance
  useEffect(() => {
    return () => {
      if (imageUrl && imageUrl.startsWith('blob:')) {
        URL.revokeObjectURL(imageUrl);
      }
    };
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

      // Instantly sync layout sidebar and drawer!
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
      router.push(`/`);
      if (onClose) onClose();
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
          <Avatar src={imageUrl || image} sx={{ width: 64, height: 64 }} />
          <Stack
            direction="column"
            spacing={1}
            alignItems="flex-start"
            sx={{ typography: 'caption' }}
          >
            <input
              type="file"
              accept="image/*"
              onChange={changeHandler}
              style={{ display: 'none' }}
              id="mobile-profile-image-upload"
            />
            <Stack
              direction="row"
              alignItems="center"
              onClick={() => document.getElementById('mobile-profile-image-upload').click()}
              sx={{ cursor: 'pointer', '&:hover': { opacity: 0.72 } }}
            >
              <Iconify icon="carbon:edit" sx={{ mr: 0.5 }} />
              {t('Edit')}
            </Stack>

            {imageUrl && (
              <LoadingButton
                size="small"
                variant="contained"
                loading={isSaving}
                onClick={submitHandler}
              >
                {t('Save')}
              </LoadingButton>
            )}
          </Stack>
        </Stack>

        <Stack spacing={0.5} alignItems="center">
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <TextMaxLine variant="subtitle1" line={1}>
              {user ? `${user.name}` : '...'}
            </TextMaxLine>
            <Verified />
          </Box>
          <TextMaxLine variant="body2" line={1} sx={{ color: 'text.secondary' }}>
            {user ? user.emailAddress : '...'}
          </TextMaxLine>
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
        <ListItemButton sx={{ px: 1, height: 44, borderRadius: 1 }} onClick={handleLogOut}>
          <ListItemIcon>
            <Iconify icon="carbon:logout" />
          </ListItemIcon>
          <ListItemText
            primary={t('Logout')}
            primaryTypographyProps={{ typography: 'body2' }}
          />
        </ListItemButton>
      </Stack>
    </Stack>
  );

  const renderMode = (
    <Stack sx={{ my: 1, px: 2 }}>
      <ListItemButton
        sx={{
          px: 2,
          py: 1.5,
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
        onClick={() =>
          settings.onUpdate('themeMode', settings.themeMode === 'dark' ? 'light' : 'dark')
        }
      >
        <Typography variant="subtitle2">
          {settings.themeMode === 'dark' ? t('LightMode') : t('DarkMode')}
        </Typography>
        <IconButton aria-label="theme dark mode">
          <Iconify icon={settings.themeMode === 'dark' ? 'carbon:asleep-filled' : 'carbon:asleep'} />
        </IconButton>
      </ListItemButton>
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
      <Divider sx={{ my: 1 }} />
      {renderMode}
    </Drawer>
  );
}

Nav.propTypes = {
  onClose: PropTypes.func,
  open: PropTypes.bool,
};

function NavItem({ item, onClose }) {
  const active = useActiveLink(item.path);
  const { t } = useTranslate();

  return (
    <Link
      component={RouterLink}
      href={item.path}
      color={active ? 'primary' : 'inherit'}
      underline="none"
      onClick={onClose}
    >
      <ListItemButton sx={{ px: 1, height: 44, borderRadius: 1 }}>
        <ListItemIcon sx={{ color: active ? 'primary.main' : 'inherit' }}>
          {item.icon}
        </ListItemIcon>
        <ListItemText
          primary={t(item.title)}
          primaryTypographyProps={{
            typography: 'body2',
            ...(active && { typography: 'subtitle2' }),
          }}
        />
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
