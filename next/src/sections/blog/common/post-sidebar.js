import PropTypes from 'prop-types';
import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Avatar from '@mui/material/Avatar';
import TextField from '@mui/material/TextField';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import InputAdornment from '@mui/material/InputAdornment';
import { useResponsive } from 'src/hooks/use-responsive';
import Iconify from 'src/components/iconify';
import PostItemMobile from './post-item-mobile';

export default function PostSidebar({
  author,
  categories,
  popularTags,
  recentPosts,
  sx,
  ...other
}) {
  const mdUp = useResponsive('up', 'md');

  const renderAuthor = author && (
    <Stack spacing={2} direction="row" sx={{ mb: { md: 5 } }}>
      <Avatar src={author.avatarUrl} sx={{ width: 64, height: 64 }} />
      <Stack>
        <Typography variant="h5">{author.name}</Typography>
        <Typography variant="body2" sx={{ mt: 0.5, mb: 2, color: 'text.secondary' }}>
          {author.role}
        </Typography>
                  <Stack direction="row" alignItems="center">
                    <a href="https://www.facebook.com/profile.php?id=61556972157814" target="_blank" rel="noopener noreferrer">
                      <IconButton color="primary" aria-label="facebook icon">
                        <Iconify icon="mdi:facebook" />
                      </IconButton>
                    </a>
                    <a href="https://www.instagram.com/rents.ma1/" target="_blank" rel="noopener noreferrer">
                      <IconButton color="primary" aria-label="instagram icon">
                        <Iconify icon="mdi:instagram" />
                      </IconButton>
                    </a>

                    <a href="https://www.pinterest.com/rents025/" target="_blank" rel="noopener noreferrer">
                      <IconButton color="primary" aria-label="pinterest icon">
                        <Iconify icon="mdi:pinterest" />
                      </IconButton>
                    </a>
                    <a href="https://x.com/nftsutility" target="_blank" rel="noopener noreferrer">
                      <IconButton color="primary" aria-label="twitter icon">
                        <Iconify icon="mdi:twitter" />
                      </IconButton>
                    </a>
                    <a href="https://www.linkedin.com/company/105228094/" target="_blank" rel="noopener noreferrer">
                      <IconButton color="primary" aria-label="linkedin icon">
                        <Iconify icon="mdi:linkedin" />
                      </IconButton>
                    </a>
                  </Stack>
      </Stack>
    </Stack>
  );

  const renderCategories = categories && (
    <Stack spacing={1}>
      <Typography variant="h5" gutterBottom>
        Categories
      </Typography>
      {categories.map((category) => (
        <Stack key={category.label} direction="row" alignItems="center">
          <Box
            sx={{
              mr: 2,
              width: 6,
              height: 6,
              borderRadius: '50%',
              bgcolor: 'primary.main',
            }}
          />
          <Link variant="body2" href={category.path} color="inherit">
            {category.label}
          </Link>
        </Stack>
      ))}
    </Stack>
  );

  const renderRecentPosts = recentPosts && (
    <Stack spacing={3}>
      <Typography variant="h5">Recent Posts</Typography>
      {recentPosts.list.map((post) => (
        <PostItemMobile key={post.id} post={post} onSiderbar />
      ))}
    </Stack>
  );

  const renderPopularTags = popularTags && (
    <Stack spacing={3}>
      <Typography variant="h5">Popular Tags</Typography>
      <Stack direction="row" flexWrap="wrap" spacing={1}>
        {popularTags.map((tag) => (
          <Chip key={tag} label={tag} variant="soft" size="small" onClick={() => {}} />
        ))}
      </Stack>
    </Stack>
  );

  return (
    <>
      {mdUp && renderAuthor}
      {mdUp && (
        <TextField
          fullWidth
          hiddenLabel
          placeholder="Search..."
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Iconify icon="carbon:search" width={24} sx={{ color: 'text.disabled' }} />
              </InputAdornment>
            ),
          }}
        />
      )}
      <Stack
        spacing={5}
        sx={{
          pt: { md: 5 },
          pb: { xs: 8, md: 0 },
          ...sx,
        }}
        {...other}
      >
        {renderCategories}
        {renderRecentPosts}
        {renderPopularTags}
      </Stack>
    </>
  );
}

PostSidebar.propTypes = {
  author: PropTypes.shape({
    avatarUrl: PropTypes.string,
    name: PropTypes.string,
    role: PropTypes.string,
  }),
  categories: PropTypes.array,
  popularTags: PropTypes.array,
  recentPosts: PropTypes.shape({
    list: PropTypes.array,
  }),
  sx: PropTypes.object,
};
