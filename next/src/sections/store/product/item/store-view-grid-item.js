'use client';

import { useState, useCallback, useEffect } from 'react';
import PropTypes from 'prop-types';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import 'dayjs/locale/en';
import 'dayjs/locale/fr';

import { useTranslate } from 'src/locales/use-locales';
import { alpha, useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Card from '@mui/material/Card';
import Checkbox from '@mui/material/Checkbox';
import Tooltip from '@mui/material/Tooltip';

import { capitalizeFirstLetter } from 'src/utils/format-time';
import { paths as getPaths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';
import Image from 'src/components/image';
import useAuthDialog from 'src/hooks/use-authdialog';
import CrudService from 'src/services/cruds-service';
import LoginDialog from 'src/sections/auth/login-dialog';
import TextMaxLine from 'src/components/text-max-line';
import ProductPrice from 'src/sections/store/common/product-price';

import TimeIcon from 'src/assets/icons/TimeIcon';
import FavoriteIcon from 'src/assets/icons/FavoriteIcon';
import FavoriteFilledIcon from 'src/assets/icons/FavoriteFilledIcon';

import {
  Carousel,
  useCarousel,
  CarouselArrowNumberButtons,
} from 'src/components/carousell';

import ProductRating from '../../common/product-rating';


dayjs.extend(relativeTime);

export default function StoreViewGridItem({ product, sx, ...other }) {
  const { t: translate } = useTranslate();
  const theme = useTheme();
  const { currentLang } = useTranslate();
  const paths = getPaths(currentLang.value);

  dayjs.locale(currentLang.value);
  const formattedDuration = dayjs(new Date(product.attributes.created_at)).fromNow();

  const { id, category, url, city, is_favorited, title } = product.attributes;

  const [favorite, setFavorite] = useState(!!is_favorited);

  const getHref = () => {
    if (category === 'services') return `${paths.services.list}/${city}/${url}`;
    if (category === 'activities') return `${paths.activities.list}/${city}/${url}`;
    if (category === 'tours') return `${paths.tours.list}/${city}/${url}`;
    // Excursions have no detail page (and no API): link to the city's tours page instead of a 404.
    if (category === 'excursions') return `${paths.tours.list}/${city}`;
    return `${paths.travel.tour}/${city}/${category}/${url}`;
  };

  const { requireAuth, loginDialogOpen, handleLoginDialogClose } = useAuthDialog();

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
    setFavorite(!!is_favorited);
  }, [is_favorited]);

  return (
    <>
      <Card
        sx={{
          position: 'relative',
          borderRadius: '20px',
          border: '1px solid',
          borderColor: (t) => alpha(t.palette.grey[500], 0.12),
          transition: (t) =>
            t.transitions.create(['box-shadow', 'transform', 'border-color'], {
              duration: t.transitions.duration.shorter,
            }),
          '&:hover': {
            transform: 'translateY(-4px)',
            borderColor: (t) => alpha(t.palette.primary.main, 0.24),
            boxShadow: (t) => `0 16px 32px -4px ${alpha(t.palette.common.black, 0.1)}`,
          },
          ...sx,
        }}
        {...other}
      >
        {/* Top-Left Floating Price Badge */}
        <Box
          sx={{
            position: 'absolute',
            top: 10,
            left: 10,
            zIndex: 9,
            px: 1.25,
            py: 0.5,
            borderRadius: '10px',
            backdropFilter: 'blur(10px)',
            bgcolor: alpha(theme.palette.common.black, 0.72),
            color: 'common.white',
            boxShadow: `0 4px 12px ${alpha(theme.palette.common.black, 0.15)}`,
          }}
        >
          <ProductPrice
            price={product.attributes.price}
            per={product.attributes.per}
            sx={{ typography: 'caption', fontWeight: 700 }}
          />
        </Box>

        {/* Top-Right Glassmorphic Favorite Button */}
        <Tooltip title={favorite ? translate('Remove Favorite') : translate('Add Favorite')}>
          <Box
            sx={{
              position: 'absolute',
              top: 10,
              right: 10,
              zIndex: 9,
              borderRadius: '50%',
              backdropFilter: 'blur(8px)',
              bgcolor: alpha(theme.palette.common.black, 0.35),
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'transform 0.2s ease',
              '&:hover': { transform: 'scale(1.1)' },
            }}
          >
            <Checkbox
              color="error"
              checked={favorite}
              onChange={handleChangeFavorite}
              icon={<FavoriteIcon color="#FFFFFF" />}
              checkedIcon={<FavoriteFilledIcon color="#EF4444" />}
              inputProps={{ 'aria-label': translate('Mark as favorite') }}
              sx={{ p: 0.75 }}
            />
          </Box>
        </Tooltip>

        {/* Image / Carousel */}
        <Box sx={{ position: 'relative', overflow: 'hidden' }}>
          <CarouselBasic1
            data={product.attributes.images}
            category={category}
            title={title}
            url={url}
            city={city}
            paths={paths}
          />
        </Box>

        {/* Card Body Details */}
        <Stack spacing={1} sx={{ p: 2 }}>
          <Stack
            direction="row"
            alignItems="center"
            spacing={0.5}
            sx={{ typography: 'caption', color: 'text.secondary' }}
          >
            <TimeIcon color={theme.palette.text.disabled} width={13} />
            <Box component="span" sx={{ fontWeight: 500 }}>
              {formattedDuration}
            </Box>
          </Stack>

          <Link
            component={RouterLink}
            href={getHref()}
            color="inherit"
            underline="none"
            sx={{
              '&:hover': { color: 'primary.main' },
              transition: 'color 0.2s ease-in-out',
            }}
          >
            <TextMaxLine variant="subtitle2" line={1} sx={{ fontWeight: 700 }}>
              {capitalizeFirstLetter(product.attributes.title)}
            </TextMaxLine>
          </Link>

          <ProductRating
            ratingNumber={product.attributes.averageRating}
            label={`${product.attributes.totalReviews} ${translate('reviews')}`}
          />
        </Stack>
      </Card>

      <LoginDialog open={loginDialogOpen} onClose={handleLoginDialogClose} />
    </>
  );
}

