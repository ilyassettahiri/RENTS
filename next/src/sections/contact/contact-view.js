'use client';

import Box from '@mui/material/Box';
import Container from '@mui/material/Container';

import ContactInfo from 'src/sections/contact/contact-info';
import ContactForm from 'src/sections/contact/contact-form';

export default function ContactView() {
  return (
    <Box sx={{ py: { xs: 6, md: 10 },  }}>
      <Container maxWidth="lg">
        <ContactForm />
        <ContactInfo />
      </Container>
    </Box>
  );
}
