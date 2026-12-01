import PropTypes from 'prop-types';

import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Avatar from '@mui/material/Avatar';
import Typography from '@mui/material/Typography';
import { alpha, useTheme } from '@mui/material/styles';

import { authorImage } from './blog-card';

// "About the author" box under an article.

export default function PostAuthor({ author }) {
  const theme = useTheme();
  if (!author?.name) return null;
  const { name, bio } = author;

  return (
    <Card
      elevation={0}
      sx={{
        p: { xs: 3, md: 4 },
        borderRadius: 3,
        border: `solid 1px ${alpha(theme.palette.grey[500], 0.16)}`,
        bgcolor: alpha(theme.palette.grey[500], 0.04),
      }}
    >
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={{ xs: 2, sm: 3 }} alignItems={{ sm: 'center' }}>
        <Avatar src={authorImage(author)} alt={name} sx={{ width: 72, height: 72 }} />
        <Stack spacing={0.75}>
          <Typography variant="caption" sx={{ color: 'text.disabled', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.8 }}>
            Written by
          </Typography>
          <Typography variant="h6" component="p">
            {name}
          </Typography>
          {bio && (
            <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.7 }}>
              {bio}
            </Typography>
          )}
        </Stack>
      </Stack>
    </Card>
  );
}

PostAuthor.propTypes = {
  author: PropTypes.shape({
    bio: PropTypes.string,
    picture: PropTypes.string,
    name: PropTypes.string,
  }),
};
