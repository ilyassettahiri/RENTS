
'use client';


import PropTypes from 'prop-types';
import Typography from '@mui/material/Typography';



import Markdown from 'src/components/markdown';

import Container from '@mui/material/Container';
import ContactInfo from 'src/sections/contact/contact-info';

// ----------------------------------------------------------------------

export default function TermconditionView({ termData }) {


  const privacyContent = termData.data.policypage.attributes.content;


  return (
    <>
      <Container
        maxWidth={false}
        sx={{
          mt: { xs: 4, md: 10 },
           width: { xs: '98%', lg: '70%' },
        }}
      >

           <Typography variant="articleH1" component="h1"  sx={{my: 10,textAlign: 'center' }}>
                        Terms of Service
            </Typography>

          <Markdown content={privacyContent}  />

      </Container>

       <ContactInfo />
    </>
  );
}





TermconditionView.propTypes = {
  termData: PropTypes.object, // Expect an object or null
};
