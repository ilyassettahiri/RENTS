'use client';

import { useState } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Unstable_Grid2';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import { alpha, useTheme } from '@mui/material/styles';

import Iconify from 'src/components/iconify';
import ContactInfo from 'src/sections/contact/contact-info';

// ----------------------------------------------------------------------

const TERMS_SECTIONS = [
  {
    id: 'acceptance',
    title: '1. Acceptance & Eligibility',
    icon: 'solar:document-check-bold-duotone',
    content: (
      <>
        <Typography variant="body1" paragraph color="text.secondary">
          Welcome to <strong>Rents.ma</strong>. By creating an account, browsing listings, or completing a booking, you agree to comply with and be bound by these Terms of Service.
        </Typography>
        <Stack spacing={1.5} component="ul" sx={{ pl: 3, color: 'text.secondary', typography: 'body2' }}>
          <li>
            <strong>Age Requirement:</strong> You must be at least 18 years old (or 21+ for specific vehicle rentals as required by local insurance providers) to form binding contracts under Moroccan law.
          </li>
          <li>
            <strong>Account Accuracy:</strong> You agree to provide accurate, current, and complete identification details during registration and maintain updated profile information.
          </li>
        </Stack>
      </>
    ),
  },
  {
    id: 'platform-role',
    title: '2. Marketplace Platform Role',
    icon: 'solar:buildings-bold-duotone',
    content: (
      <>
        <Typography variant="body1" paragraph color="text.secondary">
          Rents.ma operates an online marketplace connecting independent rental providers (&quot;Hosts&quot;) with individuals seeking to rent vehicles, property, gear, or experiences (&quot;Renters&quot;).
        </Typography>
        <Typography variant="body2" color="text.secondary" paragraph>
          Rents.ma is not a owner, operator, or direct provider of listed vehicles, real estate, or equipment, unless explicitly stated. Contracts for lease or usage are formed directly between the Host and the Renter.
        </Typography>
      </>
    ),
  },
  {
    id: 'bookings-payments',
    title: '3. Bookings, Deposits & Fees',
    icon: 'solar:card-send-bold-duotone',
    content: (
      <>
        <Typography variant="body1" paragraph color="text.secondary">
          All financial transactions on Rents.ma are processed securely in Moroccan Dirham (MAD).
        </Typography>
        <Stack spacing={1.5} component="ul" sx={{ pl: 3, color: 'text.secondary', typography: 'body2' }}>
          <li>
            <strong>Reservation Confirmation:</strong> A booking is considered confirmed once the host accepts the request and payment processing or authorization is completed.
          </li>
          <li>
            <strong>Security Deposits:</strong> Hosts may require a security deposit for vehicles or high-value rentals. Deposits are authorized at check-in/pickup and released upon undamaged return.
          </li>
          <li>
            <strong>Service Fees:</strong> Rents.ma charges transparent service fees to support platform operations, customer support, and insurance coverage verification.
          </li>
        </Stack>
      </>
    ),
  },
  {
    id: 'cancellations',
    title: '4. Cancellations & Modifications',
    icon: 'solar:restart-square-bold-duotone',
    content: (
      <>
        <Typography variant="body1" paragraph color="text.secondary">
          Cancellation policies vary depending on the category and host preferences set on each listing:
        </Typography>
        <Stack spacing={1.5} component="ul" sx={{ pl: 3, color: 'text.secondary', typography: 'body2' }}>
          <li>
            <strong>Flexible:</strong> Full refund up to 24 hours prior to the scheduled pickup or check-in time.
          </li>
          <li>
            <strong>Moderate:</strong> Full refund up to 5 days before check-in; 50% refund thereafter.
          </li>
          <li>
            <strong>Host Cancellations:</strong> If a host cancels a confirmed reservation, the Renter receives a 100% full refund or rebooking credit.
          </li>
        </Stack>
      </>
    ),
  },
  {
    id: 'responsibilities',
    title: '5. Host & Renter Conduct',
    icon: 'solar:user-speak-bold-duotone',
    content: (
      <>
        <Typography variant="body1" paragraph color="text.secondary">
          Community integrity is paramount. Users agree to respect rental property, adhere to agreement deadlines, and fulfill safety obligations:
        </Typography>
        <Stack spacing={1.5} component="ul" sx={{ pl: 3, color: 'text.secondary', typography: 'body2' }}>
          <li>
            <strong>Vehicle Use:</strong> Valid Moroccan or recognized International Driving Permits are mandatory. Drivers must adhere to speed regulations and road codes.
          </li>
          <li>
            <strong>Property Care:</strong> Renters must leave accommodations and equipment in clean, orderly condition and report any accidental damage immediately.
          </li>
          <li>
            <strong>Prohibited Actions:</strong> Subletting, illegal activities, hazardous material transport, or unauthorized third-party transfers are strictly forbidden.
          </li>
        </Stack>
      </>
    ),
  },
  {
    id: 'jurisdiction',
    title: '6. Liability & Governing Law',
    icon: 'solar:scale-bold-duotone',
    content: (
      <>
        <Typography variant="body1" paragraph color="text.secondary">
          These Terms are governed by and construed in accordance with the laws of the <strong>Kingdom of Morocco</strong>.
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Any disputes arising out of or in connection with the use of Rents.ma services shall fall under the exclusive jurisdiction of the competent courts in Casablanca, Morocco.
        </Typography>
      </>
    ),
  },
];