StoreViewGridItem.propTypes = {
  product: PropTypes.shape({
    attributes: PropTypes.shape({
      title: PropTypes.string,
      averageRating: PropTypes.number,
      totalReviews: PropTypes.number,
      picture: PropTypes.string,
      category: PropTypes.string,
      created_at: PropTypes.string,
      images: PropTypes.array.isRequired,
      id: PropTypes.number,
      city: PropTypes.string,
      per: PropTypes.string,
      is_favorited: PropTypes.oneOfType([PropTypes.number, PropTypes.bool]),
      price: PropTypes.number,
      status: PropTypes.string,
      url: PropTypes.string,
    }),
  }).isRequired,
  sx: PropTypes.object,
};

function CarouselBasic1({ data, category, title, url, city, paths }) {
  const carousel = useCarousel({ autoplay: false });

  // Only the first photo is in the page at first; the others are added when the visitor shows
  // interest in this card (hover, touch or swipe). Big stores rendered every photo of every card.
  const [showAllPhotos, setShowAllPhotos] = useState(false);
  const revealPhotos = useCallback(() => setShowAllPhotos(true), []);
  const selectedIndex = carousel.dots.selectedIndex;

  useEffect(() => {
    if (selectedIndex > 0) setShowAllPhotos(true);
  }, [selectedIndex]);

  const getHref = () => {
    if (category === 'services') return `${paths.services.list}/${city}/${url}`;
    if (category === 'activities') return `${paths.activities.list}/${city}/${url}`;
    if (category === 'tours') return `${paths.tours.list}/${city}/${url}`;
    if (category === 'excursions') return `${paths.tours.list}/${city}`;
    return `${paths.travel.tour}/${city}/${category}/${url}`;
  };

  return (
    <Box onPointerEnter={revealPhotos} onTouchStart={revealPhotos} onFocus={revealPhotos}>
      <Carousel carousel={carousel}>
        {data.map((item, index) => (
          <Link key={index} href={getHref()} component={RouterLink} aria-label={title}>
            {index === 0 || showAllPhotos ? (
              <Image
                alt={title}
                src={`${process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL}${item.picturesmall}`}
                ratio="4/3"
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
          bottom: 10,
          right: 10,
          scale: '0.85',
        }}
      />
    </Box>
  );
}

CarouselBasic1.propTypes = {
  data: PropTypes.array.isRequired,
  category: PropTypes.string.isRequired,
  city: PropTypes.string.isRequired,
  title: PropTypes.string.isRequired,
  paths: PropTypes.object.isRequired,
  url: PropTypes.string.isRequired,
};
