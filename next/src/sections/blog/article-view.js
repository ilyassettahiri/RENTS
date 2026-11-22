'use client';

import PropTypes from 'prop-types';

import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Unstable_Grid2';
import Container from '@mui/material/Container';
import { useTranslate } from 'src/locales/use-locales';
import Box from '@mui/material/Box';

import { paths as getPaths } from 'src/routes/paths';



import Markdown from 'src/components/markdown';


import PostTags from './common/post-tags';
import ArticleRentalCta from './common/article-rental-cta';
import PostAuthor from './common/post-author';
import PostSidebar from './common/post-sidebar';

import PostHero from './travel/post-hero';
import PostSocialsShare from './common/post-socials-share';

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











  const { article, recentarticles: recentArticles, blogcategories: blogCategories } = articleData.data;



  return (
    <>




          <Box sx={{ position: 'relative' }}>
            <PostHero post={article} />

          </Box>






          <Container maxWidth={false} sx={{


            pb: 10,
            width: { xs: '98%', lg: '70%' },


            position: 'relative',


          }}>
            <Grid container >
              <Grid xs={12} md={12}>
                <Markdown content={withImageDefaults(article.attributes.content, article.attributes.title)} />
                <ArticleRentalCta title={article.attributes.title} tags={article.attributes.tag} />
                <PostTags tags={article.attributes.tag} />
                <PostSocialsShare />
                <Divider sx={{ mt: 8 }} />

              </Grid>


            </Grid>




              <Grid xs={12} md={12}>
                <PostSidebar



                  recentPosts={{ list: recentArticles }}
                />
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
