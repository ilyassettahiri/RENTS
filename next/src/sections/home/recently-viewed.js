'use client';

import { useState, useEffect } from 'react';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';

import { useTranslate } from 'src/locales/use-locales';
import { readRecentlyViewed, clearRecentlyViewed } from 'src/utils/recently-viewed';

import ListingList from 'src/sections/components/listings/list/listings-list';

// Home page row: the listings this visitor opened lately (their browser only, see
// src/utils/recently-viewed.js). Nothing in the server HTML: it appears after the page loads,
// only for visitors who have viewed listings.

export default function RecentlyViewed() {
  const { t } = useTranslate();
  const [items, setItems] = useState([]);

  useEffect(() => {
    setItems(readRecentlyViewed().slice(0, 4));
  }, []);

  if (!items.length) return null;

  return (
    <Box component="section" aria-label={t('recentlyViewedTitle')}>
      <Stack direction="row" alignItems="baseline" justifyContent="space-between" spacing={2} sx={{ mb: 3 }}>
        <Typography component="h2" variant="h3" sx={{ fontSize: { xs: 26, md: 34 }, lineHeight: 1.2 }}>{t('recentlyViewedTitle')}</Typography>
        <Button
          size="small"
          color="inherit"
          onClick={() => {
            clearRecentlyViewed();
            setItems([]);
          }}
          sx={{ color: 'text.secondary', flexShrink: 0 }}
        >
          {t('recentlyViewedClear')}
        </Button>
      </Stack>
      <ListingList compact tours={items} loading={false} />
    </Box>
  );
}
