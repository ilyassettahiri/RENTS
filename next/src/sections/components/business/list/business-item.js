'use client';

import dayjs from 'dayjs';
import PropTypes from 'prop-types';
import { useState, useCallback, useEffect } from 'react';

import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Avatar from '@mui/material/Avatar';
import Divider from '@mui/material/Divider';
import Popover from '@mui/material/Popover';
import Checkbox from '@mui/material/Checkbox';
import Typography from '@mui/material/Typography';
import CardActionArea from '@mui/material/CardActionArea';
import { alpha, styled, useTheme } from '@mui/material/styles';

import { useRouter } from 'src/routes/hooks';
import { paths as getPaths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import useAuthDialog from 'src/hooks/use-authdialog';
import CrudService from 'src/services/cruds-service';
import { useTranslate } from 'src/locales/use-locales';
import { capitalizeFirstLetter } from 'src/utils/format-time';
import { fShortenNumber } from 'src/utils/format-number';

import Image from 'src/components/image';
import Iconify from 'src/components/iconify';
import Markdown from 'src/components/markdown';
import TextMaxLine from 'src/components/text-max-line';
import LoginDialog from 'src/sections/auth/login-dialog';
import Verified from 'src/sections/components/listings/list/verified';

// ----------------------------------------------------------------------

const StyledIconButton = styled(CardActionArea)(({ theme }) => ({
  width: 40,
  height: 40,
  borderRadius: '50%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  backgroundColor: alpha(theme.palette.grey[500], 0.08),
  transition: theme.transitions.create(['background-color', 'transform'], {
    duration: theme.transitions.duration.shorter,
  }),
  '&:hover': {
    backgroundColor: alpha(theme.palette.primary.main, 0.12),
    transform: 'scale(1.05)',
  },
}));

export default function BusinessItem({ business, vertical, favorites = [], onFavoriteToggle }) {
  const theme = useTheme();
  const { t, currentLang } = useTranslate();
  const paths = getPaths(currentLang.value);

  const { attributes } = business;
  const {
    name,
    description,
    profile,
    id,
    totalReviews,
    averageRating,
    city,
    phone,
    picture,
    created_at,
    url,
  } = attributes;

  const router = useRouter();
  const { requireAuth, loginDialogOpen, handleLoginDialogClose } = useAuthDialog();

  const isFavorite = favorites.includes(id);
  const [favorite, setFavorite] = useState(isFavorite);
  const [opencall, setOpencall] = useState(null);

  const year = dayjs(created_at).format('YYYY');

  const handleOpenCall = useCallback((event) => {
    setOpencall(event.currentTarget);
  }, []);

  const handleCloseCall = useCallback(() => {
    setOpencall(null);
  }, []);

  const handleChangeFavorite = useCallback(() => {
    requireAuth(async () => {
      try {
        const response = await CrudService.createFavoriteStore(id);
        setFavorite(response.favorite);
        onFavoriteToggle(id, response.favorite);
      } catch (error) {
        console.error('Failed to update favorite:', error);
      }
    });
  }, [requireAuth, id, onFavoriteToggle]);

  useEffect(() => {
    setFavorite(isFavorite);
  }, [isFavorite]);

  return (
    <>
      <Card
        elevation={0}
        sx={{
          display: { sm: 'flex' },
          borderRadius: 3,
          border: `solid 1px ${alpha(theme.palette.grey[500], 0.12)}`,
          boxShadow: `0 8px 24px -4px ${alpha(theme.palette.common.black, 0.04)}`,
          transition: theme.transitions.create(['box-shadow', 'transform']),
          '&:hover': {
            boxShadow: `0 12px 32px -4px ${alpha(theme.palette.common.black, 0.08)}`,
          },
          position: 'relative',
          overflow: 'hidden',
          bgcolor: 'background.paper',
          ...(vertical && { flexDirection: 'column' }),
        }}
      >
        {/* Cover Image Container */}
        <Box sx={{ position: 'relative', flexShrink: { sm: 0 } }}>
          <Link href={`${paths.eCommerce.stores}/${url}`} component={RouterLink}>
            <Image
              alt={`${name} - store on RENTS.ma`}
              src={
                picture
                  ? `${process.env.NEXT_PUBLIC_IMAGE_BASE_URL}${picture}`
                  : `${process.env.NEXT_PUBLIC_STATIC_IMAGE_BASE_URL}/storenull.avif`
              }
              sx={{
                objectFit: 'cover',
                width: { xs: '100%', sm: 340 },
                height: { xs: 220, sm: '100%' },
                aspectRatio: '6/4',
              }}
            />
          </Link>

          {/* Glassmorphic Favorite Overlay */}
          <Box
            sx={{
              position: 'absolute',
              top: 12,
              left: 12,
              width: 36,
              height: 36,
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backdropFilter: 'blur(8px)',
              bgcolor: alpha(theme.palette.common.black, 0.35),
              zIndex: 2,
            }}
          >
            <Checkbox
              color="error"
              checked={favorite}
              onChange={handleChangeFavorite}
              icon={<Iconify icon="solar:heart-linear" width={20} sx={{ color: 'common.white' }} />}
              checkedIcon={<Iconify icon="solar:heart-bold" width={20} sx={{ color: 'error.main' }} />}
              inputProps={{ 'aria-label': 'Mark store as favorite' }}
              sx={{ p: 0 }}
            />
          </Box>
        </Box>

        {/* Store Content Info */}
        <Stack spacing={2.5} sx={{ p: { xs: 2.5, md: 3 }, flexGrow: 1, minWidth: 0 }}>
          <Stack spacing={1}>
            <Link
              component={RouterLink}
              color="inherit"
              underline="none"
              href={`${paths.eCommerce.stores}/${url}`}
            >
              <Stack direction="row" alignItems="center" spacing={0.75}>
                <TextMaxLine
                  line={1}
                  sx={{
                    typography: 'h6',
                    fontWeight: 800,
                    '&:hover': { color: 'primary.main' },
                  }}
                >
                  {capitalizeFirstLetter(name)}
                </TextMaxLine>
                <Verified />
              </Stack>
            </Link>

            <TextMaxLine line={2} variant="body2" sx={{ color: 'text.secondary' }}>
              <Markdown content={description} />
            </TextMaxLine>
          </Stack>

          {/* Store Statistics Bar */}
          <Stack
            direction="row"
            alignItems="center"
            spacing={2}
            divider={<Divider orientation="vertical" flexItem sx={{ borderStyle: 'dashed' }} />}
          >
            <Stack direction="row" alignItems="center" spacing={0.5}>
              <Iconify icon="solar:star-bold" width={18} sx={{ color: 'warning.main' }} />
              {/* "New" until the store has reviews ("0.0 (0 reviews)" read like a bad score);
                  the word "reviews" was also English on the French site */}
              {Number(totalReviews) > 0 ? (
                <>
                  <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                    {Number(averageRating || 0).toFixed(1)}
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    ({fShortenNumber(totalReviews)} {t('reviews')})
                  </Typography>
                </>
              ) : (
                <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                  {t('New')}
                </Typography>
              )}
            </Stack>

            <Stack direction="row" alignItems="center" spacing={0.5}>
              <Iconify icon="solar:calendar-bold-duotone" width={18} sx={{ color: 'text.disabled' }} />
              <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>
                {t('Membersince')} {year}
              </Typography>
            </Stack>
          </Stack>

          <Divider sx={{ borderStyle: 'dashed' }} />

          {/* Footer Action Bar */}
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            spacing={2}
            sx={{ pt: 0.5 }}
          >
            {/* Store Owner Avatar & City */}
            <Stack direction="row" alignItems="center" spacing={1.5} sx={{ minWidth: 0 }}>
              <Avatar
                alt={name}
                src={`${process.env.NEXT_PUBLIC_IMAGE_BASE_URL}${profile}`}
                sx={{ width: 42, height: 42, borderRadius: 1.5 }}
              />
              <Stack spacing={0.25} sx={{ minWidth: 0 }}>
                <Typography variant="subtitle2" noWrap sx={{ fontWeight: 700 }}>
                  {capitalizeFirstLetter(name)}
                </Typography>
                <Stack direction="row" alignItems="center" spacing={0.5}>
                  <Iconify icon="solar:map-point-bold-duotone" width={16} sx={{ color: 'primary.main' }} />
                  <Typography variant="caption" color="text.secondary" noWrap sx={{ fontWeight: 600 }}>
                    {capitalizeFirstLetter(city)}
                  </Typography>
                </Stack>
              </Stack>
            </Stack>

            {/* Direct Contact Buttons */}
            <Stack direction="row" alignItems="center" spacing={1} flexShrink={0}>
              <StyledIconButton aria-label={t('Call store')} onClick={handleOpenCall}>
                <Iconify
                  icon="solar:phone-calling-bold-duotone"
                  width={20}
                  sx={{ color: opencall ? 'primary.main' : 'text.primary' }}
                />
              </StyledIconButton>

              <StyledIconButton
                aria-label={t('WhatsApp store')}
                onClick={() => {
                  const formattedPhone = phone.startsWith('+')
                    ? phone
                    : `+212${phone.replace(/^0/, '')}`;
                  const message = encodeURIComponent(
                    `Hello, I'm contacting you about your store on RENTS.ma: "${name}" - https://rents.ma${paths.eCommerce.stores}/${url}`
                  );
                  window.open(`https://wa.me/${phone}?text=${message}`, '_blank');
                }}
              >
                <Iconify icon="logos:whatsapp-icon" width={18} />
              </StyledIconButton>
            </Stack>
          </Stack>
        </Stack>

        {/* Popover Call Box */}
        <Popover
          open={!!opencall}
          onClose={handleCloseCall}
          anchorEl={opencall}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
          transformOrigin={{ vertical: 'top', horizontal: 'center' }}
          slotProps={{
            paper: {
              sx: {
                width: 240,
                p: 2,
                borderRadius: 2,
                border: `1px solid ${alpha(theme.palette.grey[500], 0.16)}`,
                boxShadow: `0 12px 24px -4px ${alpha(theme.palette.common.black, 0.12)}`,
              },
            },
          }}
        >
          <Stack direction="row" alignItems="center" spacing={1.5}>
            <Iconify icon="solar:phone-calling-bold-duotone" width={22} sx={{ color: 'primary.main' }} />
            <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
              <a
                href={`tel:${phone}`}
                style={{ color: theme.palette.primary.main, textDecoration: 'none' }}
              >
                {phone}
              </a>
            </Typography>
          </Stack>
        </Popover>
      </Card>

      <LoginDialog open={loginDialogOpen} onClose={handleLoginDialogClose} />
    </>
  );
}

BusinessItem.propTypes = {
  business: PropTypes.shape({
    attributes: PropTypes.shape({
      name: PropTypes.string.isRequired,
      description: PropTypes.string.isRequired,
      profile: PropTypes.string.isRequired,
      city: PropTypes.string.isRequired,
      phone: PropTypes.string.isRequired,
      category: PropTypes.string.isRequired,
      averageRating: PropTypes.number.isRequired,
      totalReviews: PropTypes.number.isRequired,
      id: PropTypes.number.isRequired,
      picture: PropTypes.string.isRequired,
      created_at: PropTypes.string.isRequired,
      url: PropTypes.string.isRequired,
    }).isRequired,
  }).isRequired,
  vertical: PropTypes.bool,
  favorites: PropTypes.array,
  onFavoriteToggle: PropTypes.func.isRequired,
};

BusinessItem.defaultProps = {
  favorites: [],
};
