'use client';

import PropTypes from 'prop-types';
import { Controller, useFormContext } from 'react-hook-form';

import Box from '@mui/material/Box';
import Radio from '@mui/material/Radio';
import Stack from '@mui/material/Stack';
import { alpha } from '@mui/material/styles';
import RadioGroup from '@mui/material/RadioGroup';
import FormControlLabel, { formControlLabelClasses } from '@mui/material/FormControlLabel';

import Iconify from 'src/components/iconify';
import { RHFTextField } from 'src/components/hook-form';
import { useTranslate } from 'src/locales/use-locales';

// ----------------------------------------------------------------------

// ⚡ ORDER SWAPPED: Pay on Delivery is now first to make it the default selection path
const PAYMENT_OPTIONS = [
  {
    // Was "vehicle hand-over… or TPE/POS terminal": wrong for surf gear or storage, and most
    // providers have no card terminal. Same wording as the booking box and the help centre.
    label: 'Pay the company',
    value: 'ondelivery',
    description: 'Nothing to pay online. You pay the company at pickup or delivery, in cash or as agreed with them.',
    // Activities, tours and services: no pickup or delivery
    descriptionStart: 'Nothing to pay online. You pay the company on site, in cash or as agreed with them.',
  },
  // {
  //   label: 'Pay Online',
  //   value: 'creditcard',
  //   description: 'Secure instant payment using Mastercard, Visa, or international debit cards.',
  // },
];

// ----------------------------------------------------------------------

export default function TravelCheckOutPaymentForm({ start = false }) {
  const { control } = useFormContext();

  return (
    <Controller
      name="paymentMethods.methods"
      control={control}
      render={({ field }) => (
        <RadioGroup {...field}>
          <Stack spacing={3}>
            {PAYMENT_OPTIONS.map((option, index) => (
              <OptionItem
                key={index}
                option={start && option.descriptionStart ? { ...option, description: option.descriptionStart } : option}
                selected={option.value === field.value}
                isCredit={option.value === 'creditcard' && option.value === field.value}
              />
            ))}
          </Stack>
        </RadioGroup>
      )}
    />
  );
}

TravelCheckOutPaymentForm.propTypes = {
  start: PropTypes.bool,
};

// ----------------------------------------------------------------------

function OptionItem({ option, isCredit, selected }) {
  const { t } = useTranslate();
  const { value, label, description } = option;

  const renderLabel = (
    <Stack direction="row" alignItems="flex-start" spacing={1.5}>
      <Stack spacing={0.5} flexGrow={1} sx={{ minWidth: 0 }}>
        <Box component="span" sx={{ typography: 'subtitle1' }}>
          {t(label)}
        </Box>

        <Box component="span" sx={{ typography: 'caption', color: 'text.secondary' }}>
          {t(description)}
        </Box>
      </Stack>

      <Stack spacing={1} direction="row" alignItems="center" sx={{ flexShrink: 0 }}>
        {value === 'creditcard' ? (
          <>
            <Iconify icon="logos:mastercard" width={24} />
            <Iconify icon="logos:visa" width={24} />
          </>
        ) : (
          <>
            {/* One cash icon in a soft badge: two bare icons squeezed the text on phones */}
            <Box
              sx={{
                width: 40,
                height: 40,
                borderRadius: 1.5,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'success.dark',
                bgcolor: (theme) => alpha(theme.palette.success.main, 0.12),
              }}
            >
              <Iconify icon="solar:hand-money-bold-duotone" width={24} />
            </Box>
          </>
        )}
      </Stack>
    </Stack>
  );

  return (
    <Box
      sx={{
        borderRadius: 1,
        border: (theme) => `solid 1px ${alpha(theme.palette.grey[500], 0.24)}`,
        ...(selected && {
          boxShadow: (theme) => `0 0 0 2px ${theme.palette.text.primary}`,
        }),
      }}
    >
      <FormControlLabel
        value={value}
        control={
          <Radio
            disableRipple
            checkedIcon={<Iconify icon="carbon:checkmark-outline" />}
            sx={{ mx: 1 }}
          />
        }
        label={renderLabel}
        sx={{
          m: 0,
          py: 2,
          pr: 2.5,
          width: 1,
          [`& .${formControlLabelClasses.label}`]: {
            width: 1,
          },
        }}
      />

      {isCredit && <NewCardForm />}
    </Box>
  );
}

OptionItem.propTypes = {
  isCredit: PropTypes.bool,
  option: PropTypes.shape({
    label: PropTypes.string,
    value: PropTypes.string,
    description: PropTypes.string,
  }),
  selected: PropTypes.bool,
};

// ----------------------------------------------------------------------

function NewCardForm() {
  const { t } = useTranslate();

  return (
    <Stack spacing={2.5} sx={{ px: 3, pb: 3 }}>
      <RHFTextField
        name="paymentMethods.card.cardNumber"
        label={t('Card Number')}
        placeholder="XXXX XXXX XXXX XXXX"
      />

      <RHFTextField
        name="paymentMethods.card.cardHolder"
        label={t('Card Holder')}
        placeholder="JOHN DOE"
      />

      <Stack spacing={2} direction="row">
        <RHFTextField
          name="paymentMethods.card.expirationDate"
          label={t('Expiration Date')}
          placeholder="MM/YY"
        />
        <RHFTextField name="paymentMethods.card.ccv" label="CVV/CVC" placeholder="***" />
      </Stack>

      <Stack
        direction="row"
        alignItems="center"
        sx={{ typography: 'caption', color: 'text.disabled' }}
      >
        <Iconify icon="carbon:locked" sx={{ mr: 0.5 }} />
        {t('Your transaction is secured with SSL encryption')}
      </Stack>
    </Stack>
  );
}
