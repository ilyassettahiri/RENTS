'use client';

import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';

import { RouterLink } from 'src/routes/components';

import Iconify from 'src/components/iconify';

import ListingList from 'src/sections/components/listings/list/listings-list';

import SectionHeading from './section-heading';

// A few listings of one category (most saved first, from the API) with "See all".
export default function HomeListingRow({ title, text, items, href, seeAll }) {
  if (!items?.length) return null;
  return (
    <Box component="section">
      <SectionHeading
        title={title}
        text={text}
        action={
          <Button component={RouterLink} href={href} color="inherit" endIcon={<Iconify icon="solar:arrow-right-linear" />} sx={{ flexShrink: 0, fontWeight: 700 }}>
            {seeAll}
          </Button>
        }
      />
      <ListingList compact tours={items} loading={false} />
    </Box>
  );
}

HomeListingRow.propTypes = {
  title: PropTypes.string.isRequired,
  text: PropTypes.string,
  items: PropTypes.array,
  href: PropTypes.string.isRequired,
  seeAll: PropTypes.string.isRequired,
};
