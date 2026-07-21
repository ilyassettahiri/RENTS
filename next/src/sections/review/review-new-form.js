'use client';

import * as Yup from 'yup';
import PropTypes from 'prop-types';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useRouter } from 'src/routes/hooks';
import { useTranslation } from 'react-i18next';
import { useState } from 'react';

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

import FormProvider, { RHFTextField } from 'src/components/hook-form';
import CrudService from 'src/services/cruds-service';
import StarFilledIcon from 'src/assets/icons/StarFilledIcon';

// Custom interactive rating input component
function CustomRatingInput({ value, onChange }) {
  const [hover, setHover] = useState(0);

  return (
    <Stack direction="row" spacing={0.5}>
      {Array.from({ length: 5 }).map((_, index) => {
        const ratingValue = index + 1;
        const fillColor = ratingValue <= (hover || value) ? '#FFAB00' : '#ccc';
        return (
          <button
            key={index}
            type="button"
            onMouseEnter={() => setHover(ratingValue)}
            onMouseLeave={() => setHover(0)}
            onClick={() => onChange(ratingValue)}
            style={{
              cursor: 'pointer',
              background: 'none',
              border: 'none',
              padding: 0,
              margin: 0,
            }}
          >
            <StarFilledIcon width={20} color={fillColor} />
          </button>
        );
      })}
    </Stack>
  );
}

CustomRatingInput.propTypes = {
  value: PropTypes.number.isRequired,
  onChange: PropTypes.func.isRequired,
};

export default function ReviewNewForm({ open, onClose, category, url, ...other }) {
  const { t } = useTranslation();
  const router = useRouter();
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
      router.reload();
    } catch (error) {
      // Catch non-verified booking error responses from Laravel
      const backendError = error?.response?.data?.message || t('Only verified renters can post reviews.');
      setErrorMessage(backendError);
    }
  });

  const handleClose = () => {
    setErrorMessage('');
    reset();
    onClose();
  };

  return (
    <Dialog open={open} fullWidth maxWidth="sm" onClose={handleClose} {...other}>
      <FormProvider methods={methods} onSubmit={onSubmit}>
        <DialogTitle sx={{ typography: 'h3', pb: 2 }}>
          {t('Write a Verified Review')}
        </DialogTitle>

        <DialogContent sx={{ py: 1 }}>
          <Stack spacing={2.5}>
            {errorMessage && (
              <Alert severity="error" onClose={() => setErrorMessage('')}>
                {errorMessage}
              </Alert>
            )}

            <div>
              <Typography variant="subtitle2" gutterBottom>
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
                <FormHelperText error>{errors.rating?.message}</FormHelperText>
              )}
            </div>

            <RHFTextField
              multiline
              rows={4}
              name="review"
              label={t('Review')}
              placeholder={t('Share details about your rental experience...')}
            />
          </Stack>
        </DialogContent>

        <DialogActions sx={{ pt: 2 }}>
          <Button variant="outlined" onClick={handleClose} color="inherit">
            {t('Cancel')}
          </Button>
          <LoadingButton color="inherit" type="submit" variant="contained" loading={isSubmitting}>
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
