import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Unstable_Grid2';
import Typography from '@mui/material/Typography';
import { alpha, useTheme } from '@mui/material/styles';
import Avatar from '@mui/material/Avatar';

import { fDate } from 'src/utils/format-time';

import { bgGradient } from 'src/theme/css';


// ----------------------------------------------------------------------

export default function PostHero({ post }) {
  const theme = useTheme();

  // Prepend the base URL to the thumb attribute
  const imageUrl = `${process.env.NEXT_PUBLIC_IMAGE_BASE_URL}${post.attributes.thumb}`;

  return (

      <Container>
        <Grid container spacing={3}>
          <Grid xs={12} md={12}>
            <Stack
              spacing={3}

              sx={{
                color: 'common.black',
                my: 10,

                textAlign: {
                  xs: 'center',
                  md: 'center',
                },
              }}
            >


              <Stack spacing={1} direction="row" sx={{ typography: 'body2', justifyContent: 'center', alignItems: 'center' }}>

                                      <Avatar
                                        src={`${process.env.NEXT_PUBLIC_IMAGE_BASE_URL}/authorimg/${post.attributes.author.picture}`}
                                        sx={{

                                          width: 32,
                                          height: 32,

                                        }}
                                      />
                                      {post.attributes.author.name}

              </Stack>

              <Typography variant="articleH1" component="h1">
                {post.attributes.title}
              </Typography>

              <Typography variant="caption" sx={{ opacity: 0.72 }}>
                {fDate(post.attributes.created_at)}
              </Typography>


            </Stack>
          </Grid>
        </Grid>
      </Container>

  );
}

PostHero.propTypes = {
  post: PropTypes.shape({
    attributes: PropTypes.shape({
      title: PropTypes.string,
      thumb: PropTypes.string,
      actor: PropTypes.string,
      created_at: PropTypes.string,
       author: PropTypes.shape({
        name: PropTypes.string,
        picture: PropTypes.string,
      }),
    }),
  }),
};
