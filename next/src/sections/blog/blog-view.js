'use client';

import PropTypes from 'prop-types';

import { useState, useMemo } from "react";
import CrudService from "src/services/cruds-service";

import Container from '@mui/material/Container';
import Grid from '@mui/material/Unstable_Grid2';
import Pagination, { paginationClasses } from '@mui/material/Pagination';
import { useQuery } from '@tanstack/react-query';

import PostSidebar from './common/post-sidebar';
import Posts from './travel/posts';
import PostSearchMobile from './common/post-search-mobile';
import FeaturedPosts from './travel/featured-posts';

export default function BlogView({ blogData: initialBlogData }) {
  // Pagination state and posts per page.
  const [page, setPage] = useState(1);

  // Fetch paginated blogs. The API should support query parameters for pagination.
  const { data: blogData, isLoading, error: blogError } = useQuery({
    queryKey: ['blogs', page],
    queryFn: () => CrudService.getBlogFetsh(page),
    onError: (error) => {
      console.error('Failed to fetch data:', error);
    },
    keepPreviousData: true,
    // Page 1 comes from the server: before, the server sent skeletons and no article links.
    initialData: page === 1 && initialBlogData ? initialBlogData : undefined,
  });

  // Extract the articles, total count, and blog categories from the API response.
  const articles = useMemo(() => blogData?.data?.articles || [], [blogData]);
  const totalArticles = blogData?.data?.total || 0;
  const blogCategories = useMemo(() => blogData?.data?.blogcategories || [], [blogData]);

  // Helper function to extract unique tags.
  const extractUniqueTags = (posts) => {
    const tags = posts.flatMap(post => post.attributes.tag);
    return [...new Set(tags)];
  };

  // Handler for page change.
  const handlePageChange = (event, value) => {
    setPage(value);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <PostSearchMobile />

      <FeaturedPosts posts={articles.slice(-5)} Loading={isLoading} />

      <Container
        maxWidth={false}
        sx={{
          mt: { xs: 4, md: 10 },
          paddingLeft: {xs: '8px', lg: '50px' },
          paddingRight: {xs: '8px', lg: '50px' },
        }}
      >
        <Grid container spacing={{ md: 8 }}>
          <Grid xs={12} md={8}>
            {/* Render posts for the current page */}
            <Posts posts={articles} Loading={isLoading} />

            {/* Pagination controls rendered in the parent */}
            <Pagination
              count={Math.ceil(totalArticles / 12)}
              page={page}
              onChange={handlePageChange}
              color="primary"
              sx={{
                py: { xs: 8, md: 10 },
                [`& .${paginationClasses.ul}`]: {
                  justifyContent: 'center',
                },
              }}
            />
          </Grid>

          <Grid xs={12} md={4}>
            {articles && (
              <PostSidebar
                popularTags={extractUniqueTags(articles)}
                categories={blogCategories.map(category => ({
                  label: category.attributes.name.trim(),
                  path: `/category/${category.attributes.name.trim().toLowerCase()}`,
                }))}
                recentPosts={{ list: articles.slice(-4) }}
              />
            )}
          </Grid>
        </Grid>
      </Container>
    </>
  );
}

BlogView.propTypes = {
  blogData: PropTypes.object,
};
