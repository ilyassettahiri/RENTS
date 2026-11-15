'use client';

import dayjs from 'dayjs';
import dynamic from 'next/dynamic';
import PropTypes from 'prop-types';
import 'dayjs/locale/en';
import 'dayjs/locale/fr';
import relativeTime from 'dayjs/plugin/relativeTime';
import { useState, useEffect, useCallback } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Divider from '@mui/material/Divider';
import Popover from '@mui/material/Popover';
import Checkbox from '@mui/material/Checkbox';
import Typography from '@mui/material/Typography';
import CardActionArea from '@mui/material/CardActionArea';
import { alpha, styled, useTheme } from '@mui/material/styles';

import { paths as getPaths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import useAuthDialog from 'src/hooks/use-authdialog';
import { useTranslate } from 'src/locales/use-locales';
import { capitalizeFirstLetter } from 'src/utils/format-time';

import Image from 'src/components/image';
import { CATEGORIES, PLURAL_TO_SINGULAR, inCityFr } from 'src/utils/listing-seo';
import Iconify from 'src/components/iconify';
import TextMaxLine from 'src/components/text-max-line';
import CrudService from 'src/services/cruds-service';
import ProductPrice from 'src/sections/store/common/product-price';

import {
  Carousel,
  useCarousel,
  CarouselArrowNumberButtons,
} from 'src/components/carousell';

// The login form (yup + react-hook-form) is downloaded only when someone opens the dialog.
// A normal import put it in the JavaScript of every page, once in the header and once per card.
const LoginDialog = dynamic(() => import('src/sections/auth/login-dialog'), { ssr: false });

dayjs.extend(relativeTime);

// Helper function for dynamic path resolution
const getListingHref = (category, city, url, paths) => {
  if (category === 'services') {
    return `${paths.services.list}/${city}/${url}`;
  }
  if (category === 'tours') {
    return `${paths.tours.list}/${city}/${url}`;
  }
  if (category === 'excursions') {
    // Excursions have no detail page (and no API): link to the city's tours page instead of a 404.
    return `${paths.tours.list}/${city}`;
  }
  if (category === 'activities') {
    return `${paths.activities.list}/${city}/${url}`;
  }
  return `${paths.travel.tour}/${city}/${category}/${url}`;
};

const StyledIconButton = styled(CardActionArea)(({ theme }) => ({
  width: 36,
  height: 36,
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

export default function ListingsItem({ tour }) {
  const theme = useTheme();
  const { attributes } = tour;
  const {
    title,
    city,
    phone,
    per,
    is_favorited,
    price,
    averageRating,
    totalReviews,
    category,
    url,
    id,
    images,
  } = attributes;

  // Older API responses have no totalReviews: then trust averageRating > 0.
  const hasRating =
    Number(averageRating) > 0 && (totalReviews === undefined || Number(totalReviews) > 0);

  const { t, currentLang } = useTranslate();
  const paths = getPaths(currentLang.value);
  dayjs.locale(currentLang.value);


  const [opencall, setOpencall] = useState(null);
  const [favorite, setFavorite] = useState(is_favorited);

  const { requireAuth, loginDialogOpen, handleLoginDialogClose } = useAuthDialog();

  const handleOpenCall = useCallback((event) => {
    setOpencall(event.currentTarget);
  }, []);

  const handleCloseCall = useCallback(() => {
    setOpencall(null);
  }, []);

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

  const listingHref = getListingHref(category, city, url, paths);

  useEffect(() => {
    setFavorite(is_favorited);
  }, [is_favorited]);

  return (
    <>
      <Card
        elevation={0}
        sx={{
          position: 'relative',
          borderRadius: 2.5,
          border: `solid 1px ${alpha(theme.palette.grey[500], 0.12)}`,
          boxShadow: `0 8px 24px -4px ${alpha(theme.palette.common.black, 0.06)}`,
          transition: theme.transitions.create(['box-shadow', 'transform']),
          '&:hover': {
            boxShadow: `5px 5px 5px 5px ${alpha(theme.palette.common.black, 0.12)}`,
          },
        }}
      >
        {/* Carousel Portion with identical 4/3 image sizing */}
        <Box sx={{ position: 'relative', overflow: 'hidden', borderRadius: '16px 16px 0 0' }}>
          <CarouselBasic1
            data={images}
            category={category}
            title={title}
            url={url}
            city={city}
            paths={paths}
          />

          {/* Price & Favorite Overlay Bar */}
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            sx={{
              pt: 1.5,
              pl: 1.5,
              pr: 1.5,
              top: 0,
              width: 1,
              zIndex: 9,
              position: 'absolute',
            }}
          >
            <ProductPrice
              price={price}
              per={per}
              sx={{
                px: 1.25,
                py: 0.5,
                borderRadius: 1.5,
                typography: 'subtitle2',
                fontWeight: 700,
                backdropFilter: 'blur(8px)',
                bgcolor: alpha(theme.palette.common.black, 0.65),
                color: 'common.white',
                border: `1px solid ${alpha(theme.palette.common.white, 0.2)}`,
              }}
            />

            <Box
              sx={{
                width: 36,
                height: 36,
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backdropFilter: 'blur(8px)',
                bgcolor: alpha(theme.palette.common.black, 0.35),
              }}
            >
              <Checkbox
                color="error"
                checked={favorite}
                onChange={handleChangeFavorite}
                icon={<Iconify icon="solar:heart-linear" width={20} sx={{ color: 'common.white' }} />}
                checkedIcon={<Iconify icon="solar:heart-bold" width={20} sx={{ color: 'error.main' }} />}
                inputProps={{ 'aria-label': t('Mark as favorite') }}
                sx={{ p: 0 }}
              />
            </Box>
          </Stack>
        </Box>

        {/* Title & Rating Row */}
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          sx={{ px: 2, pt: 2, pb: 1 }}
        >
          <Link
            component={RouterLink}
            href={listingHref}
            color="inherit"
            underline="none"
            sx={{ flexGrow: 1, mr: 1 }}
          >
            <TextMaxLine
              line={1}
              sx={{
                typography: 'subtitle1',
                fontWeight: 700,
                '&:hover': { color: 'primary.main' },
              }}
            >
              {capitalizeFirstLetter(title)}
            </TextMaxLine>
          </Link>

          {/* Real rating only when there are reviews; otherwise "New" (it used to show a fake 5.0) */}
          {hasRating ? (
            <Stack direction="row" alignItems="center" spacing={0.5} sx={{ flexShrink: 0 }}>
              <Iconify icon="solar:star-bold" width={16} sx={{ color: 'warning.main' }} />
              <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                {parseFloat(averageRating).toFixed(1)}
              </Typography>
            </Stack>
          ) : (
            <Typography variant="caption" sx={{ flexShrink: 0, fontWeight: 700, color: 'text.secondary' }}>
              {currentLang.value === 'fr' ? 'Nouveau' : 'New'}
            </Typography>
          )}
        </Stack>

        <Divider sx={{ borderStyle: 'dashed', my: 1 }} />

        {/* Location & Quick Contact Buttons */}
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          sx={{ pb: 2, px: 2 }}
        >
          <Stack direction="row" alignItems="center" spacing={0.5} sx={{ minWidth: 0, mr: 1 }}>
            <Iconify
              icon="solar:map-point-wave-bold-duotone"
              width={20}
              sx={{ color: 'primary.main', flexShrink: 0 }}
            />
            <TextMaxLine variant="body2" line={1} sx={{ color: 'text.secondary', fontWeight: 600 }}>
              {capitalizeFirstLetter(city)}
            </TextMaxLine>
          </Stack>

          <Stack direction="row" alignItems="center" spacing={1} flexShrink={0}>
            {/* Phone Action */}
            <StyledIconButton aria-label={t('Call seller')} onClick={handleOpenCall}>
              <Iconify
                icon="solar:phone-calling-bold-duotone"
                width={20}
                sx={{ color: opencall ? 'primary.main' : 'text.primary' }}
              />
            </StyledIconButton>

            {/* WhatsApp Action */}
            <StyledIconButton
              aria-label={t('WhatsApp seller')}
              onClick={() => {
                const formattedPhone = phone.startsWith('+')
                  ? phone
                  : `+212${phone.replace(/^0/, '')}`;
                const message = encodeURIComponent(
                  `Hello, I'm contacting you about this listing on RENTS.ma: "${title}" - https://rents.ma${listingHref}`
                );
                window.open(`https://wa.me/${phone}?text=${message}`, '_blank');
              }}
            >
              <Iconify icon="logos:whatsapp-icon" width={18} />
            </StyledIconButton>
          </Stack>
        </Stack>

        {/* Popover Call Details */}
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

      {loginDialogOpen && <LoginDialog open onClose={handleLoginDialogClose} />}
    </>
  );
}

ListingsItem.propTypes = {
  tour: PropTypes.shape({
    attributes: PropTypes.shape({
      title: PropTypes.string.isRequired,
      city: PropTypes.string.isRequired,
      price: PropTypes.oneOfType([PropTypes.number, PropTypes.string]).isRequired,
      phone: PropTypes.string.isRequired,
      averageRating: PropTypes.number.isRequired,
      totalReviews: PropTypes.number,
      per: PropTypes.string.isRequired,
      is_favorited: PropTypes.oneOfType([PropTypes.number, PropTypes.bool]),
      created_at: PropTypes.string,
      category: PropTypes.string.isRequired,
      url: PropTypes.string.isRequired,
      id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
      images: PropTypes.array.isRequired,
      seller: PropTypes.oneOfType([PropTypes.array, PropTypes.object]),
    }).isRequired,
  }).isRequired,
};

// ----------------------------------------------------------------------

function CarouselBasic1({ data, category, title, url, city, paths }) {
  const carousel = useCarousel({ axis: 'x' });
  const listingHref = getListingHref(category, city, url, paths);
  // Photo alt text in the page language (was always English, also on French pages).
  const isFr = paths.home?.startsWith('/fr');
  const categoryFr = CATEGORIES[PLURAL_TO_SINGULAR[category]]?.fr || category;
  const photoAlt = isFr
    ? `${title} - location de ${categoryFr} ${inCityFr(city)} - RENTS.ma`
    : `${title} - ${category} for rent in ${city} - RENTS.ma`;

  // Only the first photo is in the page at first. The others are added when the visitor shows
  // interest in this card (hover, touch or swipe). Before, every photo of every card was sent,
  // e.g. 114 photo tags on the homepage for 16 cards.
  const [showAllPhotos, setShowAllPhotos] = useState(false);
  const revealPhotos = useCallback(() => setShowAllPhotos(true), []);
  const selectedIndex = carousel.dots.selectedIndex;

  useEffect(() => {
    if (selectedIndex > 0) setShowAllPhotos(true);
  }, [selectedIndex]);

  return (
    <Box onPointerEnter={revealPhotos} onTouchStart={revealPhotos} onFocus={revealPhotos}>
      <Carousel carousel={carousel}>
        {data.map((item, index) => (
          <Link
            key={index}
            href={listingHref}
            component={RouterLink}
          >
            {index === 0 || showAllPhotos ? (
              <Image
                alt={photoAlt}
                src={`${process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL}${item.picturesmall}`}
                ratio={{ xs: '4/3', md: '4/3' }}
              />
            ) : (
              <Box sx={{ pt: '75%', bgcolor: 'grey.200' }} />
            )}
          </Link>
        ))}
      </Carousel>

      <CarouselArrowNumberButtons
        {...carousel.arrows}
        options={carousel.options}
        totalSlides={carousel.dots.dotCount}
        selectedIndex={carousel.dots.selectedIndex + 1}
        sx={{
          position: 'absolute',
          bottom: 15,
          right: 12,
        }}
      />
    </Box>
  );
}

CarouselBasic1.propTypes = {
  data: PropTypes.array.isRequired,
  category: PropTypes.string.isRequired,
  city: PropTypes.string.isRequired,
  url: PropTypes.string.isRequired,
  title: PropTypes.string.isRequired,
  paths: PropTypes.object.isRequired,
};
