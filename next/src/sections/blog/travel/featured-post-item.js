'use client';


import PropTypes from 'prop-types';
import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Avatar from '@mui/material/Avatar';

import { stripHtml } from 'src/utils/listing-seo';
import { alpha, useTheme } from '@mui/material/styles';
import { paths as getPaths } from 'src/routes/paths';
import { useTranslate } from 'src/locales/use-locales';

import { RouterLink } from 'src/routes/components';
import Image from 'src/components/image';
import TextMaxLine from 'src/components/text-max-line';
import PostTimeBlock from '../common/post-time-block';

export default function FeaturedPostItem({ post, largePost }) {
  const theme = useTheme();
  const { attributes } = post;



    const { currentLang } = useTranslate();

  const paths = getPaths(currentLang.value);

  return (
    <Box sx={{ borderRadius: 2, overflow: 'hidden', position: 'relative' }}>
      <Image
        src={`${process.env.NEXT_PUBLIC_IMAGE_BASE_URL}${attributes.thumb}`}
        alt={attributes.title}
        ratio={{ xs: '4/3', md: '4/3' }}
        overlay={`linear-gradient(to bottom, ${alpha(theme.palette.common.black, 0)} 0%, ${
          theme.palette.common.black
        } 75%)`}

        sx={{
          borderRadius: 2

        }}
      />
      <Stack
        spacing={1}
        sx={{
          p: 3,
          bottom: 0,
          zIndex: 9,
          position: 'absolute',
          color: 'common.white',
          ...(largePost && {
            p: { xs: 3, md: 5 },
          }),
        }}
      >
        <PostTimeBlock
          createdAt={attributes.created_at}

          sx={{ color: 'inherit', opacity: 0.72 }}
        />
        <Link
          component={RouterLink}
          href={`${paths.travel.post}/${attributes.url}`}
          color="inherit"
        >
          <TextMaxLine
            sx={{
              typography: 'h6',
              ...(largePost && {
                typography: { xs: 'h6', md: 'h4' },
              }),
            }}
          >
            {attributes.title}
          </TextMaxLine>
        </Link>
        {/* Short excerpt: the whole article was rendered here (clipped to one line on screen),
            which put the full text of that article on the blog index too. */}
        {largePost && (
          <TextMaxLine sx={{ opacity: 0.48 }}>
            {stripHtml(attributes.content || '').slice(0, 220)}
          </TextMaxLine>
        )}

      </Stack>
    </Box>
  );
}

FeaturedPostItem.propTypes = {
  largePost: PropTypes.bool,
  post: PropTypes.shape({
    attributes: PropTypes.shape({
      title: PropTypes.string.isRequired,
      thumb: PropTypes.string.isRequired,
      created_at: PropTypes.string.isRequired,
      url: PropTypes.string.isRequired,
      content: PropTypes.string,
      author: PropTypes.shape({
        picture: PropTypes.string.isRequired,
        name: PropTypes.string.isRequired,
      }).isRequired,
    }).isRequired,
  }).isRequired,
};
