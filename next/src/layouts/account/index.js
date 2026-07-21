'use client';

import PropTypes from 'prop-types';
import { useContext, useState, useMemo, useEffect } from 'react';
import { useQuery, useQueryClient } from "@tanstack/react-query";

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Container from '@mui/material/Container';
import Divider from '@mui/material/Divider';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import ListItemIcon from '@mui/material/ListItemIcon';
import Avatar from '@mui/material/Avatar';
import Skeleton from '@mui/material/Skeleton';
import Link from '@mui/material/Link';
import LoadingButton from '@mui/lab/LoadingButton';
import { alpha } from '@mui/material/styles';

import { useTranslate } from 'src/locales/use-locales';
import { useBoolean } from 'src/hooks/use-boolean';
import { useResponsive } from 'src/hooks/use-responsive';
import Iconify from 'src/components/iconify';
import TextMaxLine from 'src/components/text-max-line';
import AuthService from 'src/services/auth-service';
import CrudService from 'src/services/cruds-service';
import { paths as getPaths } from 'src/routes/paths';
import { useRouter, useActiveLink } from 'src/routes/hooks';
import { RouterLink } from 'src/routes/components';
import { AuthContext, AuthContextProvider } from 'src/context/AuthContextProvider';

import ChatIcon from 'src/assets/icons/ChatIcon';
import FavoriteIcon from 'src/assets/icons/FavoriteIcon';
import UserIcon from 'src/assets/icons/UserIcon';

export default function AccountLayout({ children }) {
  const mdUp = useResponsive('up', 'md');
  const authContext = useContext(AuthContext);
  const router = useRouter();
  const queryClient = useQueryClient();

  const { t, currentLang } = useTranslate();
  const paths = getPaths(currentLang.value);

  const [imageUrl, setImageUrl] = useState(null);
  const [fileState, setFileState] = useState(null);
  const [isImageSelected, setIsImageSelected] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const navigations = [
    { title: 'PersonalInfo', path: paths.eCommerce.personal, icon: <UserIcon /> },
    { title: 'Wishlist', path: paths.eCommerce.wishlist, icon: <FavoriteIcon /> },
    { title: 'Messages', path: paths.eCommerce.chat, icon: <ChatIcon width="24"/> },
    { title: 'Reservations', path: paths.eCommerce.reservations, icon: <Iconify icon="carbon:document" width={25}/> },
    { title: 'Payment', path: paths.eCommerce.payment, icon: <Iconify icon="carbon:purchase" width={25}/> },
  ];

  // Fetch User Profile with React Query
  const { data: userProfile, isLoading: isProfileLoading } = useQuery({
    queryKey: ["userProfile"],
    queryFn: AuthService.getProfile,
  });

  const user = useMemo(() => {
    if (!userProfile?.data?.attributes) return null;
    const userData = userProfile.data.attributes;
    return {
      firstName: userData.firstName || "",
      lastName: userData.lastName || "",
      emailAddress: userData.email || "",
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

  // Handle local memory URLs and cleanups
  const changeHandler = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("attachment", file);
    setFileState(formData);

    const localUrl = URL.createObjectURL(file);
    setImageUrl(localUrl);
    setIsImageSelected(true);
  };

  // Revoke object URLs dynamically to prevent browser memory leaks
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

      // Invalidate query to sync this updated image to other open menus instantly!
      await queryClient.invalidateQueries({ queryKey: ["userProfile"] });

      setImageUrl(null);
      setIsImageSelected(false);
    } catch (err) {
      console.error("Image upload failed:", err);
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

  const renderEditOrSaveButton = (
    <Stack direction="row" alignItems="center" spacing={1}>
      <Stack
        direction="row"
        alignItems="center"
        onClick={() => document.getElementById('profile-image-upload').click()}
        sx={{
          typography: 'caption',
          cursor: 'pointer',
          '&:hover': { opacity: 0.72 },
        }}
      >
        <Iconify icon="carbon:edit" sx={{ mr: 0.5 }} />
        {t('Edit')}
      </Stack>

      {isImageSelected && (
        <LoadingButton
          color="primary"
          size="small"
          type="submit"
          variant="contained"
          loading={isSaving}
          onClick={submitHandler}
        >
          {t('Save')}
        </LoadingButton>
      )}
    </Stack>
  );

  const renderContentFix = isProfileLoading ? (
    <Stack
      sx={{
        flexShrink: 0,
        borderRadius: 2,
        width: 1,
        border: (theme) => `solid 1px ${alpha(theme.palette.grey[500], 0.24)}`,
        ...(mdUp && { width: 280 }),
      }}
    >
      <Stack spacing={2} sx={{ p: 3, pb: 2 }}>
        <Stack spacing={2} direction="row" alignItems="center">
          <Skeleton variant="circular" width={64} height={64} />
          <Skeleton variant="rectangular" width={100} height={32} sx={{ borderRadius: 1 }} />
        </Stack>
        <Stack spacing={0.5}>
          <Skeleton variant="text" width={150} />
          <Skeleton variant="text" width={200} />
        </Stack>
      </Stack>
      <Divider sx={{ borderStyle: 'dashed' }} />
      <Stack sx={{ my: 1, px: 2 }}>
        {[1, 2, 3].map((idx) => (
          <Skeleton key={idx} variant="rectangular" height={44} sx={{ my: 0.5, borderRadius: 1 }} />
        ))}
      </Stack>
    </Stack>
  ) : (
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
      <Stack spacing={2} sx={{ p: 3, pb: 2 }}>
        <Stack spacing={2} direction="row" alignItems="center">
          <Avatar src={imageUrl || image} sx={{ width: 64, height: 64 }} />
          <Stack direction="row" alignItems="center" spacing={1}>
            <input
              type="file"
              accept="image/*"
              onChange={changeHandler}
              id="profile-image-upload"
              style={{ display: 'none' }}
            />
            {renderEditOrSaveButton}
          </Stack>
        </Stack>

        <Stack spacing={0.5}>
          <TextMaxLine variant="subtitle1" line={1}>
            {user ? `${user.firstName} ${user.lastName}` : '...'}
          </TextMaxLine>
          <TextMaxLine variant="body2" line={1} sx={{ color: 'text.secondary' }}>
            {user ? user.emailAddress : '...'}
          </TextMaxLine>
        </Stack>
      </Stack>

      <Divider sx={{ borderStyle: 'dashed' }} />

      <Stack sx={{ my: 1, px: 2 }}>
        {navigations.map((item) => (
          <NavItem key={item.title} item={item} />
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

  return (
    <AuthContextProvider>
      <Container
        maxWidth={false}
        sx={{
          marginTop: '30px',
          marginBottom: '50px',
          paddingLeft: { xs: '8px', lg: '50px' },
          paddingRight: { xs: '8px', lg: '50px' },
        }}
      >
        <Stack direction={{ md: 'row' }} alignItems={{ md: 'flex-start' }}>
          {/* Desktop Sidebar */}
          <Box
            sx={{
              display: { xs: 'none', md: 'block' },
              flexShrink: 0,
              width: 280,
            }}
          >
            {renderContentFix}
          </Box>

          {/* Children / Content View */}
          <Box
            sx={{
              flexGrow: 1,
              pl: { md: 8 },


              width: { md: `calc(100% - 280px)` },
            }}
          >
            {children}
          </Box>
        </Stack>
      </Container>
    </AuthContextProvider>
  );
}

AccountLayout.propTypes = {
  children: PropTypes.node,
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
