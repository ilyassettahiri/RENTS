'use client';


import PropTypes from 'prop-types';

import Markdown from 'src/components/markdown';

import Container from '@mui/material/Container';


import ContactInfo from 'src/sections/contact/contact-info';

// ----------------------------------------------------------------------

export default function PrivacyView({ termData }) {



  const privacyContent = termData.data.policypage.attributes.privacy;


  return (
    <>
      <Container
        maxWidth={false}
        sx={{
          mt: { xs: 4, md: 10 },
          paddingLeft: {xs: '5px', lg: '50px' },
          paddingRight: {xs: '5px', lg: '50px' },
        }}
      >

          <Markdown content={privacyContent}  />

      </Container>

      <ContactInfo />
    </>
  );
}



PrivacyView.propTypes = {
  termData: PropTypes.object, // Expect an object or null
};
