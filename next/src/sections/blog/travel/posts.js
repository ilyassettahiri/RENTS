'use client';

import PropTypes from 'prop-types';
import Box from '@mui/material/Box';
import PostItemSkeleton from 'src/sections/blog/travel/post-item-skeleton';
import PostItem from './post-item';

export default function Posts({ posts, Loading }) {
  return (
    <Box
      sx={{
        columnGap: 4,
        display: 'grid',
        rowGap: { xs: 4, md: 5 },
        gridTemplateColumns: {
          xs: 'repeat(1, 1fr)',
          sm: 'repeat(2, 1fr)',
        },
      }}
    >
      {Loading
        ? // Render skeletons while loading.
          Array.from({ length: 12 }).map((_, index) => (
            <PostItemSkeleton key={index} />
          ))
        : // Render the current page's posts.
          posts.map((post) => (
            <PostItem key={post.id} post={post} />
          ))}
    </Box>
  );
}

Posts.propTypes = {
  posts: PropTypes.array.isRequired,
  Loading: PropTypes.bool.isRequired,
};
