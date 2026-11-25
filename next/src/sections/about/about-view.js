'use client';

import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

import AboutHero from './about-hero';
import AboutStats from './about-stats';
import AboutOfferings from './about-offerings';
import AboutWhyUs from './about-why-us';
import { aboutStrings } from './about-strings';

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

        {/* For rental providers: the page described the marketplace but gave no way to join it */}
        <Box
          sx={{
            mt: 4,
            p: { xs: 3, md: 4 },
            borderRadius: 3,
            textAlign: 'center',
            bgcolor: 'rgba(30, 144, 255, 0.06)',
            border: '1px solid rgba(30, 144, 255, 0.2)',
          }}
        >
          <Typography component="h2" variant="h5" sx={{ fontWeight: 800, mb: 1 }}>
            {aboutStrings(lang).partnerTitle}
          </Typography>
          <Typography variant="body1" sx={{ color: 'text.secondary', maxWidth: 640, mx: 'auto', mb: 3 }}>
            {aboutStrings(lang).partnerText}
          </Typography>
          <Button href={lang === 'fr' ? '/fr/partners' : '/partners'} variant="contained" size="large">
            {aboutStrings(lang).partnerCta}
          </Button>
        </Box>
      </Container>
    </Box>
  );
}

AboutView.propTypes = {
  aboutData: PropTypes.object,
  lang: PropTypes.string,
};
