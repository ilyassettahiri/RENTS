'use client';

import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import { alpha, useTheme } from '@mui/material/styles';

import { RouterLink } from 'src/routes/components';

import { SITE_URL } from 'src/utils/listing-seo';

import Image from 'src/components/image';
import Iconify from 'src/components/iconify';
import Markdown from 'src/components/markdown';

import PostTags from './common/post-tags';
import PostAuthor from './common/post-author';
import { BlogBookingCta } from './blog-view';
import ArticleRentalCta from './common/article-rental-cta';
import PostSocialsShare from './common/post-socials-share';
import BlogCard, { PostMeta, postImage } from './common/blog-card';

// ----------------------------------------------------------------------

// Article page (/post/[url], English only). Redesigned 2026-11-30: breadcrumb, author, date and
// reading time, the cover image (it was not shown at all), a narrower text column that is easier
// to read, share buttons that work, an "about the author" box and the next guides as cards.

// Images pasted in articles had no alt text and loaded eagerly: give them the article title as
// alt (escaped) and lazy loading, unless the author set their own.
function withImageDefaults(content = '', title = '') {
  const alt = String(title).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  return String(content).replace(/<img\b([^>]*)>/gi, (tag, attrs) => {
    let extra = '';
    if (!/\salt\s*=/i.test(attrs)) extra += ` alt="${alt}"`;
    if (!/\sloading\s*=/i.test(attrs)) extra += ' loading="lazy" decoding="async"';
    return `<img${extra}${attrs}>`;
  });
}

export default function ArticleView({ params, articleData }) {
  const theme = useTheme();
  const { article, recentarticles: recentArticles = [] } = articleData.data;
  const { attributes } = article;
  const tags = Array.isArray(attributes.tag) ? attributes.tag : [attributes.tag].filter(Boolean);
  const shareUrl = `${SITE_URL}/post/${attributes.url || params.url}`;
  const related = recentArticles.filter((post) => post.id !== article.id).slice(0, 3);

  return (
    <Box sx={{ pb: { xs: 8, md: 12 } }}>
      {/* Header */}
      <Container maxWidth="md" sx={{ pt: { xs: 4, md: 7 }, pb: { xs: 3, md: 5 }, textAlign: 'center' }}>
        <Stack
          direction="row"
          spacing={1}
          justifyContent="center"
          alignItems="center"
          sx={{ mb: 2.5, typography: 'caption', color: 'text.disabled' }}
        >
          <Link component={RouterLink} href="/en" color="inherit" underline="hover">
            Home
          </Link>
          <Box component="span">/</Box>
          <Link component={RouterLink} href="/blog" color="inherit" underline="hover">
            Blog
          </Link>
          {tags[0] && (
            <>
              <Box component="span">/</Box>
              <Box component="span" sx={{ color: 'primary.main', fontWeight: 600 }}>
                {tags[0]}
              </Box>
            </>
          )}
        </Stack>

        <Typography
          component="h1"
          sx={{
            fontWeight: 800,
            lineHeight: 1.2,
            letterSpacing: '-0.02em',
            fontSize: { xs: 30, sm: 38, md: 48 },
            mb: 3,
          }}
        >
          {attributes.title}
        </Typography>

        <PostMeta post={article} sx={{ justifyContent: 'center', typography: 'body2' }} />
      </Container>

      {/* Cover image */}
      {attributes.thumb && (
        <Container maxWidth="lg" sx={{ mb: { xs: 4, md: 7 } }}>
          <Box sx={{ borderRadius: { xs: 2, md: 4 }, overflow: 'hidden' }}>
            <Image
              src={postImage(article)}
              alt={attributes.title}
              ratio={{ xs: '4/3', md: '21/9' }}
              priority
            />
          </Box>
        </Container>
      )}

      {/* Text, with the share buttons beside it on large screens */}
      <Container maxWidth="lg">
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: '1fr minmax(0, 760px) 1fr' },
            columnGap: 6,
          }}
        >
          <Box sx={{ display: { xs: 'none', lg: 'block' } }}>
            <Box sx={{ position: 'sticky', top: 120, display: 'flex', justifyContent: 'flex-end' }}>
              <PostSocialsShare url={shareUrl} title={attributes.title} direction="column" />
            </Box>
          </Box>

          <Box sx={{ minWidth: 0, maxWidth: 760, mx: 'auto', width: '100%' }}>
            <Markdown
              content={withImageDefaults(attributes.content, attributes.title)}
              sx={{
                color: 'text.primary',
                '& p': { fontSize: { xs: 16, md: 18 }, lineHeight: 1.85, mt: 0, mb: 3, color: alpha(theme.palette.text.primary, 0.86) },
                '& p:empty': { display: 'none' },
                '& h2': { fontSize: { xs: 24, md: 30 }, lineHeight: 1.3, fontWeight: 800, mt: 6, mb: 2.5, scrollMarginTop: 96 },
                '& h3': { fontSize: { xs: 20, md: 24 }, lineHeight: 1.35, fontWeight: 800, mt: 5, mb: 2 },
                '& h4, & h5, & h6': { fontSize: { xs: 18, md: 20 }, lineHeight: 1.4, fontWeight: 700, mt: 4, mb: 1.5 },
                '& ul, & ol': { pl: 3, mb: 3 },
                '& li': { fontSize: { xs: 16, md: 18 }, lineHeight: 1.8, mb: 1.5 },
                '& li p': { mb: 1 },
                '& strong': { color: 'text.primary' },
                '& img': { borderRadius: 2, maxWidth: '100%', height: 'auto', my: 2 },
                '& a': { fontWeight: 600, textDecoration: 'underline', textUnderlineOffset: '3px' },
              }}
            />

            <ArticleRentalCta title={attributes.title} tags={tags} />

            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              justifyContent="space-between"
              alignItems={{ sm: 'center' }}
              spacing={2.5}
              sx={{ py: 3, borderTop: `solid 1px ${theme.palette.divider}`, borderBottom: `solid 1px ${theme.palette.divider}`, mb: 5 }}
            >
              {tags.length > 0 ? <PostTags tags={tags} /> : <span />}
              <PostSocialsShare url={shareUrl} title={attributes.title} />
            </Stack>

            <PostAuthor author={attributes.author} />
          </Box>
        </Box>

        {/* Next guides */}
        {related.length > 0 && (
          <Box sx={{ mt: { xs: 8, md: 12 } }}>
            <Stack direction="row" alignItems="flex-end" justifyContent="space-between" sx={{ mb: 3 }}>
              <Typography variant="h4" component="h2" sx={{ fontWeight: 800 }}>
                Keep reading
              </Typography>
              <Button
                component={RouterLink}
                href="/blog"
                color="inherit"
                endIcon={<Iconify icon="eva:arrow-forward-fill" />}
                sx={{ textTransform: 'none' }}
              >
                All guides
              </Button>
            </Stack>
            <Box
              sx={{
                display: 'grid',
                gap: { xs: 3, md: 4 },
                gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' },
              }}
            >
              {related.map((post) => (
                <BlogCard key={post.id} post={post} headingComponent="h3" />
              ))}
            </Box>
          </Box>
        )}

        <Box sx={{ mt: { xs: 8, md: 12 } }}>
          <BlogBookingCta />
        </Box>
      </Container>
    </Box>
  );
}

ArticleView.propTypes = {
  params: PropTypes.shape({
    url: PropTypes.string.isRequired,
  }).isRequired,
  articleData: PropTypes.object,
};
