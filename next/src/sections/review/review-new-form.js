'use client';

import * as Yup from 'yup';
import PropTypes from 'prop-types';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useTranslation } from 'react-i18next';
import { useState } from 'react';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import Typography from '@mui/material/Typography';
import LoadingButton from '@mui/lab/LoadingButton';
import DialogTitle from '@mui/material/DialogTitle';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import FormHelperText from '@mui/material/FormHelperText';
import Alert from '@mui/material/Alert';
import { alpha } from '@mui/material/styles';

// Direct imports: the hook-form index also pulls the slider, code and radio fields (+ yup) into
// every page that shows a sign-in dialog or review form.
import FormProvider from 'src/components/hook-form/form-provider';
import RHFTextField from 'src/components/hook-form/rhf-text-field';
import CrudService from 'src/services/cruds-service';
import StarFilledIcon from 'src/assets/icons/StarFilledIcon';

const RATING_LABELS = {
  1: 'Poor',
  2: 'Fair',
  3: 'Good',
  4: 'Very Good',
  5: 'Excellent',
};

function CustomRatingInput({ value, onChange }) {
  const [hover, setHover] = useState(0);
  const activeRating = hover || value;

  return (
    <Stack direction="row" alignItems="center" spacing={1.5}>
      <Stack direction="row" spacing={0.75}>
        {Array.from({ length: 5 }).map((_, index) => {
          const ratingValue = index + 1;
          const isFilled = ratingValue <= activeRating;

          return (
            <Box
              key={index}
              component="button"
              type="button"
              onMouseEnter={() => setHover(ratingValue)}
              onMouseLeave={() => setHover(0)}
              onClick={() => onChange(ratingValue)}
              sx={{
                cursor: 'pointer',
                background: 'none',
                border: 'none',
                p: 0.5,
                borderRadius: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'transform 0.15s ease-in-out',
                '&:hover': {
                  transform: 'scale(1.2)',
                },
              }}
            >
              <StarFilledIcon width={28} height={28} color={isFilled ? '#FFAB00' : '#E0E0E0'} />
            </Box>
          );
        })}
      </Stack>

      {activeRating > 0 && (
        <Typography
          variant="subtitle2"
          sx={{
            px: 1.5,
            py: 0.25,
            borderRadius: '12px',
            bgcolor: (theme) => alpha(theme.palette.amber?.[500] || '#FFAB00', 0.12),
            color: '#B76E00',
            fontWeight: 700,
            fontSize: '0.8rem',
          }}
        >
          {RATING_LABELS[activeRating]}
        </Typography>
      )}
    </Stack>
  );
}

CustomRatingInput.propTypes = {
  value: PropTypes.number.isRequired,
  onChange: PropTypes.func.isRequired,
};

export default function ReviewNewForm({ open, onClose, category, url, ...other }) {
  const { t } = useTranslation();
  const [errorMessage, setErrorMessage] = useState('');

  const defaultValues = {
    rating: 0,
    review: '',
  };

  const urlPattern = /(https?:\/\/[^\s]+)/;

  const NewReviewSchema = Yup.object().shape({
    rating: Yup.number()
      .required('Rating is required')
      .min(1, 'Please select a star rating')
      .max(5, 'Rating must be between 1 and 5'),
    review: Yup.string()
      .required('Review text is required')
      .max(500, 'Review cannot exceed 500 characters')
      .test('no-url', 'Review cannot contain URLs', (value) => !urlPattern.test(value)),
  });

  const methods = useForm({
    resolver: yupResolver(NewReviewSchema),
    defaultValues,
  });

  const {
    reset,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = methods;

  const onSubmit = handleSubmit(async (data) => {
    try {
      setErrorMessage('');
      const payload = {
        description: data.review,
        rating: data.rating,
      };

      await CrudService.createReview(payload, category, url);
      reset();
      onClose();
      // show the new review: the app router has no router.reload() (it threw after a successful
      // post, so the review never appeared until the visitor reloaded the page)
      window.location.reload();
    } catch (error) {
      // the HTTP helper throws the response body ({ message, errors }), not an axios error, so
      // every failure used to show "Only verified renters can post reviews."
      const fieldError = error?.errors ? Object.values(error.errors).flat()[0] : null;
      setErrorMessage(t(fieldError || error?.message || 'Your review could not be posted. Please try again.'));
    }
  });

  const handleClose = () => {
    setErrorMessage('');
    reset();
    onClose();
  };

  return (
    <Dialog
      open={open}
      fullWidth
      maxWidth="sm"
      onClose={handleClose}
      slotProps={{
        paper: {
          sx: {
            borderRadius: 3,
            p: 1,
          },
        },
      }}
      {...other}
    >
      <FormProvider methods={methods} onSubmit={onSubmit}>
        <DialogTitle sx={{ typography: 'h4', fontWeight: 700, pb: 1 }}>
          {t('Write a Verified Review')}
        </DialogTitle>

        <DialogContent sx={{ py: 2 }}>
          <Stack spacing={3}>
            {errorMessage && (
              <Alert severity="error" onClose={() => setErrorMessage('')} sx={{ borderRadius: 2 }}>
                {errorMessage}
              </Alert>
            )}

            <Box
              sx={{
                p: 2,
                borderRadius: 2,
                bgcolor: (theme) => alpha(theme.palette.primary.main, 0.03),
                border: (theme) => `1px solid ${alpha(theme.palette.grey[500], 0.12)}`,
              }}
            >
              <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>
                {t('Your rating')} :
              </Typography>
              <Controller
                name="rating"
                control={control}
                render={({ field }) => (
                  <CustomRatingInput value={Number(field.value)} onChange={field.onChange} />
                )}
              />
              {!!errors.rating && (
                <FormHelperText error sx={{ mt: 1 }}>
                  {errors.rating?.message && t(errors.rating.message)}
                </FormHelperText>
              )}
            </Box>

            <RHFTextField
              multiline
              rows={4}
              name="review"
              label={t('Review')}
              placeholder={t('Share details about your rental experience...')}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                },
              }}
            />
          </Stack>
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button variant="outlined" onClick={handleClose} color="inherit" sx={{ borderRadius: 1.5 }}>
            {t('Cancel')}
          </Button>
          <LoadingButton
            type="submit"
            variant="contained"
            color="primary"
            loading={isSubmitting}
            sx={{ borderRadius: 1.5, px: 3, fontWeight: 700 }}
          >
            {t('Post Review')}
          </LoadingButton>
        </DialogActions>
      </FormProvider>
    </Dialog>
  );
}

ReviewNewForm.propTypes = {
  open: PropTypes.bool,
  onClose: PropTypes.func,
  category: PropTypes.string.isRequired,
  url: PropTypes.string.isRequired,
};
