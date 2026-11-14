'use client';

import Stack from '@mui/material/Stack';
import MenuItem from '@mui/material/MenuItem';
import { useTranslation } from 'react-i18next';
import { RHFTextField } from 'src/components/hook-form';

export default function TravelCheckOutShippingForm() {
  const { t } = useTranslation();

  return (
    <Stack spacing={5}>
      <div>
        <Stack spacing={2.5}>
          {/* Row 1: First Name & Last Name */}
          <Stack spacing={{ xs: 2.5, md: 2 }} direction={{ xs: 'column', md: 'row' }}>
            <RHFTextField name="billingAddress.firstName" label={t('FirstName')} />
            <RHFTextField name="billingAddress.lastName" label={t('LastName')} />
          </Stack>

          {/* Row 2: Gender & Age */}
          <Stack spacing={{ xs: 2.5, md: 2 }} direction={{ xs: 'column', md: 'row' }}>
            <RHFTextField
              name="billingAddress.gender"
              label={t('Gender')}
              select
              SelectProps={{ native: false }}
            >
              <MenuItem value="male">{t('Male')}</MenuItem>
              <MenuItem value="female">{t('Female')}</MenuItem>
            </RHFTextField>

            <RHFTextField
              name="billingAddress.age"
              label={t('Age')}
              type="number"
              inputProps={{ min: 16, max: 100 }}
            />
          </Stack>

          {/* Row 3: Nationality & Current City in Morocco */}
          <Stack spacing={{ xs: 2.5, md: 2 }} direction={{ xs: 'column', md: 'row' }}>
            <RHFTextField
              name="billingAddress.nationality"
              label={t('Nationality')}
              placeholder={t('e.g., French, British, Moroccan')}
            />

            <RHFTextField
              name="billingAddress.phoneNumber"
              label={t('PhoneNumber')}
              placeholder={t('e.g. +212 612 345 678')}
              helperText={t('Include country code starting with +')}
            />

          </Stack>




            <RHFTextField name="billingAddress.email" label={t('Email')} />




            <Stack spacing={{ xs: 2.5, md: 2 }} direction={{ xs: 'column', md: 'row' }}>
              <RHFTextField
                name="billingAddress.fullAddress"
                label={t('Hotel / Riad / Stay Name')}
                placeholder={t('e.g., Surf Oasis Riad Tamraght')}
                sx={{
                  flex: { xs: '1 1 auto', md: 6 } // 70% proportional layout weight on desktop
                }}
              />

              <RHFTextField
                name="billingAddress.city"
                label={t('City')}
                placeholder={t('e.g., Taghazout, Tamraght')}
                sx={{
                  flex: { xs: '1 1 auto', md: 4 } // 30% proportional layout weight on desktop
                }}
              />
            </Stack>

        </Stack>
      </div>
    </Stack>
  );
}
