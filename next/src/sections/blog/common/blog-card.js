'use client';

import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Avatar from '@mui/material/Avatar';
import Typography from '@mui/material/Typography';
import { alpha, useTheme } from '@mui/material/styles';

import { RouterLink } from 'src/routes/components';

import { fDate } from 'src/utils/format-time';
import { stripHtml } from 'src/utils/listing-seo';

import Image from 'src/components/image';
import Iconify from 'src/components/iconify';
import TextMaxLine from 'src/components/text-max-line';

// ----------------------------------------------------------------------

// Shared helpers and card for the blog index and the "Keep reading" list under an article.

export const postHref = (post) => `/post/${post?.attributes?.url}`;

export const postImage = (post) => `${process.env.NEXT_PUBLIC_IMAGE_BASE_URL}${post?.attributes?.thumb}`;

export const authorImage = (author) =>
  author?.picture ? `${process.env.NEXT_PUBLIC_IMAGE_BASE_URL}/authorimg/${author.picture}` : undefined;

export function readingMinutes(html = '') {
  const words = stripHtml(html).split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

export function postExcerpt(html = '', length = 160) {
  const text = stripHtml(html).replace(/\s+/g, ' ').trim();
  if (text.length <= length) return text;
  return `${text.slice(0, text.lastIndexOf(' ', length))}…`;
}

export function PostMeta({ post, light, sx }) {
  const { attributes } = post;
  return (
    <Stack
      direction="row"
      alignItems="center"
      flexWrap="wrap"
      useFlexGap
      spacing={1}
      sx={{ typography: 'caption', color: light ? 'grey.400' : 'text.secondary', ...sx }}
    >
      {attributes.author?.name && (
        <>
          <Avatar src={authorImage(attributes.author)} alt={attributes.author.name} sx={{ width: 24, height: 24 }} />
          <Box component="span" sx={{ fontWeight: 600, color: light ? 'common.white' : 'text.primary' }}>
            {attributes.author.name}
          </Box>
          <Box component="span" sx={{ opacity: 0.5 }}>·</Box>
        </>
      )}
      <Box component="time" dateTime={attributes.created_at}>
        {fDate(attributes.created_at, undefined, 'en')}
      </Box>
      <Box component="span" sx={{ opacity: 0.5 }}>·</Box>
      <Box component="span">{readingMinutes(attributes.content)} min read</Box>
    </Stack>
  );
}

PostMeta.propTypes = { post: PropTypes.object.isRequired, light: PropTypes.bool, sx: PropTypes.object };

export default function BlogCard({ post, featured = false, headingComponent = 'h2' }) {
  const theme = useTheme();
  const { attributes } = post;
  const tag = Array.isArray(attributes.tag) ? attributes.tag[0] : attributes.tag;

  return (
    <Card
      elevation={0}
      sx={{
        height: '100%',
        borderRadius: 3,
        overflow: 'hidden',
        position: 'relative',
        display: 'flex',
        flexDirection: { xs: 'column', md: featured ? 'row' : 'column' },
        border: `solid 1px ${alpha(theme.palette.grey[500], 0.16)}`,
        transition: theme.transitions.create(['box-shadow', 'transform']),
        '&:hover': {
          transform: 'translateY(-2px)',
          boxShadow: `0 16px 32px -12px ${alpha(theme.palette.common.black, 0.16)}`,
          '& .blog-card-img img': { transform: 'scale(1.04)' },
        },
      }}
    >
      <Box
        className="blog-card-img"
        sx={{
          overflow: 'hidden',
          flexShrink: 0,
          width: { xs: '100%', md: featured ? '56%' : '100%' },
          '& img': { transition: 'transform .4s ease' },
        }}
      >
        <Image
          src={postImage(post)}
          alt={attributes.title}
          ratio={featured ? { xs: '16/9', md: '4/3' } : { xs: '16/9', md: '16/9' }}
          sx={{ display: 'block' }}
          priority={featured}
        />
      </Box>

      <Stack spacing={1.5} sx={{ p: { xs: 2.5, md: featured ? 5 : 3 }, flexGrow: 1, justifyContent: featured ? 'center' : 'flex-start' }}>
        <Stack direction="row" spacing={1} alignItems="center">
          {featured && (
            <Box
              component="span"
              sx={{
                px: 1,
                py: 0.25,
                borderRadius: 1,
                typography: 'caption',
                fontWeight: 700,
                color: 'common.white',
                bgcolor: 'primary.main',
              }}
            >
              Latest
            </Box>
          )}
          {tag && (
            <Typography variant="caption" sx={{ color: 'primary.main', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.6 }}>
              {tag}
            </Typography>
          )}
        </Stack>

        {/* The whole card is clickable through this link (stretched over the card) */}
        <Link
          component={RouterLink}
          href={postHref(post)}
          color="inherit"
          underline="none"
          sx={{ '&::after': { content: '""', position: 'absolute', inset: 0 } }}
        >
          <TextMaxLine
            component={headingComponent}
            line={featured ? 3 : 2}
            sx={{ typography: featured ? { xs: 'h5', md: 'h3' } : 'h6', fontWeight: 800, lineHeight: 1.3 }}
          >
            {attributes.title}
          </TextMaxLine>
        </Link>

        <TextMaxLine line={featured ? 3 : 2} variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.7 }}>
          {postExcerpt(attributes.content, featured ? 240 : 140)}
        </TextMaxLine>

        <Box sx={{ flexGrow: 1 }} />

        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ pt: 1 }}>
          <PostMeta post={post} />
          {featured && (
            <Iconify icon="eva:arrow-forward-fill" width={22} sx={{ color: 'primary.main', display: { xs: 'none', md: 'block' } }} />
          )}
        </Stack>
      </Stack>
    </Card>
  );
}

BlogCard.propTypes = {
  post: PropTypes.object.isRequired,
  featured: PropTypes.bool,
  headingComponent: PropTypes.string,
};
