'use client';

import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Container from '@mui/material/Container';

import AboutHero from './about-hero';
import AboutStats from './about-stats';
import AboutOfferings from './about-offerings';
import AboutWhyUs from './about-why-us';

// Stats are shown only when real numbers are entered in the admin (About). The fallbacks
// (1,500+ listings, 320+ partners, 25+ cities, 12,000+ customers) were placeholders shown as facts.
const realNumber = (value) => (Number(value) > 0 ? Number(value) : null);

export default function AboutView({ aboutData, lang = 'en' }) {
  const about = aboutData?.data?.about?.attributes || {};
  const stats = {
    activeRentals: realNumber(about.job),
    partners: realNumber(about.partner),
    citiesCount: realNumber(about.successful_hiring),
    satisfiedUsers: realNumber(about.employee),
  };

  return (
    <Box sx={{ py: { xs: 6, md: 10 },  }}>
      <Container maxWidth="lg">
        {/* The admin title is English: the French page always uses its own */}
        <AboutHero title={lang === 'fr' ? '' : about.title} lang={lang} />
        <AboutStats {...stats} lang={lang} />
        <AboutOfferings lang={lang} />
        <AboutWhyUs profilePicture={about.profile_picture} lang={lang} />
      </Container>
    </Box>
  );
}

AboutView.propTypes = {
  aboutData: PropTypes.object,
  lang: PropTypes.string,
};
