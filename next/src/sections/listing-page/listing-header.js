'use client';

import 'dayjs/locale/en';
import 'dayjs/locale/fr';
import dayjs from 'dayjs';
import dynamic from 'next/dynamic';
import PropTypes from 'prop-types';
import { useState, useEffect, useCallback } from 'react';
import relativeTime from 'dayjs/plugin/relativeTime';

import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Avatar from '@mui/material/Avatar';
import Divider from '@mui/material/Divider';
import Popover from '@mui/material/Popover';
import Tooltip from '@mui/material/Tooltip';
import Checkbox from '@mui/material/Checkbox';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import { alpha, styled } from '@mui/material/styles';
import CardActionArea from '@mui/material/CardActionArea';

import { useRouter } from 'src/routes/hooks';
import { RouterLink } from 'src/routes/components';
import { paths as getPaths } from 'src/routes/paths';

import useAuthDialog from 'src/hooks/use-authdialog';

import { trackEvent } from 'src/utils/analytics';
import { fShortenNumber } from 'src/utils/format-number';
import { unitKey, formatMad, priceUnit } from 'src/utils/price-display';
import { capitalizeFirstLetter } from 'src/utils/format-time';
import { waLink, hasPhone, chosenListingDates } from 'src/utils/whatsapp';

import StoreIcon from 'src/assets/icons/StoreIcon';
import PhoneIcon from 'src/assets/icons/PhoneIcon';
import { useFavorite } from 'src/context/favorites';
import { useTranslate } from 'src/locales/use-locales';
import LocationIcon from 'src/assets/icons/LocationIcon';
import WhatsappIcon from 'src/assets/icons/WhatsappIcon';
import FavoriteIcon from 'src/assets/icons/FavoriteIcon';
import StarFilledIcon from 'src/assets/icons/StarFilledIcon';
import FavoriteFilledIcon from 'src/assets/icons/FavoriteFilledIcon';

import TextMaxLine from 'src/components/text-max-line';
import BundleIcon from 'src/components/iconify/bundle-icon';

import Verified from 'src/sections/components/listings/list/verified';

