import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';

import { RouterLink } from 'src/routes/components';

// Articles (English only) ended with no way to book what they describe. Pick the rentals that
// match the article's topic from its title and tags.
const TOPICS = [
  {
    test: /\b(car|cars|4x4|road ?trip)\b/i,
    title: 'Rent a surf car in Tamraght & Agadir',
    links: [
      { href: '/en/tamraght/car-rentals', label: 'Car rentals in Tamraght' },
      { href: '/en/agadir/car-rentals', label: 'Car rentals in Agadir' },
    ],
  },
  {
    test: /\b(scooter|scooters|moped|mopeds|motorbike|motorcycle)\b/i,
    title: 'Rent a surf scooter with a board rack',
    links: [
      { href: '/en/tamraght/motorcycle-rentals', label: 'Scooter rentals in Tamraght' },
      { href: '/en/taghazout/motorcycle-rentals', label: 'Scooter rentals in Taghazout' },
    ],
  },
  {
    test: /\b(storage|store|luggage|locker)\b/i,
    title: 'Store your board and luggage safely',
    links: [
      { href: '/en/services', label: 'Luggage & surf storage' },
      { href: '/en/tamraght/surf-rentals', label: 'Surfboard rentals in Tamraght' },
    ],
  },
  {
    test: /\b(board|boards|surfboard|surfboards|surf)\b/i,
    title: 'Rent a surfboard when you arrive',
    links: [
      { href: '/en/tamraght/surf-rentals', label: 'Surfboard rentals in Tamraght' },
      { href: '/en/tamraght/motorcycle-rentals', label: 'Surf scooters in Tamraght' },
    ],
  },
];

const DEFAULT_TOPIC = {
  title: 'Get around Taghazout & Tamraght',
  links: [
    { href: '/en/tamraght/motorcycle-rentals', label: 'Scooter rentals in Tamraght' },
    { href: '/en/agadir/car-rentals', label: 'Car rentals in Agadir' },
  ],
};

export default function ArticleRentalCta({ title = '', tags = [] }) {
  const text = `${title} ${(Array.isArray(tags) ? tags : [tags]).join(' ')}`;
  const topic = TOPICS.find((item) => item.test.test(text)) || DEFAULT_TOPIC;

  return (
    <Box
      component="aside"
      sx={{
        my: 6,
        p: { xs: 3, md: 4 },
        borderRadius: 3,
        bgcolor: 'rgba(30, 144, 255, 0.06)',
        border: '1px solid rgba(30, 144, 255, 0.2)',
      }}
    >
      <Typography variant="h5" component="p" sx={{ mb: 1 }}>
        {topic.title}
      </Typography>
      <Typography variant="body2" sx={{ color: 'text.secondary', mb: 3 }}>
        Verified local partners, free cancellation up to 24 hours before pickup, and nothing to pay
        online: you pay the provider at pickup.
      </Typography>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
        {topic.links.map((link, index) => (
          <Button
            key={link.href}
            component={RouterLink}
            href={link.href}
            variant={index === 0 ? 'contained' : 'outlined'}
            size="large"
            sx={{ textTransform: 'none' }}
          >
            {link.label}
          </Button>
        ))}
      </Stack>
    </Box>
  );
}

ArticleRentalCta.propTypes = {
  title: PropTypes.string,
  tags: PropTypes.oneOfType([PropTypes.array, PropTypes.string]),
};
