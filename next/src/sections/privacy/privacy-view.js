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

const PRIVACY_SECTIONS = [
  {
    id: 'collection',
    title: '1. Information We Collect',
    icon: 'solar:user-id-bold-duotone',
    content: (
      <>
        <Typography variant="body1" paragraph color="text.secondary">
          At <strong>Rents.ma</strong>, we collect personal information to provide, secure, and improve our marketplace services across Morocco. This includes:
        </Typography>
        <Stack spacing={1.5} component="ul" sx={{ pl: 3, color: 'text.secondary', typography: 'body2' }}>
          <li>
            <strong>Account Details:</strong> Full name, email address, phone number, and national ID / Passport verification details when creating a renter or host profile.
          </li>
          <li>
            <strong>Listing & Transaction Data:</strong> Booking dates, rental preferences, listing specs, payout information, and transaction history.
          </li>
          <li>
            <strong>Location & Device Data:</strong> Geographic location (when permitted) to recommend nearby rentals, IP addresses, browser specs, and cookie identifiers.
          </li>
          <li>
            <strong>Communications:</strong> Messages exchanged between hosts and renters through our platform messaging system.
          </li>
        </Stack>
      </>
    ),
  },
  {
    id: 'usage',
    title: '2. How We Use Your Data',
    icon: 'solar:tuning-square-2-bold-duotone',
    content: (
      <>
        <Typography variant="body1" paragraph color="text.secondary">
          We process your information strictly for legitimate platform purposes, including:
        </Typography>
        <Stack spacing={1.5} component="ul" sx={{ pl: 3, color: 'text.secondary', typography: 'body2' }}>
          <li>Connecting renters with verified hosts for vehicles, real estate, and equipment.</li>
          <li>Verifying identities to prevent fraud and ensure community safety.</li>
          <li>Processing secure booking reservations and payment payouts.</li>
          <li>Sending critical trip confirmations, security alerts, and system updates.</li>
          <li>Complying with applicable local laws and regulations in the Kingdom of Morocco.</li>
        </Stack>
      </>
    ),
  },
  {
    id: 'sharing',
    title: '3. Data Sharing & Third Parties',
    icon: 'solar:share-circle-bold-duotone',
    content: (
      <>
        <Typography variant="body1" paragraph color="text.secondary">
          We respect your privacy and never sell your personal data. We only share information in the following circumstances:
        </Typography>
        <Stack spacing={1.5} component="ul" sx={{ pl: 3, color: 'text.secondary', typography: 'body2' }}>
          <li>
            <strong>Between Renters & Hosts:</strong> Limited contact info (first name, phone number, trip details) is shared once a booking is confirmed to facilitate key handoffs.
          </li>
          <li>
            <strong>Service Providers:</strong> Trusted payment gateways, SMS notification providers, and cloud infrastructure partners under strict confidentiality agreements.
          </li>
          <li>
            <strong>Legal Requirements:</strong> When mandated by Moroccan judicial authorities or law enforcement agencies.
          </li>
        </Stack>
      </>
    ),
  },
  {
    id: 'security',
    title: '4. Security & CNDP Compliance',
    icon: 'solar:shield-keyhole-bold-duotone',
    content: (
      <>
        <Typography variant="body1" paragraph color="text.secondary">
          Rents.ma strictly adheres to Moroccan <strong>Law No. 09-08</strong> relating to the protection of individuals with regard to the processing of personal data, under the supervision of the <strong>CNDP</strong> (Commission Nationale de contrôle de la protection des données à caractère personnel).
        </Typography>
        <Typography variant="body2" color="text.secondary">
          We implement SSL encryption, access control protocols, and regular system audits to guard your information against unauthorized access, alteration, or disclosure.
        </Typography>
      </>
    ),
  },
  {
    id: 'rights',
    title: '5. Your Rights & Choices',
    icon: 'solar:user-check-bold-duotone',
    content: (
      <>
        <Typography variant="body1" paragraph color="text.secondary">
          Under Law 09-08, you hold the following rights regarding your personal data:
        </Typography>
        <Stack spacing={1.5} component="ul" sx={{ pl: 3, color: 'text.secondary', typography: 'body2' }}>
          <li><strong>Right to Access:</strong> Request a copy of the personal data we hold about you.</li>
          <li><strong>Right to Rectification:</strong> Update or correct inaccurate or incomplete profile information.</li>
          <li><strong>Right to Erasure:</strong> Request the deletion of your account and personal details, subject to active bookings and legal retention limits.</li>
          <li><strong>Marketing Preferences:</strong> Opt-out of promotional communications at any time via your account settings.</li>
        </Stack>
      </>
    ),
  },
];

export default function PrivacyView() {
  const theme = useTheme();
  const [activeSection, setActiveSection] = useState('collection');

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
        <Container maxWidth="lg">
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
            Privacy Policy
          </Typography>
          <Typography variant="body1" sx={{ color: 'grey.400', maxWidth: 640, mx: 'auto', lineHeight: 1.7 }}>
            At <strong>Rents.ma</strong>, protecting your personal data and privacy is fundamental to our mission as Morocco&apos;s rental marketplace.
          </Typography>
        </Container>
      </Box>

      {/* Policy Content */}
      <Container maxWidth="lg" sx={{ mt: { xs: 4, md: 6 } }}>
        <Grid container spacing={4}>
          {/* Quick Nav Sidebar (Desktop) */}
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
                TABLE OF CONTENTS
              </Typography>
              <Stack spacing={1}>
                {PRIVACY_SECTIONS.map((sec) => {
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

          {/* Main Privacy Text */}
          <Grid xs={12} md={8}>
            <Stack spacing={3}>
              {PRIVACY_SECTIONS.map((section) => (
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
                    <Typography variant="h5" component="h2" sx={{ fontWeight: 800 }}>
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