// Loaded when it opens (it brought the sign-in form code into every page load).
const LoginDialog = dynamic(() => import('src/sections/auth/login-dialog'), { ssr: false });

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
    saves,
    id,
    price,
    per,
    currency,
  } = attributes;

  const {
    name,
    profile_image,
    id: sellerId,
    url: sellerUrl,
    created_at: sellerCreated_at,
    verified: sellerVerified,
  } = seller;

  const { favorite, toggle: toggleFavorite } = useFavorite('listing', id, category, is_favorited);
  const [opencall, setOpencall] = useState(null);

  // Phones: while the booking box is on screen, its own "Book" button is right there, so the
  // sticky bar's "Book" is hidden (two "Book" buttons showed at once, one over the other).
  const [bookingFormInView, setBookingFormInView] = useState(false);
  useEffect(() => {
    const form = document.getElementById('booking-form');
    if (!form || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(([entry]) => setBookingFormInView(entry.isIntersecting), {
      threshold: 0.2,
    });
    observer.observe(form);
    return () => observer.disconnect();
  }, []);

  const { t, currentLang } = useTranslate();
  const paths = getPaths(currentLang.value);
  const router = useRouter();
  const { requireAuth, loginDialogOpen, handleLoginDialogClose } = useAuthDialog();

  // Only the year is needed (same in every language). dayjs.locale() changed the language for the
  // whole server process, so pages rendered next (e.g. English blog posts) showed French dates.
  const year = dayjs(sellerCreated_at || created_at).format('YYYY');

  const handleOpenCall = useCallback((event) => {
    setOpencall(event.currentTarget);
  }, []);

  const handleCloseCall = useCallback(() => {
    setOpencall(null);
  }, []);

  const getHref = () => {
    if (category === 'services') return `${paths.services.list}/${city}/${url}`;
    if (category === 'activities') return `${paths.activities.list}/${city}/${url}`;
    if (category === 'tours') return `${paths.tours.list}/${city}/${url}`;
    // Excursions have no detail page (and no API): link to the city's tours page instead of a 404.
    if (category === 'excursions') return `${paths.tours.list}/${city}`;
    return `${paths.travel.tour}/${city}/${category}/${url}`;
  };

  // Travellers send rentals to the friends they travel with: native share sheet on phones,
  // copy the link elsewhere.
  const [linkCopied, setLinkCopied] = useState(false);
  const handleShare = useCallback(async () => {
    const shareUrl = window.location.href.split('#')[0];
    if (navigator.share) {
      try {
        await navigator.share({ title, url: shareUrl });
      } catch (err) {
        // closed by the visitor
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 2000);
    } catch (err) {
      window.prompt(t('Copy this link'), shareUrl);
    }
  }, [title, t]);

  const handleChangeFavorite = useCallback(() => requireAuth(toggleFavorite), [requireAuth, toggleFavorite]);


  return (
    <Stack spacing={3} sx={{ pb: 1 }}>
      {/* Listing Title */}
      <Typography
        variant="h1"
        component="h1"
        sx={{
          fontWeight: 800,
          // Was 1.8: two-line titles had a wide gap (theme line heights tightened 2026-12-01)
          lineHeight: 1.35,
          py: 2,
          textAlign: { xs: 'left', md: 'left' },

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
              px: 2,
              py: 1.7,
              borderRadius: '20px',
              bgcolor: (theme) => alpha(theme.palette.primary.main, 0.03),
            }}
          >
            <LocationIcon width={18} height={18} />
            <Typography variant="caption" sx={{ fontWeight: 500 }}>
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
              bgcolor: (theme) => alpha(theme.palette.primary.main, 0.03),
            }}
          >

              {/* No reviews yet: "New" (a "0.0 (0 Reviews)" chip read like a terrible score) */}
              {Number(total_reviews) > 0 ? (
                <Stack direction="row" alignItems="center" spacing={0.5}>
                  <StarFilledIcon color="#FFAB00" width={18} height={18} />
                  <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                    {Number(average_rating || 0).toFixed(1)}
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 500 }}>
                    ({fShortenNumber(total_reviews)} {t('Reviews')})
                  </Typography>
                </Stack>
              ) : (
                <Stack direction="row" alignItems="center" spacing={0.5}>
                  <StarFilledIcon color="#FFAB00" width={18} height={18} />
                  <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                    {t('New')}
                  </Typography>
                </Stack>
              )}

          </Stack>

          {/* Social proof: travellers who saved it (verified travellers only, see the API) */}
          {Number(saves) >= 2 && (
            <Stack
              direction="row"
              alignItems="center"
              spacing={0.5}
              sx={{
                px: 1.5,
                py: 0.75,
                borderRadius: '20px',
                bgcolor: (theme) => alpha(theme.palette.error.main, 0.06),
              }}
            >
              <BundleIcon icon="solar:heart-bold" size={16} style={{ color: '#FF5630' }} />
              <Typography variant="caption" sx={{ fontWeight: 600 }}>
                {t('savedByCount', { count: Number(saves) })}
              </Typography>
            </Stack>
          )}
        </Stack>

        <Stack direction="row" spacing={1} sx={{ flexShrink: 0 }}>
        {/* Share Button */}
        <Tooltip title={linkCopied ? t('Link copied') : t('Share')} open={linkCopied || undefined}>
          <IconButton
            onClick={handleShare}
            aria-label={t('Share')}
            sx={{
              width: 40,
              height: 40,
              '&::after': { content: '""', position: 'absolute', inset: -3 },
              border: (theme) => `1px solid ${alpha(theme.palette.grey[500], 0.2)}`,
              bgcolor: 'background.paper',
              color: 'text.primary',
            }}
          >
            <BundleIcon icon="solar:share-bold-duotone" size={20} />
          </IconButton>
        </Tooltip>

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
            inputProps={{ 'aria-label': t('Mark as favorite') }}
            // Fills its 40px circle (taps on the circle's edge missed the 28px checkbox), 44px area
            sx={{ p: 0.5, width: 1, height: 1, borderRadius: '50%', '&::after': { content: '""', position: 'absolute', inset: -3 } }}
          />
        </Box>
        </Stack>
      </Stack>

      <Divider sx={{ borderStyle: 'dashed', my: 3 }} />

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
            // Store logo next to the store name: decorative (it repeated the listing title)
            alt=""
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
              {sellerVerified && <Verified />}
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
            // Nothing left in the bar when "Book" is hidden and there is no phone to call
            display: { xs: bookingFormInView && !hasPhone(phone) ? 'none' : 'flex', md: 'flex' },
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
          {/* Book (phones): the booking box is far up the page once the guest reads the details;
              the sticky bar only offered Call and Live Chat */}
          <StyledActionButton
            onClick={() => document.getElementById('booking-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
            sx={{
              display: { xs: bookingFormInView ? 'none' : 'inline-flex', md: 'none' },
              flex: 1,
              minWidth: 0, // a long price is cut with "…" instead of pushing WhatsApp off screen
              bgcolor: 'primary.main',
              color: '#FFFFFF',
              '&:hover': { bgcolor: 'primary.dark' },
            }}
          >
            {/* With the price under it: on phones the price is in the booking box far down the
                page, so it was not seen before scrolling */}
            <Stack alignItems="center" sx={{ lineHeight: 1.2, minWidth: 0, maxWidth: 1 }}>
              <Typography variant="button" sx={{ lineHeight: 1.3 }}>{t('Book')}</Typography>
              {Number(price) > 0 && (
                <Typography variant="caption" sx={{ lineHeight: 1.2, opacity: 0.9, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 1 }}>
                  {`${formatMad(price, currentLang.value, currency)} / ${priceUnit(t(unitKey(per, category)))}`}
                </Typography>
              )}
            </Stack>
          </StyledActionButton>

          {/* Call Button */}
          {hasPhone(phone) && (
            <StyledActionButton
              onClick={handleOpenCall}
              aria-label={t('Call') || 'Call'}
              sx={{
                // icon only on phones, so Book / Call / WhatsApp fit on one line
                flex: { xs: '0 0 56px', sm: 'initial' },
                minWidth: { xs: 56, sm: 120 },
                bgcolor: (theme) => alpha(theme.palette.primary.main, 0.03),
                color: 'primary.main',
                border: (theme) => `1px solid ${alpha(theme.palette.primary.main, 0.2)}`,
                '&:hover': {
                  bgcolor: (theme) => alpha(theme.palette.primary.main, 0.15),
                },
              }}
            >
              <PhoneIcon width={20} />
              <Typography variant="button" sx={{ display: { xs: 'none', sm: 'inline' } }}>{t('Call') || 'Call'}</Typography>
            </StyledActionButton>
          )}

          {/* WhatsApp Button */}
          {/* A real link (was window.open in a click handler): long-press / open in new tab work,
              and mobile browsers don't block it as a popup. Labelled "WhatsApp" (was "Live Chat" /
              "Discuter", which read like an on-site chat). */}
          {hasPhone(phone) && (
            <StyledActionButton
              component="a"
              href={waLink({ phone, lang: currentLang.value, kind: 'listing', name: title, url: `https://rents.ma${getHref()}` })}
              // Adds the dates chosen in the booking box at the moment of the tap
              onClick={(event) => {
                trackEvent('contact_whatsapp', { place: 'listing', page_path: window.location.pathname });
                const dates = chosenListingDates(window.location.pathname);
                if (dates) {
                  event.currentTarget.href = waLink({
                    phone,
                    lang: currentLang.value,
                    kind: 'listing',
                    name: title,
                    url: `https://rents.ma${getHref()}`,
                    dates,
                  });
                }
              }}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t('Contact the company on WhatsApp')}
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
              <Typography variant="button">WhatsApp</Typography>
            </StyledActionButton>
          )}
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
          onClick={() => trackEvent('contact_call', { place: 'listing', page_path: window.location.pathname })}
          sx={{
            bgcolor: (theme) => alpha(theme.palette.primary.main, 0.03),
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

      {loginDialogOpen && <LoginDialog open onClose={handleLoginDialogClose} />}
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
      saves: PropTypes.number,
      price: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
      per: PropTypes.string,
      currency: PropTypes.string,
      created_at: PropTypes.string.isRequired,
      average_rating: PropTypes.number.isRequired,
      total_reviews: PropTypes.number.isRequired,
    }).isRequired,
  }).isRequired,
  seller: PropTypes.shape({
    profile_image: PropTypes.string,
    verified: PropTypes.bool,
    name: PropTypes.string,
    id: PropTypes.number,
    sellerId: PropTypes.number,
    sellerUrl: PropTypes.string,
    url: PropTypes.string,
    created_at: PropTypes.string,
    sellerCreated_at: PropTypes.string,
  }).isRequired,
};
