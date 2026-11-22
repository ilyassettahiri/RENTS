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
          Rents.ma is not an owner, operator, or direct provider of listed vehicles, real estate, or equipment, unless explicitly stated. Contracts for lease or usage are formed directly between the Host and the Renter.
        </Typography>
      </>
    ),
  },
  {
    id: 'bookings-payments',
    title: '3. Bookings, Payment & Deposits',
    icon: 'solar:card-send-bold-duotone',
    content: (
      <>
        <Typography variant="body1" paragraph color="text.secondary">
          Prices on Rents.ma are set by each rental provider and shown in Moroccan Dirham (MAD). Amounts shown in
          other currencies (for example € or $) are approximate and for guidance only.
        </Typography>
        <Stack spacing={1.5} component="ul" sx={{ pl: 3, color: 'text.secondary', typography: 'body2' }}>
          <li>
            <strong>Booking Confirmation:</strong> Your booking is confirmed once you submit it and receive a
            confirmation email. The provider may cancel a booking they cannot honour; you will then be notified by
            email (see section 4).
          </li>
          <li>
            <strong>Price:</strong> The total shown before you book is the listing&apos;s price multiplied by the
            number of rental days, or the price for one booking for listings priced per hour, trip or tour. Any
            discount code accepted at checkout is included in that total.
          </li>
          <li>
            <strong>Payment:</strong> Unless the checkout states otherwise, nothing is paid on Rents.ma. You pay the
            provider directly at pickup or delivery, in cash or as agreed with them. Ask the provider for a receipt.
          </li>
          <li>
            <strong>No Booking Fees:</strong> Rents.ma does not charge renters any booking or service fee.
          </li>
          <li>
            <strong>Security Deposits:</strong> Some providers require a security deposit, for example for vehicles.
            The amount and conditions are set by the provider and shown on the listing or given by them. The deposit
            is agreed and settled directly between you and the provider; Rents.ma does not take or hold it.
          </li>
        </Stack>
      </>
    ),
  },
  {
    id: 'cancellations',
    title: '4. Cancellations & Changes',
    icon: 'solar:restart-square-bold-duotone',
    content: (
      <>
        <Stack spacing={1.5} component="ul" sx={{ pl: 3, color: 'text.secondary', typography: 'body2' }}>
          <li>
            <strong>Free Cancellation:</strong> You can cancel free of charge from your account until 24 hours before
            the scheduled start of the booking.
          </li>
          <li>
            <strong>Less Than 24 Hours Before:</strong> The booking can no longer be cancelled online. Contact the
            provider directly; any conditions are agreed with them.
          </li>
          <li>
            <strong>Changes:</strong> To change dates or details, contact the provider. Where the change is not
            possible, you can cancel (within the period above) and make a new booking.
          </li>
          <li>
            <strong>Cancellation by the Provider:</strong> If a provider cancels your booking, you receive an email and
            the booking shows as cancelled in your account. You can then book another listing.
          </li>
          <li>
            <strong>Refunds:</strong> Since nothing is paid on Rents.ma in advance, there is normally nothing to
            refund. If you paid a provider directly, any refund is a matter between you and that provider.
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
            label="Updated November 2026"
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
