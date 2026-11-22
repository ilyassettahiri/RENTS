'use client';

import dynamic from 'next/dynamic';
import { useState, useCallback, useEffect } from 'react';
import PropTypes from 'prop-types';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import 'dayjs/locale/en';
import 'dayjs/locale/fr';

import { useTranslate } from 'src/locales/use-locales';
import { alpha, useTheme } from '@mui/material/styles';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Checkbox from '@mui/material/Checkbox';
import Tooltip from '@mui/material/Tooltip';

import { capitalizeFirstLetter } from 'src/utils/format-time';
import { paths as getPaths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';
import Image from 'src/components/image';
import useAuthDialog from 'src/hooks/use-authdialog';
import CrudService from 'src/services/cruds-service';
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

// Loaded when it opens (it brought the sign-in form code into every page load).
const LoginDialog = dynamic(() => import('src/sections/auth/login-dialog'), { ssr: false });


dayjs.extend(relativeTime);

export default function StoreViewListItem({ product, ...other }) {
  const { t: translate } = useTranslate();
  const theme = useTheme();
  const { currentLang } = useTranslate();
  const paths = getPaths(currentLang.value);

  // Language set on this date only: the global dayjs.locale() leaked into other pages' dates.
  const formattedDuration = dayjs(new Date(product.attributes.created_at))
    .locale(currentLang.value)
    .fromNow();

  const { id, category, url, is_favorited, city, title } = product.attributes;

  const [favorite, setFavorite] = useState(!!is_favorited);

  const getHref = () => {
    if (category === 'services') {
      return `${paths.services.list}/${city}/${url}`;
    }
    if (category === 'activities') {
      return `${paths.activities.list}/${city}/${url}`;
    }
    if (category === 'tours') {
      return `${paths.tours.list}/${city}/${url}`;
    }
    if (category === 'excursions') {
      // Excursions have no detail page (and no API): link to the city's tours page instead of a 404.
      return `${paths.tours.list}/${city}`;
    }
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
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          p: 1.5,
          borderRadius: '20px',
          border: '1px solid',
          borderColor: (t) => alpha(t.palette.grey[500], 0.12),
          transition: (t) =>
            t.transitions.create(['box-shadow', 'transform', 'border-color'], {
              duration: t.transitions.duration.shorter,
            }),
          '&:hover': {
            transform: 'translateY(-2px)',
            borderColor: (t) => alpha(t.palette.primary.main, 0.24),
            boxShadow: (t) => `0 12px 28px -4px ${alpha(t.palette.common.black, 0.08)}`,
          },
        }}
        {...other}
      >
        {/* Image / Carousel Box */}
        <Box
          sx={{
            position: 'relative',
            width: { xs: '100%', sm: 220 },
            height: { xs: 200, sm: 160 },
            flexShrink: 0,
            borderRadius: '14px',
            overflow: 'hidden',
            bgcolor: 'background.neutral',
          }}
        >
          {/* Glassmorphic Favorite Button */}
          <Tooltip title={favorite ? translate('Remove Favorite') : translate('Add Favorite')}>
            <Box
              sx={{
                position: 'absolute',
                top: 8,
                left: 8,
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

          <CarouselBasic1
            data={product.attributes.images}
            category={category}
            title={title}
            url={url}
            city={city}
            paths={paths}
          />
        </Box>

        {/* Content Details */}
        <Stack
          spacing={1.25}
          justifyContent="center"
          sx={{
            p: { xs: 1.5, sm: 1.5 },
            pl: { sm: 2.5 },
            flexGrow: 1,
            minWidth: 0,
          }}
        >
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 1,
            }}
          >
            <ProductPrice
              price={product.attributes.price}
              per={product.attributes.per}
              category={product.attributes.category}
              sx={{ typography: 'subtitle1', fontWeight: 800, color: 'primary.main' }}
            />

            <Stack
              direction="row"
              alignItems="center"
              spacing={0.5}
              sx={{ typography: 'caption', color: 'text.secondary', fontWeight: 500 }}
            >
              <TimeIcon color={theme.palette.text.disabled} width={13} />
              <Box component="span">{formattedDuration}</Box>
            </Stack>
          </Box>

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
            <TextMaxLine
              variant="h6"
              line={2}
              sx={{ fontWeight: 700, letterSpacing: -0.2 }}
            >
              {capitalizeFirstLetter(product.attributes.title)}
            </TextMaxLine>
          </Link>

          {Number(product.attributes.totalReviews) > 0 && (
            <ProductRating
              ratingNumber={product.attributes.averageRating}
              label={`${product.attributes.totalReviews} ${translate('reviews')}`}
            />
          )}
        </Stack>
      </Card>

      {loginDialogOpen && <LoginDialog open onClose={handleLoginDialogClose} />}
    </>
  );
}

StoreViewListItem.propTypes = {
  product: PropTypes.shape({
    attributes: PropTypes.shape({
      status: PropTypes.string,
      picture: PropTypes.string,
      category: PropTypes.string,
      title: PropTypes.string,
      averageRating: PropTypes.number,
      totalReviews: PropTypes.number,
      created_at: PropTypes.string,
      price: PropTypes.number,
      per: PropTypes.string,
      is_favorited: PropTypes.oneOfType([PropTypes.number, PropTypes.bool]),
      images: PropTypes.array.isRequired,
      id: PropTypes.number,
      city: PropTypes.string,
      type: PropTypes.string,
      url: PropTypes.string,
    }),
  }),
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
                ratio="1/1"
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
  city: PropTypes.string.isRequired,
  category: PropTypes.string.isRequired,
  title: PropTypes.string.isRequired,
  paths: PropTypes.object.isRequired,
  url: PropTypes.string.isRequired,
};
