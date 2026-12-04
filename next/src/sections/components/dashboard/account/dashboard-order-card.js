'use client';

import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import CardActionArea from '@mui/material/CardActionArea';

import { paths as getPaths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';
import { useTranslate } from 'src/locales/use-locales';
import { formatMad } from 'src/utils/price-display';
import { fDate } from 'src/utils/format-time';

import Iconify from 'src/components/iconify';

import { STATUS_COLOR, statusKey } from './dashboard-orders-table-row';

// ----------------------------------------------------------------------

// One booking on phones. The 8-column table (800px wide) showed only the ID, title, price and half
// the status on a phone: the dates and the way to open the booking were off screen.
export default function DashboardOrderCard({ row }) {
  const { t, currentLang } = useTranslate();
  const lang = currentLang.value;
  const paths = getPaths(lang);
  const imageBase = process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL || '';

  return (
    <Card variant="outlined" sx={{ borderRadius: 2 }}>
      <CardActionArea component={RouterLink} href={`${paths.eCommerce.reservation}/${row.id}`} sx={{ p: 1.5 }}>
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Box
            sx={{
              width: 64,
              height: 64,
              flexShrink: 0,
              borderRadius: 1.5,
              overflow: 'hidden',
              bgcolor: 'background.neutral',
            }}
          >
            {row.picture && (
              <Box
                component="img"
                src={`${imageBase}${row.picture}`}
                alt=""
                loading="lazy"
                sx={{ width: 1, height: 1, objectFit: 'cover' }}
              />
            )}
          </Box>

          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Stack direction="row" alignItems="baseline" spacing={1}>
              <Typography variant="subtitle2" noWrap sx={{ flex: 1, minWidth: 0 }}>
                {row.title}
              </Typography>
              <Typography variant="subtitle2" sx={{ whiteSpace: 'nowrap' }}>
                {formatMad(row.total || 0, lang, row.currency || 'MAD')}
              </Typography>
            </Stack>
            <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
              {fDate(row.reservationstart, undefined, lang)} → {fDate(row.reservationsend, undefined, lang)}
            </Typography>
            <Chip
              size="small"
              variant="soft"
              color={STATUS_COLOR[(row.status || '').toLowerCase()] || 'default'}
              label={t(statusKey(row.status))}
              sx={{ mt: 0.75 }}
            />
          </Box>

          <Iconify icon="eva:arrow-ios-forward-fill" sx={{ color: 'text.disabled', flexShrink: 0 }} />
        </Stack>
        <Typography variant="caption" sx={{ color: 'text.disabled', display: 'block', mt: 1 }}>
          {t('Booking #{{id}}', { id: row.id })}
        </Typography>
      </CardActionArea>
    </Card>
  );
}

DashboardOrderCard.propTypes = {
  row: PropTypes.object,
};