export default function TermconditionView() {
  const theme = useTheme();
  const [activeSection, setActiveSection] = useState('acceptance');

  const scrollToSection = (id) => {
    setActiveSection(id);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <Box sx={{ pb: { xs: 8, md: 12 }, }}>
      {/* Header Hero */}
      <Box
        sx={{
          py: { xs: 8, md: 10 },
          px: 2.5,
          textAlign: 'center',
          bgcolor: 'grey.900',
          color: 'common.white',
        }}
      >
        <Container maxWidth="md">
          <Chip
            label="Updated July 2026"
            size="small"
            sx={{
              mb: 2,
              bgcolor: alpha(theme.palette.primary.main, 0.16),
              color: 'primary.light',
              fontWeight: 700,
            }}
          />
          <Typography component="h1" variant="h2" sx={{ fontWeight: 800, mb: 2 }}>
            Terms of Service
          </Typography>
          <Typography variant="body1" sx={{ color: 'grey.400', maxWidth: 640, mx: 'auto', lineHeight: 1.7 }}>
            Please read these terms carefully before using <strong>Rents.ma</strong>. They outline your rights, legal responsibilities, and rules for renting across Morocco.
          </Typography>
        </Container>
      </Box>

      {/* Main Content & Table of Contents */}
      <Container maxWidth="lg" sx={{ mt: { xs: 4, md: 6 } }}>
        <Grid container spacing={4}>
          {/* Desktop Table of Contents Sidebar */}
          <Grid xs={12} md={4} sx={{ display: { xs: 'none', md: 'block' } }}>
            <Card
              elevation={0}
              sx={{
                p: 2.5,
                borderRadius: 3,
                position: 'sticky',
                top: 100,
                border: `solid 1px ${alpha(theme.palette.grey[500], 0.12)}`,
                bgcolor: 'background.paper',
              }}
            >
              <Typography variant="subtitle2" sx={{ color: 'text.secondary', mb: 2, px: 1, fontWeight: 700 }}>
                NAVIGATION
              </Typography>
              <Stack spacing={1}>
                {TERMS_SECTIONS.map((sec) => {
                  const isActive = activeSection === sec.id;
                  return (
                    <Box
                      key={sec.id}
                      onClick={() => scrollToSection(sec.id)}
                      sx={{
                        p: 1.5,
                        borderRadius: 2,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1.5,
                        transition: theme.transitions.create(['background-color', 'color']),
                        bgcolor: isActive ? alpha(theme.palette.primary.main, 0.08) : 'transparent',
                        color: isActive ? 'primary.main' : 'text.primary',
                        '&:hover': {
                          bgcolor: alpha(theme.palette.primary.main, 0.04),
                        },
                      }}
                    >
                      <Iconify icon={sec.icon} width={20} sx={{ flexShrink: 0 }} />
                      <Typography variant="body2" sx={{ fontWeight: isActive ? 700 : 500 }}>
                        {sec.title}
                      </Typography>
                    </Box>
                  );
                })}
              </Stack>
            </Card>
          </Grid>

          {/* Terms Articles List */}
          <Grid xs={12} md={8}>
            <Stack spacing={3}>
              {TERMS_SECTIONS.map((section) => (
                <Card
                  key={section.id}
                  id={section.id}
                  elevation={0}
                  sx={{
                    p: { xs: 3, md: 4 },
                    borderRadius: 3,
                    border: `solid 1px ${alpha(theme.palette.grey[500], 0.12)}`,
                    boxShadow: `0 8px 24px -4px ${alpha(theme.palette.common.black, 0.04)}`,
                    bgcolor: 'background.paper',
                  }}
                >
                  <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 2.5 }}>
                    <Box
                      sx={{
                        width: 44,
                        height: 44,
                        borderRadius: 2,
                        bgcolor: alpha(theme.palette.primary.main, 0.03),
                        color: 'primary.main',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <Iconify icon={section.icon} width={24} />
                    </Box>
                    <Typography variant="h5" sx={{ fontWeight: 800 }}>
                      {section.title}
                    </Typography>
                  </Stack>
                  <Divider sx={{ mb: 3, borderStyle: 'dashed' }} />
                  {section.content}
                </Card>
              ))}
            </Stack>
          </Grid>
        </Grid>

        {/* Contact Section */}
        <Box sx={{ mt: { xs: 8, md: 12 } }}>
          <ContactInfo />
        </Box>

      </Container>


    </Box>
  );
}
