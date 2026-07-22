'use client';

import PropTypes from 'prop-types';
import { useState, useCallback, useEffect } from 'react';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import 'dayjs/locale/en';
import 'dayjs/locale/fr';

import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Divider from '@mui/material/Divider';

import Avatar from '@mui/material/Avatar';
import Popover from '@mui/material/Popover';
import Checkbox from '@mui/material/Checkbox';
import Typography from '@mui/material/Typography';
import CardActionArea from '@mui/material/CardActionArea';
import { alpha, styled } from '@mui/material/styles';

import { useTranslate } from 'src/locales/use-locales';
import useAuthDialog from 'src/hooks/use-authdialog';
import CrudService from 'src/services/cruds-service';
import { capitalizeFirstLetter } from 'src/utils/format-time';
import { fShortenNumber } from 'src/utils/format-number';
import { paths as getPaths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';
import { useRouter } from 'src/routes/hooks';

import TextMaxLine from 'src/components/text-max-line';
import Verified from 'src/sections/components/listings/list/verified';
import LoginDialog from 'src/sections/auth/login-dialog';

import StoreIcon from 'src/assets/icons/StoreIcon';
import ViewIcon from 'src/assets/icons/ViewIcon';
import LocationIcon from 'src/assets/icons/LocationIcon';
import PhoneIcon from 'src/assets/icons/PhoneIcon';
import WhatsappIcon from 'src/assets/icons/WhatsappIcon';
import StarFilledIcon from 'src/assets/icons/StarFilledIcon';
import FavoriteIcon from 'src/assets/icons/FavoriteIcon';
import FavoriteFilledIcon from 'src/assets/icons/FavoriteFilledIcon';

dayjs.extend(relativeTime);

// ----------------------------------------------------------------------

const StyledActionButton = styled(CardActionArea)(({ theme }) => ({
  height: 44,
  borderRadius: 12,
  padding: theme.spacing(0, 2),
  fontWeight: 600,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: theme.spacing(1),
  transition: theme.transitions.create(['background-color', 'box-shadow', 'transform'], {
    duration: 150,
  }),
  '&:active': {
    transform: 'scale(0.98)',
  },
}));

// ----------------------------------------------------------------------

export default function ListingHeader({ tour, seller }) {
  const { attributes } = tour;
  const {
    title,
    city,
    phone,
    created_at,
    average_rating,
    total_reviews,
    category,
    url,
    is_favorited,
    id,
  } = attributes;

  const {
    name,
    profile_image,
    id: sellerId,
    url: sellerUrl,
    created_at: sellerCreated_at,
  } = seller;

  const [favorite, setFavorite] = useState(is_favorited);
  const [opencall, setOpencall] = useState(null);

  const { t, currentLang } = useTranslate();
  const paths = getPaths(currentLang.value);
  const router = useRouter();
  const { requireAuth, loginDialogOpen, handleLoginDialogClose } = useAuthDialog();

  dayjs.locale(currentLang.value);
  const year = dayjs(sellerCreated_at || created_at).format('YYYY');

  const handleOpenCall = useCallback((event) => {
    setOpencall(event.currentTarget);
  }, []);

  const handleCloseCall = useCallback(() => {
    setOpencall(null);
  }, []);

  const getHref = () => {
    if (category === 'services') return `${paths.career.root}/${city}/${url}`;
    if (category === 'activities') return `${paths.activitie.activities}/${city}/${url}`;
    if (category === 'tours') return `${paths.tour.tours}/${city}/${url}`;
    if (category === 'excursions') return `${paths.excursion.excursions}/${city}/${url}`;
    return `${paths.travel.tour}/${city}/${category}/${url}`;
  };

  const handleChangeFavorite = useCallback(() => {
    requireAuth(async () => {
      try {
        setFavorite((prev) => !prev);
        const response = await CrudService.createFavorite(category, id);
        setFavorite(!!response.favorite);
      } catch (error) {
        setFavorite((prev) => !prev);
        console.error('Failed to update favorite:', error);
      }
    });
  }, [requireAuth, category, id]);

  useEffect(() => {
    setFavorite(is_favorited);
  }, [is_favorited]);

  return (
    <Stack spacing={3} sx={{ pb: 1 }}>
      {/* Listing Title */}
      <Typography
        variant="h3"
        component="h1"
        sx={{
          fontWeight: 800,
          lineHeight: 1.2,
          textAlign: { xs: 'left', md: 'left' },
          fontSize: { xs: '1.625rem', sm: '2rem', md: '2.25rem' },
        }}
      >
        {capitalizeFirstLetter(title)}
      </Typography>

      {/* Meta Information Bar */}
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        flexWrap="wrap"
        gap={1.5}
      >
        <Stack direction="row" alignItems="center" spacing={1} flexWrap="wrap" gap={1}>
          {/* Location Badge */}
          <Stack
            direction="row"
            alignItems="center"
            spacing={0.5}
            sx={{
              px: 1.5,
              py: 0.75,
              borderRadius: '20px',
              bgcolor: (theme) => alpha(theme.palette.grey[500], 0.08),
            }}
          >
            <LocationIcon width={18} height={18} />
            <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
              {capitalizeFirstLetter(city)}
            </Typography>
          </Stack>

          {/* Rating / Views Badge */}
          <Stack
            direction="row"
            alignItems="center"
            spacing={0.5}
            sx={{
              px: 1.5,
              py: 0.75,
              borderRadius: '20px',
              bgcolor: (theme) => alpha(theme.palette.amber?.[500] || '#FFAB00', 0.12),
            }}
          >
            {category === 'jobs' ? (
              <Stack direction="row" alignItems="center" spacing={0.5}>
                <ViewIcon width={18} />
                <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                  4,600 {t('views')}
                </Typography>
              </Stack>
            ) : (
              <Stack direction="row" alignItems="center" spacing={0.5}>
                <StarFilledIcon color="#FFAB00" width={18} height={18} />
                <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                  {Number.isInteger(average_rating) ? `${average_rating}.0` : average_rating}
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 500 }}>
                  ({fShortenNumber(total_reviews)} {t('Reviews')})
                </Typography>
              </Stack>
            )}
          </Stack>
        </Stack>

        {/* Favorite Button */}
        <Box
          sx={{
            width: 40,
            height: 40,
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: (theme) => `1px solid ${alpha(theme.palette.grey[500], 0.2)}`,
            bgcolor: 'background.paper',
            transition: 'all 0.2s',
            '&:hover': {
              borderColor: 'error.main',
              bgcolor: (theme) => alpha(theme.palette.error.main, 0.04),
            },
          }}
        >
          <Checkbox
            color="error"
            checked={favorite}
            onChange={handleChangeFavorite}
            icon={<FavoriteIcon color="black" width={20} />}
            checkedIcon={<FavoriteFilledIcon color="#FF5630" width={20} />}
            inputProps={{ 'aria-label': 'favorite icon' }}
            sx={{ p: 0.5 }}
          />
        </Box>
      </Stack>

      <Divider sx={{ borderStyle: 'dashed', my: 1 }} />

      {/* Seller Block & Action Buttons */}
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        alignItems={{ xs: 'stretch', sm: 'center' }}
        justifyContent="space-between"
        spacing={2.5}
      >
        {/* Seller Info */}
        <Stack direction="row" alignItems="center" spacing={2}>
          <Avatar
            variant="rounded"
            alt={title}
            src={`${process.env.NEXT_PUBLIC_IMAGE_BASE_URL}${profile_image}`}
            sx={{
              width: 56,
              height: 56,
              borderRadius: 2.5,
              boxShadow: (theme) => `0 2px 8px ${alpha(theme.palette.common.black, 0.08)}`,
            }}
          />

          <Stack spacing={0.5}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
              {sellerUrl ? (
                <Link
                  component={RouterLink}
                  href={`${paths.eCommerce.stores}/${sellerUrl}`}
                  color="inherit"
                  underline="hover"
                >
                  <TextMaxLine variant="subtitle1" line={1} sx={{ fontWeight: 700 }}>
                    {capitalizeFirstLetter(name)}
                  </TextMaxLine>
                </Link>
              ) : (
                <TextMaxLine variant="subtitle1" line={1} sx={{ fontWeight: 700 }}>
                  {capitalizeFirstLetter(name)}
                </TextMaxLine>
              )}
              <Verified />
            </Box>

            {sellerUrl ? (
              <Link
                component={RouterLink}
                href={`${paths.eCommerce.stores}/${sellerUrl}`}
                variant="caption"
                sx={{
                  color: 'primary.main',
                  fontWeight: 600,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 0.5,
                }}
              >
                <StoreIcon color="currentColor" width={14} />
                {t('ViewStore')}
              </Link>
            ) : (
              <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 500 }}>
                {t('Joined')}: {year}
              </Typography>
            )}
          </Stack>
        </Stack>

        {/* Action Buttons (Call & WhatsApp) */}
        <Stack
          direction="row"
          alignItems="center"
          spacing={1.5}
          sx={{
            // Mobile: Sticky bottom bar | Desktop: Inline row
            position: { xs: 'fixed', md: 'static' },
            bottom: { xs: 0, md: 'auto' },
            left: { xs: 0, md: 'auto' },
            right: { xs: 0, md: 'auto' },
            width: { xs: '100%', md: 'auto' },
            p: { xs: 2, md: 0 },
            pb: { xs: 'calc(16px + env(safe-area-inset-bottom, 0px))', md: 0 },
            bgcolor: { xs: alpha('#FFFFFF', 0.9), md: 'transparent' },
            backdropFilter: { xs: 'blur(12px)', md: 'none' },
            boxShadow: { xs: '0 -4px 20px rgba(0, 0, 0, 0.08)', md: 'none' },
            borderTop: { xs: (theme) => `1px solid ${alpha(theme.palette.grey[500], 0.12)}`, md: 'none' },
            zIndex: { xs: 1200, md: 'auto' },
          }}
        >
          {/* Call Button */}
          <StyledActionButton
            onClick={handleOpenCall}
            sx={{
              flex: { xs: 1, sm: 'initial' },
              minWidth: { sm: 120 },
              bgcolor: (theme) => alpha(theme.palette.primary.main, 0.08),
              color: 'primary.main',
              border: (theme) => `1px solid ${alpha(theme.palette.primary.main, 0.2)}`,
              '&:hover': {
                bgcolor: (theme) => alpha(theme.palette.primary.main, 0.15),
              },
            }}
          >
            <PhoneIcon width={20} />
            <Typography variant="button">{t('Call') || 'Call'}</Typography>
          </StyledActionButton>

          {/* WhatsApp Button */}
          <StyledActionButton
            onClick={() => {
              const formattedPhone = phone.startsWith('+') ? phone : `+212${phone.replace(/^0/, '')}`;
              const message = encodeURIComponent(
                `Hello, I'm contacting you about this listing on RENTS.ma : "${title}" - https://rents.ma${getHref()}`
              );
              window.open(`https://wa.me/${formattedPhone}?text=${message}`, '_blank');
            }}
            sx={{
              flex: { xs: 1, sm: 'initial' },
              minWidth: { sm: 140 },
              bgcolor: '#25D366',
              color: '#FFFFFF',
              boxShadow: '0 4px 12px rgba(37, 211, 102, 0.28)',
              '&:hover': {
                bgcolor: '#20BA5A',
                boxShadow: '0 6px 16px rgba(37, 211, 102, 0.38)',
              },
            }}
          >
            <WhatsappIcon width={22} color="#FFFFFF" />
            <Typography variant="button">Live Chat</Typography>
          </StyledActionButton>
        </Stack>
      </Stack>

      {/* Phone Popover */}
      <Popover
        open={!!opencall}
        onClose={handleCloseCall}
        anchorEl={opencall}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        transformOrigin={{ vertical: 'top', horizontal: 'center' }}
        slotProps={{
          paper: {
            sx: {
              width: 280,
              p: 2,
              borderRadius: 3,
              boxShadow: (theme) => `0 12px 24px ${alpha(theme.palette.common.black, 0.12)}`,
            },
          },
        }}
      >
        <StyledActionButton
          component="a"
          href={`tel:${phone}`}
          sx={{
            bgcolor: (theme) => alpha(theme.palette.primary.main, 0.08),
            color: 'primary.main',
            textDecoration: 'none',
            '&:hover': {
              bgcolor: (theme) => alpha(theme.palette.primary.main, 0.15),
            },
          }}
        >
          <PhoneIcon width={22} />
          <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
            {phone}
          </Typography>
        </StyledActionButton>
      </Popover>

      <LoginDialog open={loginDialogOpen} onClose={handleLoginDialogClose} />
    </Stack>
  );
}

ListingHeader.propTypes = {
  tour: PropTypes.shape({
    attributes: PropTypes.shape({
      title: PropTypes.string.isRequired,
      phone: PropTypes.string.isRequired,
      category: PropTypes.string.isRequired,
      url: PropTypes.string.isRequired,
      id: PropTypes.string.isRequired,
      city: PropTypes.string.isRequired,
      is_favorited: PropTypes.oneOfType([PropTypes.number, PropTypes.bool]),
      created_at: PropTypes.string.isRequired,
      average_rating: PropTypes.number.isRequired,
      total_reviews: PropTypes.number.isRequired,
    }).isRequired,
  }).isRequired,
  seller: PropTypes.shape({
    profile_image: PropTypes.string,
    name: PropTypes.string,
    id: PropTypes.number,
    sellerId: PropTypes.number,
    sellerUrl: PropTypes.string,
    url: PropTypes.string,
    created_at: PropTypes.string,
    sellerCreated_at: PropTypes.string,
  }).isRequired,
};
