'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Paper from '@mui/material/Paper';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import Collapse from '@mui/material/Collapse';
import { alpha } from '@mui/material/styles';

import Iconify from 'src/components/iconify';
import CrudService from 'src/services/cruds-service';

import EcommerceAccountPaymentCard from '../components/dashboard/account/dashboard-payment-card';
import EcommerceAccountNewCardForm from '../components/dashboard/account/dashboard-new-card-form';

// Default card options fallback
const FALLBACK_CARD_OPTIONS = [
  {
    id: 1,
    value: 'paypal',
    label: 'Paypal',
    cardNumber: '2904 1902 1802 1234',
    cardHolder: 'Account Owner',
    expirationDate: '08/26',
    isPrimary: false,
  },
  {
    id: 2,
    value: 'mastercard',
    label: 'Mastercard',
    cardNumber: '2904 1902 1802 5678',
    cardHolder: 'Account Owner',
    expirationDate: '11/27',
    isPrimary: true,
  },
  {
    id: 3,
    value: 'visa',
    label: 'Visa',
    cardNumber: '2904 1902 1802 7890',
    cardHolder: 'Account Owner',
    expirationDate: '03/28',
    isPrimary: false,
  },
];

export default function DashboardPaymentView() {
  const { t } = useTranslation();
  const [showAddForm, setShowAddForm] = useState(false);

  // Fetch saved payment fronts/methods using React Query
  const { data: paymentMethodsData, isLoading } = useQuery({
    queryKey: ['paymentMethods'],
    queryFn: () => CrudService.getPaymentfronts(),
  });

  // Fallback to static cards if server list is empty or loading
  const cardList = paymentMethodsData?.data?.length
    ? paymentMethodsData.data
    : FALLBACK_CARD_OPTIONS;

  return (
    <Stack spacing={4} sx={{ pb: 6 }}>
      {/* Title Header */}
      <Box>
        <Typography variant="h5" sx={{ fontWeight: 700 }}>
          {t('PaymentMethod')}
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
          {t('Manage your saved payment methods and billing preferences.')}
        </Typography>
      </Box>

      {/* Main Payment Container */}
      <Paper
        elevation={0}
        sx={{
          p: { xs: 2.5, md: 4 },
          borderRadius: 3,
          border: (theme) => `solid 1px ${alpha(theme.palette.grey[500], 0.12)}`,
          boxShadow: (theme) => `0 8px 24px -4px ${alpha(theme.palette.common.black, 0.04)}`,
          bgcolor: 'background.paper',
        }}
      >
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          sx={{ mb: 3 }}
        >
          <Typography variant="h6" sx={{ fontWeight: 700 }}>
            {t('Saved Cards')}
          </Typography>

          <Button
            size="medium"
            variant={showAddForm ? 'outlined' : 'contained'}
            color={showAddForm ? 'inherit' : 'primary'}
            startIcon={
              <Iconify icon={showAddForm ? 'mingcute:close-line' : 'mingcute:add-line'} />
            }
            onClick={() => setShowAddForm((prev) => !prev)}
            sx={{ borderRadius: 2 }}
          >
            {showAddForm ? t('Cancel') : t('AddCard')}
          </Button>
        </Stack>

        <Divider sx={{ borderStyle: 'dashed', mb: 3 }} />

        {/* Payment Cards Grid */}
        <Box
          gap={3}
          display="grid"
          gridTemplateColumns={{ xs: 'repeat(1, 1fr)', md: 'repeat(2, 1fr)' }}
        >
          {cardList.map((card) => (
            <EcommerceAccountPaymentCard key={card.id} card={card} />
          ))}
        </Box>

        {/* Collapsible Add New Card Form */}
        <Collapse in={showAddForm} timeout="auto" unmountOnExit>
          <Box
            sx={{
              mt: 4,
              pt: 3,
              borderTop: (theme) => `dashed 1px ${alpha(theme.palette.grey[500], 0.2)}`,
            }}
          >
            <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
              {t('Add New Payment Method')}
            </Typography>

            <EcommerceAccountNewCardForm />

            <Stack direction="row" justifyContent="flex-end" spacing={2} sx={{ mt: 3 }}>
              <Button
                variant="outlined"
                color="inherit"
                onClick={() => setShowAddForm(false)}
                sx={{ borderRadius: 2 }}
              >
                {t('Cancel')}
              </Button>
              <Button
                color="primary"
                size="large"
                variant="contained"
                sx={{ borderRadius: 2, px: 4 }}
              >
                {t('Save')}
              </Button>
            </Stack>
          </Box>
        </Collapse>
      </Paper>
    </Stack>
  );
}
