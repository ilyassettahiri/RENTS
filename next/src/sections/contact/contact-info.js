import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Unstable_Grid2';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

import LocationIcon from 'src/assets/icons/LocationIcon';


import ContactMap from 'src/components/map';
import Iconify from 'src/components/iconify';
import SocialMediaIcons from 'src/layouts/main/SocialMediaIcons';

// ----------------------------------------------------------------------

const offices = {
  name: "Rents.ma",
  attributes: {
    address: "Centre Ville",
    city: "Casablanca",
    zip: "45000",
    country: "Morocco"
  }
};



export default function ContactInfo() {
  return (
    <Container  maxWidth={false}
      sx={{
        pt: { xs: 5, md: 5 },
        pb: { xs: 15, md: 15 },
                paddingLeft: {xs: '12px', lg: '100px' },
        paddingRight: {xs: '12px', lg: '100px' },
      }}
    >
      <Grid container spacing={3} justifyContent={{ md: 'space-between' }}>
        <Grid xs={12} md={6} lg={4}>
          <Typography
            variant="h2"
            sx={{
              mb: 5,

            }}
          >
            Contact Information
          </Typography>

          <Stack spacing={3} >
            <Stack spacing={1}>
              <Stack direction="row" spacing={1} sx={{ typography: 'subtitle2' }}>
                <Iconify icon="carbon:email" width={24}  /> Email
              </Stack>

              <Link color="inherit" variant="body2" href="mailto:contact@rents.ma">
                contact@rents.ma
              </Link>
            </Stack>

            <Stack spacing={1} >
              <Stack direction="row" spacing={1}  sx={{ typography: 'subtitle2' }}>
                <Iconify icon="carbon:mobile" width={24}  /> Phone
              </Stack>

              <Typography variant="body2">+212 673-044836</Typography>
            </Stack>

            <Stack spacing={1} >
              <Stack direction="row" spacing={1}  sx={{ typography: 'subtitle2' }}>
                <LocationIcon width={22} height={22} color="#637381"   />  Address
              </Stack>

              <Typography variant="body2">


              Office Suite No. 53, 4th Floor, Mamounia Galleries, Hassan Bounaamani Avenue, Fh 500 – Dakhla District, Agadir 80000, Morocco








              </Typography>
            </Stack>



            <Stack spacing={1} >
              <Typography variant='subtitle1'>Social</Typography>
                  <SocialMediaIcons/>
            </Stack>
          </Stack>
        </Grid>

        <Grid xs={12} md={6} lg={7}>
          <ContactMap offices={offices} sx={{ borderRadius: 2 }} />
        </Grid>
      </Grid>
    </Container>
  );
}
