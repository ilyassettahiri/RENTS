'use client';




import PropTypes from 'prop-types';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Avatar from '@mui/material/Avatar';
import { paths as getPaths } from 'src/routes/paths';
import { useTranslate } from 'src/locales/use-locales';

import { RouterLink } from 'src/routes/components';
import Image from 'src/components/image';
import TextMaxLine from 'src/components/text-max-line';
import PostTimeBlock from '../common/post-time-block';

export default function PostItem({ post }) {
  const { attributes } = post;



    const { currentLang } = useTranslate();

  const paths = getPaths(currentLang.value);

  return (
    <Stack spacing={2.5}>


      <Link component={RouterLink} href={`${paths.travel.post}/${attributes.url}`} color="inherit">

          <Image
            src={`${process.env.NEXT_PUBLIC_IMAGE_BASE_URL}${attributes.thumb}`}
            alt={attributes.title}
            ratio={{ xs: '4/3', md: '4/3' }}
            sx={{ borderRadius: 2 }}
          />

      </Link>

      <Stack spacing={1}>
        <PostTimeBlock createdAt={attributes.created_at}  />
        <Link component={RouterLink} href={`${paths.travel.post}/${attributes.url}`} color="inherit">
          {/* h2 under the page's h1 "RENTS.ma Blog" (it was an h5, skipping levels) */}
          <TextMaxLine variant="h5" component="h2" persistent>
            {attributes.title}
          </TextMaxLine>
        </Link>
      </Stack>

    </Stack>
  );
}

PostItem.propTypes = {
  post: PropTypes.shape({
    attributes: PropTypes.shape({
      title: PropTypes.string.isRequired,
      thumb: PropTypes.string.isRequired,
      created_at: PropTypes.string.isRequired,
      url: PropTypes.string.isRequired,
      author: PropTypes.shape({
        picture: PropTypes.string.isRequired,
        name: PropTypes.string.isRequired,
      }).isRequired,
    }).isRequired,
  }).isRequired,
};
