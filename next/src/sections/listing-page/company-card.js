'use client';

import dayjs from 'dayjs';
import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Avatar from '@mui/material/Avatar';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';

import { paths as getPaths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { useTranslate } from 'src/locales/use-locales';

import Iconify from 'src/components/iconify';

// "Your rental company": who the traveller rents from, with the company's verified status and
// what it means (registered company, documents checked by RENTS.ma), its time on RENTS.ma and
// a link to its page with all its listings.
// start: activities, tours, services (the company runs it, it isn't a rental company)
export default function CompanyCard({ seller, start = false }) {
  const { t, currentLang } = useTranslate();
  const paths = getPaths(currentLang.value);
  if (!seller?.name) return null;

  const since = seller.created_at ? dayjs(seller.created_at).format('YYYY') : null;
  const companyHref = seller.url ? `${paths.eCommerce.stores}/${seller.url}` : null;

  return (
    <Box
      component="section"
      aria-label={t(start ? 'companyCardTitleStart' : 'companyCardTitle')}
      sx={{ mt: { xs: 6, md: 8 }, p: { xs: 2.5, md: 3.5 }, borderRadius: 3, border: (theme) => `1px solid ${theme.palette.divider}`, bgcolor: 'background.paper' }}
    >
      <Typography component="h2" sx={{ fontWeight: 700, fontSize: { xs: 20, md: 24 }, mb: 2.5 }}>{t(start ? 'companyCardTitleStart' : 'companyCardTitle')}</Typography>

      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2.5} alignItems={{ sm: 'center' }}>
        <Stack direction="row" spacing={2} alignItems="center" sx={{ flexGrow: 1, minWidth: 0 }}>
          <Avatar
            src={seller.profile_image ? `${process.env.NEXT_PUBLIC_IMAGE_BASE_URL}${seller.profile_image}` : undefined}
            alt={seller.name}
            sx={{ width: 64, height: 64, border: (theme) => `1px solid ${theme.palette.divider}` }}
          >
            {seller.name.charAt(0).toUpperCase()}
          </Avatar>
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="h6" component="h3" noWrap>{seller.name}</Typography>
            <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap sx={{ mt: 0.5 }}>
              {seller.verified && (
                <Stack direction="row" spacing={0.5} alignItems="center" sx={{ px: 1, py: 0.25, borderRadius: 1, bgcolor: 'rgba(34, 197, 94, 0.12)', color: '#118D57' }}>
                  <Iconify icon="solar:verified-check-bold" width={16} />
                  <Typography variant="caption" sx={{ fontWeight: 700 }}>{t('companyVerified')}</Typography>
                </Stack>
              )}
              {since && <Typography variant="caption" sx={{ color: 'text.secondary' }}>{t('companySince', { year: since })}</Typography>}
            </Stack>
          </Box>
        </Stack>

        {companyHref && (
          <Button component={RouterLink} href={companyHref} variant="outlined" color="inherit" endIcon={<Iconify icon="solar:arrow-right-linear" />} sx={{ flexShrink: 0, borderRadius: 1.5 }}>
            {t('companySeeListings')}
          </Button>
        )}
      </Stack>

      {seller.verified && (
        <Stack direction="row" spacing={1.25} sx={{ mt: 2.5, p: 1.75, borderRadius: 2, bgcolor: 'background.neutral' }}>
          <Iconify icon="solar:shield-check-bold-duotone" width={22} sx={{ color: 'primary.main', flexShrink: 0 }} />
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>{t('companyVerifiedExplain')}</Typography>
        </Stack>
      )}
    </Box>
  );
}

CompanyCard.propTypes = {
  start: PropTypes.bool,
  seller: PropTypes.shape({
    name: PropTypes.string,
    profile_image: PropTypes.string,
    url: PropTypes.string,
    created_at: PropTypes.string,
    verified: PropTypes.bool,
  }),
};
