'use client';

import PropTypes from 'prop-types';
import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';

import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import { alpha, useTheme } from '@mui/material/styles';
import Pagination, { paginationClasses } from '@mui/material/Pagination';

import { RouterLink } from 'src/routes/components';

import CrudService from 'src/services/cruds-service';

import Iconify from 'src/components/iconify';

import BlogCard from './common/blog-card';
import PostItemSkeleton from './travel/post-item-skeleton';

// ----------------------------------------------------------------------

// Blog index (/blog, English only). Redesigned 2026-11-30: dark hero, the newest guide as a large
// card, the others in a grid (they were shown twice before: in the "featured" block and again in
// the list), and a booking call to action. The categories list was removed: its links led to 404.

const PER_PAGE = 12;

export function BlogBookingCta() {
  const theme = useTheme();
  return (
    <Box
      sx={{
        p: { xs: 3.5, md: 6 },
        borderRadius: 4,
        color: 'common.white',
        bgcolor: '#0b0d10',
        backgroundImage: `radial-gradient(ellipse at top right, ${alpha(theme.palette.primary.main, 0.28)} 0%, transparent 55%)`,
        display: 'flex',
        flexDirection: { xs: 'column', md: 'row' },
        alignItems: { md: 'center' },
        gap: 3,
      }}
    >
      <Box sx={{ flexGrow: 1 }}>
        <Typography variant="h4" component="p" sx={{ fontWeight: 800, mb: 1 }}>
          Ready to explore Morocco?
        </Typography>
        <Typography variant="body1" sx={{ color: 'grey.400', maxWidth: 560 }}>
          Book scooters, cars, surfboards and activities from verified, registered local companies.
          Nothing to pay online: you pay the company at pickup.
        </Typography>
      </Box>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ flexShrink: 0 }}>
        <Button
          component={RouterLink}
          href="/en/morocco/motorcycle-rentals"
          variant="contained"
          size="large"
          sx={{ textTransform: 'none', bgcolor: 'common.white', color: '#0b0d10', fontWeight: 700, '&:hover': { bgcolor: 'grey.200' } }}
        >
          Browse rentals
        </Button>
        <Button
          component={RouterLink}
          href="/en/activities"
          variant="outlined"
          size="large"
          sx={{ textTransform: 'none', color: 'common.white', borderColor: alpha(theme.palette.common.white, 0.32) }}
        >
          See activities
        </Button>
      </Stack>
    </Box>
  );
}

export default function BlogView({ blogData: initialBlogData }) {
  const theme = useTheme();
  const [page, setPage] = useState(1);

  const { data: blogData, isLoading } = useQuery({
    queryKey: ['blogs', page],
    queryFn: () => CrudService.getBlogFetsh(page),
    keepPreviousData: true,
    // Page 1 comes from the server, so the cards and links are in the first HTML
    initialData: page === 1 && initialBlogData ? initialBlogData : undefined,
  });

  const articles = useMemo(() => blogData?.data?.articles || [], [blogData]);
  const total = blogData?.data?.total || articles.length;
  const pages = Math.ceil(total / PER_PAGE);

  // Newest first; the newest one is the large card on page 1
  const sorted = useMemo(
    () => [...articles].sort((a, b) => new Date(b.attributes.created_at) - new Date(a.attributes.created_at)),
    [articles]
  );
  const featured = page === 1 ? sorted[0] : null;
  const rest = featured ? sorted.slice(1) : sorted;

  const handlePageChange = (event, value) => {
    setPage(value);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <Box sx={{ pb: { xs: 8, md: 12 } }}>
      {/* Hero */}
      <Box
        sx={{
          pt: { xs: 6, md: 9 },
          pb: { xs: 10, md: 14 },
          px: 2.5,
          textAlign: 'center',
          color: 'common.white',
          bgcolor: '#0b0d10',
          backgroundImage: `radial-gradient(ellipse at top, ${alpha(theme.palette.primary.main, 0.22)} 0%, transparent 60%)`,
        }}
      >
        <Container maxWidth="md">
          <Stack direction="row" spacing={1} justifyContent="center" sx={{ mb: 2.5, typography: 'caption', color: 'grey.500' }}>
            <Link component={RouterLink} href="/en" color="inherit" underline="hover">
              Home
            </Link>
            <Box component="span">/</Box>
            <Box component="span">Blog</Box>
          </Stack>
          <Typography component="h1" variant="h2" sx={{ fontWeight: 800, mb: 2, lineHeight: 1.2, fontSize: { xs: 34, md: 52 } }}>
            RENTS.ma Blog
          </Typography>
          <Typography variant="body1" sx={{ color: 'grey.400', maxWidth: 620, mx: 'auto', lineHeight: 1.75, mb: 3.5 }}>
            Surf, scooter and travel guides for Taghazout, Tamraght, Agadir and the rest of Morocco,
            written by people who live and ride here.
          </Typography>
          <Stack direction="row" flexWrap="wrap" justifyContent="center" useFlexGap spacing={1}>
            {[
              { icon: 'solar:notebook-bold-duotone', label: `${total} ${total === 1 ? 'guide' : 'guides'}` },
              { icon: 'solar:map-point-bold-duotone', label: 'Written locally in Morocco' },
              { icon: 'solar:shield-check-bold-duotone', label: 'Verified companies only' },
            ].map((item) => (
              <Chip
                key={item.label}
                icon={<Iconify icon={item.icon} width={16} />}
                label={item.label}
                size="small"
                sx={{
                  height: 30,
                  px: 0.5,
                  color: 'grey.300',
                  bgcolor: alpha(theme.palette.common.white, 0.06),
                  border: `solid 1px ${alpha(theme.palette.common.white, 0.1)}`,
                  '& .MuiChip-icon': { color: 'primary.light' },
                }}
              />
            ))}
          </Stack>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ mt: { xs: -6, md: -9 }, position: 'relative' }}>
        {featured && (
          <Box sx={{ mb: { xs: 4, md: 6 } }}>
            <BlogCard post={featured} featured />
          </Box>
        )}

        {(isLoading || rest.length > 0) && (
          <>
            <Typography variant="h4" component="h2" sx={{ fontWeight: 800, mb: 3 }}>
              {page === 1 ? 'More guides' : `Guides · page ${page}`}
            </Typography>
            <Box
              sx={{
                display: 'grid',
                gap: { xs: 3, md: 4 },
                gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' },
              }}
            >
              {isLoading
                ? Array.from({ length: 6 }).map((_, index) => <PostItemSkeleton key={index} />)
                : rest.map((post) => <BlogCard key={post.id} post={post} headingComponent="h3" />)}
            </Box>
          </>
        )}

        {pages > 1 && (
          <Pagination
            count={pages}
            page={page}
            onChange={handlePageChange}
            color="primary"
            sx={{ pt: { xs: 6, md: 8 }, [`& .${paginationClasses.ul}`]: { justifyContent: 'center' } }}
          />
        )}

        <Box sx={{ mt: { xs: 8, md: 12 } }}>
          <BlogBookingCta />
        </Box>
      </Container>
    </Box>
  );
}

BlogView.propTypes = {
  blogData: PropTypes.object,
};
