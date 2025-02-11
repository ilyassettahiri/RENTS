'use client';



import Divider from '@mui/material/Divider';

import ContactInfo from 'src/sections/contact/contact-info';
import ContactForm from 'src/sections/contact/contact-form';

export default function ContactView() {
  // // Fetch contacts data using React Query
  // const { data: contactData, isLoading, error: contactError } = useQuery({
  //   queryKey: ['contacts'],
  //   queryFn: CrudService.getContacts,
  //   onError: (error) => {
  //     console.error('Failed to fetch contacts:', error);
  //   },
  // });


  // const contactInfo = useMemo(() => contactData?.data || {}, [contactData]);


  return (
    <>
      <ContactInfo />
      <ContactForm />
      <Divider sx={{ mb: { xs: 6, md: 20 } }} />
    </>
  );
}
