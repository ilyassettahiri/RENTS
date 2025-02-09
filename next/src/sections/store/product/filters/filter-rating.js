/* eslint-disable import/no-named-as-default, class-methods-use-this */

import PropTypes from 'prop-types';

import Radio from '@mui/material/Radio';
import Stack from '@mui/material/Stack';
import RadioGroup from '@mui/material/RadioGroup';
import FormControlLabel from '@mui/material/FormControlLabel';
import StarFilledIcon from 'src/assets/icons/StarFilledIcon';

// ----------------------------------------------------------------------

const RATINGS = ['up_4_stars', 'up_3_stars', 'up_2_stars'];

export default function FilterRating({ filterRating, onChangeRating, ...other }) {
  return (
    <Stack {...other}>
      <RadioGroup value={filterRating} onChange={onChangeRating}>
        <Stack spacing={2} alignItems="flex-start">
          {RATINGS.map((rating) => {
            // Extract the numeric rating value from the string, e.g. "up_4_stars" => 4
            const ratingValue = Number(rating.split('_')[1]);

            return (
              <FormControlLabel
                key={rating}
                value={rating}
                control={<Radio sx={{ display: 'none' }} />}
                label={
                  <Stack
                    direction="row"
                    alignItems="center"
                    sx={{
                      ...(filterRating === rating && {
                        fontWeight: 'fontWeightSemiBold',
                      }),
                    }}
                  >
                    <Stack
                      direction="row"
                      spacing={0.5}
                      sx={{
                        mr: 1,
                        ...(filterRating === rating && { opacity: 0.48 }),
                      }}
                    >
                      {Array.from({ length: 5 }).map((_, index) => (
                        <StarFilledIcon
                          key={index}
                          width={16}
                          color={index < ratingValue ? '#FFAB00' : '#ccc'}
                        />
                      ))}
                    </Stack>
                    & Up
                  </Stack>
                }
                sx={{
                  m: 0,
                  '&:hover': { opacity: 0.48 },
                }}
              />
            );
          })}
        </Stack>
      </RadioGroup>
    </Stack>
  );
}

FilterRating.propTypes = {
  filterRating: PropTypes.string,
  onChangeRating: PropTypes.func,
};
