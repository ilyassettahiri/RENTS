'use client';

import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Container from '@mui/material/Container';

import AboutHero from './about-hero';
import AboutStats from './about-stats';
import AboutOfferings from './about-offerings';
import AboutWhyUs from './about-why-us';

export default function AboutView({ aboutData }) {
  const about = aboutData?.data?.about?.attributes || {};

  return (
    <Box sx={{ py: { xs: 6, md: 10 },  }}>
      <Container maxWidth="lg">
        <AboutHero title={about.title} />
        <AboutStats
          activeRentals={about.job || 1500}
          partners={about.partner || 320}
          citiesCount={about.successful_hiring || 25}
          satisfiedUsers={about.employee || 12000}
        />
        <AboutOfferings />
        <AboutWhyUs profilePicture={about.profile_picture} />
      </Container>
    </Box>
  );
}

AboutView.propTypes = {
  aboutData: PropTypes.object,
};
