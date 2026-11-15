'use client';

import { useState, useCallback, useEffect } from 'react';
import PropTypes from 'prop-types';
import { useTranslate } from 'src/locales/use-locales';

import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import { alpha, useTheme } from '@mui/material/styles';
import Card from '@mui/material/Card';
import dayjs from 'dayjs';
import Popover from '@mui/material/Popover';
import Divider from '@mui/material/Divider';
import MenuItem from '@mui/material/MenuItem';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import Avatar from '@mui/material/Avatar';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Checkbox from '@mui/material/Checkbox';

import { capitalizeFirstLetter } from 'src/utils/format-time';
import { paths as getPaths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';
import useAuthDialog from 'src/hooks/use-authdialog';
import CrudService from 'src/services/cruds-service';
import TextMaxLine from 'src/components/text-max-line';
import Verified from 'src/sections/components/listings/list/verified';
import { fShortenNumber } from 'src/utils/format-number';
import Iconify from 'src/components/iconify';
import LoginDialog from 'src/sections/auth/login-dialog';

import StarFilledIcon from 'src/assets/icons/StarFilledIcon';
import FavoriteIcon from 'src/assets/icons/FavoriteIcon';
import FavoriteFilledIcon from 'src/assets/icons/FavoriteFilledIcon';

// ----------------------------------------------------------------------

const socialMediaIcons = [
  { label: 'Facebook', icon: 'eva:facebook-fill', color: '#1877F2' },
  { label: 'Instagram', icon: 'ant-design:instagram-filled', color: '#E4405F' },
  { label: 'TikTok', icon: 'cib:tiktok', color: '#000000' },
  { label: 'Twitter', icon: 'eva:twitter-fill', color: '#1DA1F2' },
  { label: 'LinkedIn', icon: 'eva:linkedin-fill', color: '#0A66C2' },
];

export default function StoreHero({ StoreData }) {
  const { t, currentLang } = useTranslate();
  const paths = getPaths(currentLang.value);
  const theme = useTheme();
  const router = useRouter();

  const { attributes } = StoreData;
  const {
    name,
    seller,
    id,
    is_favorited,
    city,
    phone,
    zip,
    average_rating,
    address,
    picture,
    created_at,
    url,
    total_reviews,
    profile,
  } = attributes;

  const year = dayjs(created_at).format('YYYY');

  const [opencall, setOpencall] = useState(null);
  const [openmap, setOpenmap] = useState(null);
  const [openShare, setOpenShare] = useState(null);
  const [isFavorited, setIsFavorited] = useState(is_favorited);

  const { requireAuth, loginDialogOpen, handleLoginDialogClose } = useAuthDialog();

  const handleOpenCall = useCallback((e) => setOpencall(e.currentTarget), []);
  const handleCloseCall = useCallback(() => setOpencall(null), []);

  const handleOpenMap = useCallback((e) => setOpenmap(e.currentTarget), []);
  const handleCloseMap = useCallback(() => setOpenmap(null), []);

  const handleOpenShare = useCallback((e) => setOpenShare(e.currentTarget), []);
  const handleCloseShare = useCallback(() => setOpenShare(null), []);

  const handleChangeFavorite = useCallback(() => {
    requireAuth(async () => {
      try {
        setIsFavorited((prev) => !prev);
        const response = await CrudService.createFavoriteStore(id);
        setIsFavorited(!!response.favorite);
      } catch (error) {
        setIsFavorited((prev) => !prev);
        console.error('Failed to update store favorite:', error);
      }
    });
  }, [requireAuth, id]);

  useEffect(() => {
    setIsFavorited(is_favorited);
  }, [is_favorited]);

  return (
    <>
      <Container
        maxWidth={false}
        sx={{
          paddingLeft: { xs: '0px', lg: '0px' },
          paddingRight: { xs: '0px', lg: '0px' },
          position: 'relative',
        }}
      >
        {/* Cover Hero Background */}
        <Box
          sx={{
            height: { xs: 260, sm: 360, md: 420 },
            backgroundImage: `linear-gradient(to bottom, ${alpha(
              theme.palette.common.black,
              0.1
            )}, ${alpha(theme.palette.common.black, 0.45)}), url(${
              process.env.NEXT_PUBLIC_IMAGE_BASE_URL
            }${picture})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            position: 'relative',
          }}
        />

        {/* Floating Store Card */}
        <Container maxWidth="lg" sx={{ mt: -8, px: 2, position: 'relative', zIndex: 2 }}>
          <Card
            sx={{
              p: { xs: 2.5, md: 3.5 },
              borderRadius: '24px',
              backdropFilter: 'blur(20px)',
              bgcolor: alpha(theme.palette.background.paper, 0.88),
              border: '1px solid',
              borderColor: alpha(theme.palette.common.white, 0.6),
              boxShadow: `0 20px 40px -15px ${alpha(theme.palette.common.black, 0.12)}`,
            }}
          >
            <Stack
              direction={{ xs: 'column', md: 'row' }}
              alignItems={{ xs: 'flex-start', md: 'center' }}
              justifyContent="space-between"
              spacing={3}
            >
              {/* Profile Details */}
              <Stack direction="row" spacing={2.5} alignItems="center">
                <Avatar
                  src={`${process.env.NEXT_PUBLIC_IMAGE_BASE_URL}${profile}`}
                  alt={name}
                  variant="rounded"
                  sx={{
                    width: { xs: 72, md: 88 },
                    height: { xs: 72, md: 88 },
                    borderRadius: '18px',
                    boxShadow: `0 8px 16px -4px ${alpha(theme.palette.common.black, 0.15)}`,
                    border: '3px solid',
                    borderColor: 'background.paper',
                  }}
                />

                <Stack spacing={0.75}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <TextMaxLine
                      variant="h4"
                      line={1}
                      sx={{ fontWeight: 800, letterSpacing: -0.5 }}
                    >
                      {capitalizeFirstLetter(name)}
                    </TextMaxLine>
                    <Verified />
                  </Box>

                  <Stack
                    direction="row"
                    alignItems="center"
                    spacing={1.5}
                    flexWrap="wrap"
                    sx={{ color: 'text.secondary', typography: 'body2' }}
                  >
                    <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary' }}>
                      {t('Membersince')} {year}
                    </Typography>

                    <Typography variant="caption" sx={{ color: 'text.disabled' }}>
                      •
                    </Typography>

                    <Stack direction="row" alignItems="center" spacing={0.5}>
                      <StarFilledIcon color="#FFAB00" width={16} />
                      <Typography variant="subtitle2" sx={{ fontWeight: 700, lineHeight: 1 }}>
                        {Number.isInteger(average_rating) ? `${average_rating}.0` : average_rating}
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                        ({fShortenNumber(total_reviews)} {t('Reviews')})
                      </Typography>
                    </Stack>
                  </Stack>
                </Stack>
              </Stack>

              {/* Action Buttons Toolbar */}
              <Stack
                direction="row"
                alignItems="center"
                spacing={1}
                sx={{
                  p: 1,
                  borderRadius: '16px',
                  bgcolor: alpha(theme.palette.grey[500], 0.06),
                  border: '1px solid',
                  borderColor: alpha(theme.palette.grey[500], 0.12),
                  width: { xs: '100%', md: 'auto' },
                  justifyContent: { xs: 'space-between', md: 'flex-end' },
                }}
              >
                <Tooltip title={t('Call Seller')}>
                  <IconButton
                    onClick={handleOpenCall}
                    sx={{
                      p: 1.25,
                      borderRadius: '12px',
                      color: opencall ? 'primary.main' : 'text.secondary',
                      bgcolor: opencall ? alpha(theme.palette.primary.main, 0.1) : 'transparent',
                      '&:hover': { bgcolor: alpha(theme.palette.primary.main, 0.03), color: 'primary.main' },
                    }}
                  >
                    <Iconify icon="solar:phone-calling-bold-duotone" width={22} />
                  </IconButton>
                </Tooltip>

                <Tooltip title="WhatsApp">
                  <IconButton
                    onClick={() => {
                      const formattedPhone = phone.startsWith('+')
                        ? phone
                        : `+212${phone.replace(/^0/, '')}`;
                      const message = encodeURIComponent(
                        `Hello, I'm contacting you about your store on RENTS.ma : "${name}" - https://rents.ma${paths.eCommerce.stores}/${url}`
                      );
                      window.open(`https://wa.me/${phone}?text=${message}`, '_blank');
                    }}
                    sx={{
                      p: 1.25,
                      borderRadius: '12px',
                      color: '#25D366',
                      '&:hover': { bgcolor: alpha('#25D366', 0.1) },
                    }}
                  >
                    <Iconify icon="ic:baseline-whatsapp" width={22} />
                  </IconButton>
                </Tooltip>

                <Tooltip title={t('Location Info')}>
                  <IconButton
                    onClick={handleOpenMap}
                    sx={{
                      p: 1.25,
                      borderRadius: '12px',
                      color: openmap ? 'primary.main' : 'text.secondary',
                      bgcolor: openmap ? alpha(theme.palette.primary.main, 0.1) : 'transparent',
                      '&:hover': { bgcolor: alpha(theme.palette.primary.main, 0.03), color: 'primary.main' },
                    }}
                  >
                    <Iconify icon="solar:map-point-bold-duotone" width={22} />
                  </IconButton>
                </Tooltip>

                <Tooltip title={t('Share Store')}>
                  <IconButton
                    onClick={handleOpenShare}
                    sx={{
                      p: 1.25,
                      borderRadius: '12px',
                      color: openShare ? 'primary.main' : 'text.secondary',
                      bgcolor: openShare ? alpha(theme.palette.primary.main, 0.1) : 'transparent',
                      '&:hover': { bgcolor: alpha(theme.palette.primary.main, 0.03), color: 'primary.main' },
                    }}
                  >
                    <Iconify icon="solar:share-bold-duotone" width={22} />
                  </IconButton>
                </Tooltip>

                <Divider orientation="vertical" flexItem sx={{ mx: 0.5, height: 24, my: 'auto' }} />

                <Tooltip title={isFavorited ? t('Remove Favorite') : t('Add Favorite')} describeChild>
                  <Checkbox
                    color="error"
                    checked={isFavorited}
                    onChange={handleChangeFavorite}
                    icon={<FavoriteIcon color="black" />}
                    checkedIcon={<FavoriteFilledIcon color="#EF4444" />}
                    inputProps={{ 'aria-label': isFavorited ? t('Remove Favorite') : t('Add Favorite') }}
                    sx={{ p: 1 }}
                  />
                </Tooltip>
              </Stack>
            </Stack>
          </Card>
        </Container>
      </Container>

      {/* Popovers */}
      <Popover
        open={!!opencall}
        anchorEl={opencall}
        onClose={handleCloseCall}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        transformOrigin={{ vertical: 'top', horizontal: 'center' }}
        slotProps={{
          paper: {
            sx: {
              p: 2,
              width: 280,
              borderRadius: '16px',
              boxShadow: `0 12px 32px -4px ${alpha(theme.palette.common.black, 0.12)}`,
            },
          },
        }}
      >
        <Stack direction="row" alignItems="center" spacing={1.5}>
          <Box
            sx={{
              p: 1,
              borderRadius: '10px',
              bgcolor: alpha(theme.palette.primary.main, 0.1),
              color: 'primary.main',
              display: 'flex',
            }}
          >
            <Iconify icon="solar:phone-bold-duotone" width={20} />
          </Box>
          <Box>
            <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
              {t('Phone Number')}
            </Typography>
            <Typography
              component="a"
              href={`tel:${phone}`}
              variant="subtitle2"
              sx={{ color: 'primary.main', fontWeight: 700, textDecoration: 'none' }}
            >
              {phone}
            </Typography>
          </Box>
        </Stack>
      </Popover>

      <Popover
        open={!!openmap}
        anchorEl={openmap}
        onClose={handleCloseMap}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        transformOrigin={{ vertical: 'top', horizontal: 'center' }}
        slotProps={{
          paper: {
            sx: {
              p: 2.5,
              width: 300,
              borderRadius: '16px',
              boxShadow: `0 12px 32px -4px ${alpha(theme.palette.common.black, 0.12)}`,
            },
          },
        }}
      >
        <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1.5 }}>
          {t('Store Location')}
        </Typography>
        <Stack spacing={1} sx={{ typography: 'body2', color: 'text.secondary' }}>
          <Stack direction="row" spacing={1} alignItems="flex-start">
            <Iconify icon="solar:map-point-line-duotone" width={18} sx={{ mt: 0.2, flexShrink: 0 }} />
            <Typography variant="body2">{address || 'Address not specified'}</Typography>
          </Stack>
          {(city || zip) && (
            <Typography variant="caption" sx={{ pl: 3, color: 'text.disabled' }}>
              {[city, zip].filter(Boolean).join(', ')}
            </Typography>
          )}
        </Stack>
      </Popover>

      <Popover
        open={!!openShare}
        anchorEl={openShare}
        onClose={handleCloseShare}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        transformOrigin={{ vertical: 'top', horizontal: 'center' }}
        slotProps={{
          paper: {
            sx: {
              p: 1,
              width: 220,
              borderRadius: '16px',
              boxShadow: `0 12px 32px -4px ${alpha(theme.palette.common.black, 0.12)}`,
            },
          },
        }}
      >
        {socialMediaIcons.map((social) => (
          <MenuItem
            key={social.label}
            onClick={handleCloseShare}
            sx={{ borderRadius: '10px', py: 1, typography: 'body2', fontWeight: 500 }}
          >
            <Iconify icon={social.icon} width={20} sx={{ mr: 1.5, color: social.color }} />
            {social.label}
          </MenuItem>
        ))}
      </Popover>

      <LoginDialog open={loginDialogOpen} onClose={handleLoginDialogClose} />
    </>
  );
}

StoreHero.propTypes = {
  StoreData: PropTypes.shape({
    attributes: PropTypes.shape({
      name: PropTypes.string.isRequired,
      city: PropTypes.string.isRequired,
      phone: PropTypes.string.isRequired,
      average_rating: PropTypes.number.isRequired,
      picture: PropTypes.string.isRequired,
      created_at: PropTypes.string.isRequired,
      profile: PropTypes.string.isRequired,
      address: PropTypes.string.isRequired,
      zip: PropTypes.string.isRequired,
      id: PropTypes.number.isRequired,
      is_favorited: PropTypes.oneOfType([PropTypes.number, PropTypes.bool]),
      seller: PropTypes.object.isRequired,
      category: PropTypes.string.isRequired,
      url: PropTypes.string.isRequired,
      total_reviews: PropTypes.number.isRequired,
    }).isRequired,
  }).isRequired,
};
