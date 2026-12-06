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
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { alpha } from '@mui/material/styles';

import { useTranslate } from 'src/locales/use-locales';
import { useBoolean } from 'src/hooks/use-boolean';
import { useResponsive } from 'src/hooks/use-responsive';
import Iconify from 'src/components/iconify';
import TextMaxLine from 'src/components/text-max-line';
import AuthService from 'src/services/auth-service';
import CrudService from 'src/services/cruds-service';
import { paths as getPaths } from 'src/routes/paths';
import { useRouter, usePathname } from 'src/routes/hooks';
import { RouterLink } from 'src/routes/components';
import { AuthContext, AuthContextProvider } from 'src/context/AuthContextProvider';

import FavoriteIcon from 'src/assets/icons/FavoriteIcon';
import UserIcon from 'src/assets/icons/UserIcon';
import { portalUrl } from 'src/utils/portal-url';

export default function AccountLayout({ children }) {
  const mdUp = useResponsive('up', 'md');
  const authContext = useContext(AuthContext);
  const router = useRouter();
  const queryClient = useQueryClient();

  const { t, currentLang } = useTranslate();
  const paths = getPaths(currentLang.value);
  const pathname = usePathname() || '';
  const onReservations = pathname.startsWith(paths.eCommerce.reservations);

  const [imageUrl, setImageUrl] = useState(null);
  const [fileState, setFileState] = useState(null);
  const [isImageSelected, setIsImageSelected] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const navigations = [
    { title: 'PersonalInfo', shortTitle: 'accountTabProfile', path: paths.eCommerce.personal, icon: <UserIcon /> },
    { title: 'Wishlist', path: paths.eCommerce.wishlist, icon: <FavoriteIcon /> },
    // A booking's own page (reservation-detail/…) belongs to the Reservations tab too
    { title: 'Reservations', path: paths.eCommerce.reservations, also: paths.eCommerce.reservation, icon: <Iconify icon="carbon:document" width={25}/> },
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

  // No photo: the Avatar shows its own placeholder (images/member.jpg was never on the CDN: a 404 on every account page)
  const defaultAvatar = null;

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
      router.push(paths.login);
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
          borderRadius: 3,
          bgcolor: 'background.paper',
          border: (theme) => `solid 1px ${alpha(theme.palette.grey[500], 0.16)}`,
          boxShadow: '0 16px 32px -16px rgba(16,24,40,0.2)',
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
      {/* Welcome banner (2026-12-01): same dark style as the rest of the site. Compact on phones
          (2026-12-03): with the section tabs below it, it filled half the screen on every tab and
          the form or list started below the fold. */}
      <Box
        sx={{
          px: { xs: '16px', lg: '50px' },
          pt: { xs: 2.5, md: 5 },
          pb: { xs: 8, md: 10 },
          color: 'common.white',
          bgcolor: '#0b0d10',
          backgroundImage: 'radial-gradient(ellipse at top right, rgba(30,144,255,0.28) 0%, transparent 55%)',
        }}
      >
        <Stack direction="row" spacing={2} alignItems="center" justifyContent="space-between">
          <Box sx={{ minWidth: 0 }}>
            <Typography component="p" noWrap sx={{ fontWeight: 800, fontSize: { xs: 20, md: 28 }, lineHeight: 1.2 }}>
              {user?.firstName ? t('accountHello', { name: user.firstName }) : t('accountHelloNoName')}
            </Typography>
            <Typography variant="body2" sx={{ display: { xs: 'none', sm: 'block' }, color: 'grey.400', lineHeight: 1.5 }}>
              {t('accountIntro')}
            </Typography>
          </Box>
          <Button
            component={RouterLink}
            href={`${paths.home}/morocco/motorcycle-rentals`}
            variant="contained"
            size={mdUp ? 'medium' : 'small'}
            sx={{ flexShrink: 0, textTransform: 'none', fontWeight: 700, bgcolor: 'common.white', color: '#0b0d10', '&:hover': { bgcolor: 'grey.200' } }}
          >
            {t('accountBrowse')}
          </Button>
        </Stack>

        {/* A company signed in here: "My reservations" lists only trips it booked as a traveller
            (its customers' bookings are excluded on purpose), so it looked empty. Point to the
            seller dashboard, where the store's bookings are. Only on that page: its text is about
            it, and on the other tabs it pushed the content down. */}
        {onReservations && (authContext?.userRole === 'seller' || (authContext?.user?.attributes?.has_store ?? authContext?.user?.has_store)) && (
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={1.5}
            alignItems={{ sm: 'center' }}
            justifyContent="space-between"
            sx={{ mt: { xs: 2, md: 3 }, p: 2, borderRadius: 2, bgcolor: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.16)' }}
          >
            <Typography variant="body2" sx={{ color: 'grey.300', lineHeight: 1.5 }}>
              {t('accountSellerNote')}
            </Typography>
            <Button
              href={portalUrl('/dashboard', currentLang.value)}
              variant="outlined"
              size="small"
              sx={{ flexShrink: 0, alignSelf: { xs: 'flex-start', sm: 'center' }, textTransform: 'none', fontWeight: 700, color: 'common.white', borderColor: 'rgba(255,255,255,0.5)', '&:hover': { borderColor: 'common.white' } }}
            >
              {t('accountSellerButton')}
            </Button>
          </Stack>
        )}
      </Box>

      <Container
        maxWidth={false}
        sx={{
          mt: { xs: -6, md: -6 },
          mb: '50px',
          position: 'relative',
          paddingLeft: { xs: '8px', lg: '50px' },
          paddingRight: { xs: '8px', lg: '50px' },
        }}
      >
        {/* Phones: the four sections as a 2 x 2 grid (the sidebar is desktop only). It was one
            scrolling row: "Informations personnelles" was off screen with nothing showing it. */}
        <Box
          sx={{
            display: { xs: 'grid', md: 'none' },
            gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
            gap: 0.5,
            p: 1,
            mb: 2,
            borderRadius: 2,
            bgcolor: 'background.paper',
            boxShadow: '0 12px 24px -12px rgba(16,24,40,0.25)',
          }}
        >
          {navigations.map((item) => (
            <NavTab key={item.title} item={item} />
          ))}
        </Box>

        <Stack direction={{ md: 'row' }} alignItems={{ md: 'flex-start' }}>
          {/* Desktop Sidebar */}
          <Box
            sx={{
              display: { xs: 'none', md: 'block' },
              flexShrink: 0,
              width: 280,
              position: 'sticky',
              top: 96,
            }}
          >
            {renderContentFix}
          </Box>

          {/* Children / Content View */}
          <Box
            sx={{
              flexGrow: 1,
              pl: { md: 5 },
              pt: { md: 9 },
              minWidth: 0,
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

// Current section: the shared useActiveLink only matched addresses ending with "/", so the
// account menu never showed which page was open.
function useIsCurrent(path, also) {
  const pathname = usePathname() || '';
  return [path, also].some((p) => p && (pathname === p || pathname.startsWith(`${p}/`)));
}

function NavItem({ item, onClose }) {
  const active = useIsCurrent(item.path, item.also);
  const { t } = useTranslate();

  return (
    <Link
      component={RouterLink}
      href={item.path}
      color={active ? 'primary' : 'inherit'}
      underline="none"
      onClick={onClose}
    >
      <ListItemButton
        sx={{
          px: 1.5,
          height: 44,
          borderRadius: 1.5,
          ...(active && { bgcolor: (theme) => alpha(theme.palette.primary.main, 0.08) }),
        }}
      >
        <ListItemIcon sx={{ color: active ? 'primary.main' : 'inherit' }}>
          {item.icon}
        </ListItemIcon>
        <ListItemText
          primary={t(item.title)}
          primaryTypographyProps={{
            typography: 'body2',
            lineHeight: 1.35,
            ...(active && { typography: 'subtitle2', lineHeight: 1.35 }),
          }}
        />
      </ListItemButton>
    </Link>
  );
}

// Phone tab (account sections as a row of pills)
function NavTab({ item }) {
  const active = useIsCurrent(item.path, item.also);
  const { t } = useTranslate();

  return (
    <Box
      component={RouterLink}
      href={item.path}
      sx={{
        px: 1.75,
        py: 1,
        flexShrink: 0,
        borderRadius: 1.5,
        typography: 'body2',
        fontWeight: active ? 700 : 500,
        textDecoration: 'none',
        color: active ? 'primary.main' : 'text.secondary',
        bgcolor: active ? (theme) => alpha(theme.palette.primary.main, 0.08) : 'transparent',
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        textAlign: 'center',
      }}
      aria-current={active ? 'page' : undefined}
    >
      {t(item.shortTitle || item.title)}
    </Box>
  );
}

NavTab.propTypes = {
  item: PropTypes.shape({ path: PropTypes.string, also: PropTypes.string, title: PropTypes.string, shortTitle: PropTypes.string }),
};

NavItem.propTypes = {
  item: PropTypes.shape({
    icon: PropTypes.oneOfType([PropTypes.string, PropTypes.element]),
    path: PropTypes.string,
    also: PropTypes.string,
    title: PropTypes.string,
  }),
  onClose: PropTypes.func,
};
