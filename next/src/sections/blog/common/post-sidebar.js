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



  const renderCategories = categories && (
    <Stack spacing={1}>
      <Typography variant="bodyh5" gutterBottom>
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
      <Typography variant="bodyh5">Recent Posts</Typography>
      {recentPosts.list.map((post) => (
        <PostItemMobile key={post.id} post={post} onSiderbar />
      ))}
    </Stack>
  );



  return (
    <>


      <Stack
        spacing={5}

        {...other}
      >

        {renderRecentPosts}
        {renderCategories}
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
