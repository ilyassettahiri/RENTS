import PropTypes from 'prop-types';
import Stack from '@mui/material/Stack';
import Avatar from '@mui/material/Avatar';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import Iconify from 'src/components/iconify';

export default function PostAuthor({ author }) {
  const { name, bio, picture } = author;

  return (
    <Stack
      direction="row"
      spacing={{ xs: 3, md: 4 }}
      sx={{
        py: { xs: 5, md: 10 },
      }}
    >
      <Avatar src={`${process.env.NEXT_PUBLIC_IMAGE_BASE_URL}${picture}`} sx={{ width: 96, height: 96 }} />

      <Stack spacing={2}>
        <Stack
          spacing={2}
          alignItems={{ md: 'center' }}
          direction={{ xs: 'column', md: 'row' }}
          justifyContent={{ md: 'space-between' }}
        >
          <Stack spacing={0.5}>
            <Typography variant="h5">{name}</Typography>
          </Stack>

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

        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          {bio}
        </Typography>
      </Stack>
    </Stack>
  );
}

PostAuthor.propTypes = {
  author: PropTypes.shape({
    bio: PropTypes.string,
    picture: PropTypes.string,
    name: PropTypes.string,
  }),
};
