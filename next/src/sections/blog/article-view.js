'use client';

import PropTypes from 'prop-types';

import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Unstable_Grid2';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import { useTranslate } from 'src/locales/use-locales';

import { paths as getPaths } from 'src/routes/paths';



import Markdown from 'src/components/markdown';
import CustomBreadcrumbs from 'src/components/custom-breadcrumbs';
import FeaturedPosts from './travel/featured-posts';

import PostTags from './common/post-tags';
import PostAuthor from './common/post-author';
import PostSidebar from './common/post-sidebar';

import PostHero from './travel/post-hero';
import PostSocialsShare from './common/post-socials-share';

export default function ArticleView({ params, articleData }) {


  const { url } = params;



    const { currentLang } = useTranslate();

  const paths = getPaths(currentLang.value);





  const { article, recentarticles: recentArticles, blogcategories: blogCategories } = articleData.data;



  return (
    <>

          <PostHero post={article} />








          <Container sx={{ my: { xs: 5, md: 7 } }}>
            <Grid container spacing={{ md: 12 }}>
              <Grid xs={12} md={8}>
                <Markdown content={article.attributes.content}  />
                <PostTags tags={article.attributes.tag} />
                <PostSocialsShare />
                <Divider sx={{ mt: 8 }} />
                <PostAuthor author={article.attributes.author}/>
              </Grid>

              <Grid xs={12} md={4}>
                <PostSidebar
                  popularTags={article.attributes.tag}
                  author={{
                    name: article.attributes.author.name,
                    avatarUrl: `${process.env.NEXT_PUBLIC_IMAGE_BASE_URL}${article.attributes.author.picture}`,
                  }}
                  categories={blogCategories.map((category) => ({
                    label: category.attributes.name.trim(),
                    path: `/category/${category.attributes.name.trim().toLowerCase()}`,
                  }))}
                  recentPosts={{ list: recentArticles }}
                />
              </Grid>
            </Grid>








          </Container>





    </>
  );

}

ArticleView.propTypes = {
  params: PropTypes.shape({
    url: PropTypes.string.isRequired,
  }).isRequired,
  articleData: PropTypes.object, // Expect article data or null
};
