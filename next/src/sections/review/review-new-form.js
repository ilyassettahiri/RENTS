'use client';

import * as Yup from 'yup';
import PropTypes from 'prop-types';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useRouter } from 'src/routes/hooks';
import { useTranslation } from 'react-i18next';

import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import Typography from '@mui/material/Typography';
import LoadingButton from '@mui/lab/LoadingButton';
import DialogTitle from '@mui/material/DialogTitle';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import FormHelperText from '@mui/material/FormHelperText';

import FormProvider, { RHFTextField } from 'src/components/hook-form';
import CrudService from 'src/services/cruds-service';

import { useState } from 'react';
import StarFilledIcon from 'src/assets/icons/StarFilledIcon';

// ----------------------------------------------------------------------
// Custom interactive rating input component
function CustomRatingInput({ value, onChange }) {
  const [hover, setHover] = useState(0);

  return (
    <Stack direction="row" spacing={0.5}>
      {Array.from({ length: 5 }).map((_, index) => {
        const ratingValue = index + 1;
        // Use hover value if available; otherwise, use the current value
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
// ----------------------------------------------------------------------

export default function ReviewNewForm({ onClose, category, url, ...other }) {
  const { t } = useTranslation();
  const router = useRouter();

  const defaultValues = {
    rating: 0,
    review: '',
    name: '',
    email: '',
  };

  // Regular expression to check for URLs
  const urlPattern = /(https?:\/\/[^\s]+)/;

  const NewReviewSchema = Yup.object().shape({
    name: Yup.string()
      .required('Name is required')
      .max(255, 'Name cannot exceed 255 characters')
      .test('no-url', 'Name cannot contain a URL', (value) => !urlPattern.test(value)),
    rating: Yup.number()
      .required('Rating is required')
      .min(1, 'Rating must be greater than or equal to 1')
      .max(5, 'Rating must be less than or equal to 5'),
    review: Yup.string()
      .required('Review is required')
      .max(255, 'Review cannot exceed 255 characters')
      .test('no-url', 'Review cannot contain a URL', (value) => !urlPattern.test(value)),
    email: Yup.string()
      .required('Email is required')
      .email('That is not a valid email')
      .max(255, 'Email cannot exceed 255 characters'),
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
      const payload = {
        ...data,
        description: data.review,
        rating: data.rating,
      };

      await CrudService.createReview(payload, category, url);
      reset();
      onClose();
      router.reload();
    } catch (error) {
      console.error(error);
    }
  });

  return (
    <Dialog fullWidth maxWidth="sm" onClose={onClose} {...other}>
      <FormProvider methods={methods} onSubmit={onSubmit}>
        <DialogTitle sx={{ typography: 'h3', pb: 3 }}>Review</DialogTitle>
        <DialogContent sx={{ py: 0 }}>
          <Stack spacing={2.5}>
            <div>
              <Typography variant="subtitle2" gutterBottom>
                {t('Yourrating')} :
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
            <RHFTextField multiline rows={3} name="review" label={t('Review')} />
            <RHFTextField name="name" label={t('Name')} />
            <RHFTextField name="email" label={t('Emailaddress')} />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button variant="outlined" onClick={onClose} color="inherit">
            {t('Cancel')}
          </Button>
          <LoadingButton color="inherit" type="submit" variant="contained" loading={isSubmitting}>
            {t('PostReview')}
          </LoadingButton>
        </DialogActions>
      </FormProvider>
    </Dialog>
  );
}

ReviewNewForm.propTypes = {
  onClose: PropTypes.func,
  category: PropTypes.string.isRequired,
  url: PropTypes.string.isRequired,
};
