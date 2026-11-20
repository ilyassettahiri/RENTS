'use client';

import PropTypes from 'prop-types';
import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { alpha } from '@mui/material/styles';

import { useTranslate } from 'src/locales/use-locales';
import { paths as getPaths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';
import { capitalizeFirstLetter } from 'src/utils/format-time';

import Image from 'src/components/image';
import TextMaxLine from 'src/components/text-max-line';

import ProductPrice from '../../common/product-price';
import ProductRating from '../../common/product-rating';

// ----------------------------------------------------------------------

const BASE_URL = process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL || '';

export default function StoreItemBestSellers({ product, ...other }) {
  const { t, currentLang } = useTranslate();
  const paths = getPaths(currentLang.value);

  const productTitle = product?.title ? capitalizeFirstLetter(product.title) : 'Listing';
  const categoryName = product?.category ? capitalizeFirstLetter(product.category) : '';

  return (
    <Link
      component={RouterLink}
      href={`${paths.travel.tour}/${product.city}/${product.category}/${product.url}`}
      color="inherit"
      underline="none"
      sx={{ display: 'block' }}
    >
      <Stack
        direction="row"
        spacing={2}
        alignItems="center"
        sx={{
          p: 1.5,
          borderRadius: 2.5,
          bgcolor: 'background.paper',
          border: (theme) => `1px solid ${alpha(theme.palette.grey[500], 0.12)}`,
          transition: 'all 0.2s ease-in-out',
          '&:hover': {
            borderColor: (theme) => alpha(theme.palette.primary.main, 0.3),
            boxShadow: (theme) => `0 8px 24px ${alpha(theme.palette.common.black, 0.08)}`,
            transform: 'translateY(-3px)',
            '& .product-img': {
              transform: 'scale(1.05)',
            },
          },
        }}
        {...other}
      >
        {/* Thumbnail Image Box */}
        <Box
          sx={{
            width: 84,
            height: 84,
            flexShrink: 0,
            borderRadius: 2,
            overflow: 'hidden',
            bgcolor: 'background.neutral',
            position: 'relative',
          }}
        >
          <Image
            className="product-img"
            src={`${BASE_URL}${product.picture}`}
            alt={`${productTitle} - ${categoryName} for rent in ${product.city} - RENTS.ma`}
            sx={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              transition: 'transform 0.3s ease-in-out',
            }}
          />
        </Box>

        {/* Content Section */}
        <Stack spacing={0.5} sx={{ minWidth: 0, flexGrow: 1 }}>
          {categoryName && (
            <Typography
              variant="caption"
              sx={{
                color: 'primary.main',
                fontWeight: 700,
                fontSize: '0.675rem',
                textTransform: 'uppercase',
                letterSpacing: 0.5,
              }}
            >
              {/* "Motorcycles" -> "Motos" on French pages (was the raw English key) */}
              {t(categoryName)}
            </Typography>
          )}

          <TextMaxLine
            variant="subtitle2"
            line={1}
            sx={{
              fontWeight: 700,
              color: 'text.primary',
              fontSize: '0.9rem',
              lineHeight: 1.3,
            }}
          >
            {productTitle}
          </TextMaxLine>

          {/* Rating: five empty stars and "(0)" read as a bad rating; unrated listings say "New" */}
          {Number(product.totalReviews) > 0 ? (
            <ProductRating
              ratingNumber={product.averageRating || product.ratingNumber || 0}
              label={`(${product.totalReviews})`}
            />
          ) : (
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>
              {t('New')}
            </Typography>
          )}

          {/* Price */}
          <Box sx={{ pt: 0.25 }}>
            <ProductPrice
              price={product.price}
              per={product.per}
              priceSale={product.priceSale}
              sx={{ typography: 'subtitle2', fontWeight: 800 }}
            />
          </Box>
        </Stack>
      </Stack>
    </Link>
  );
}

StoreItemBestSellers.propTypes = {
  product: PropTypes.shape({
    picture: PropTypes.string,
    title: PropTypes.string,
    price: PropTypes.number,
    priceSale: PropTypes.number,
    sold: PropTypes.number,
    ratingNumber: PropTypes.number,
    averageRating: PropTypes.number,
    totalReviews: PropTypes.number,
    category: PropTypes.string,
    city: PropTypes.string,
    per: PropTypes.string,
    url: PropTypes.string,
  }).isRequired,
};
