'use client';

import { useCallback, Fragment } from 'react';
import Box from '@mui/material/Box';

import Autocomplete from '@mui/material/Autocomplete';
import TextField    from '@mui/material/TextField';

import Radio from '@mui/material/Radio';
import Stack from '@mui/material/Stack';
import Badge from '@mui/material/Badge';
import Drawer from '@mui/material/Drawer';
import Button from '@mui/material/Button';
import Collapse from '@mui/material/Collapse';
import { useTranslation } from 'react-i18next';
import Divider from '@mui/material/Divider';
import Tooltip from '@mui/material/Tooltip';
import Checkbox from '@mui/material/Checkbox';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import FormControlLabel from '@mui/material/FormControlLabel';
import PropTypes from 'prop-types';
import FilterPrice from 'src/sections/store/product/filters/filter-price';
import { useBoolean } from 'src/hooks/use-boolean';
import Iconify from 'src/components/iconify';
import Scrollbar from 'src/components/scrollbar';
import StarFilledIcon from 'src/assets/icons/StarFilledIcon';
import FilterIcon from 'src/assets/icons/FilterIcon';


export function ProductFilters({ open, onOpen, onClose, canReset, filters, options, resultCount }) {
  const marksLabel = [...Array(21)].map((_, index) => {
    const value = index * 10;
    const firstValue = index === 0 ? `$${value}` : `${value}`;
    return { value, label: index % 4 ? '' : firstValue };
  });

  const handleFilterGender = useCallback(
    (newValue) => {
      const checked = filters.state.gender.includes(newValue)
        ? filters.state.gender.filter((value) => value !== newValue)
        : [...filters.state.gender, newValue];
      filters.setState({ gender: checked });
    },
    [filters]
  );

  const handleFilterCategory = useCallback(
    (newValue) => {
      filters.setState({ category: newValue });
    },
    [filters]
  );

  const { t } = useTranslation();

  const handleFilterStartPrice = useCallback(
    (event) => {
      const newStartPrice = Number(event.target.value);
      filters.setState({ priceRange: { start: newStartPrice, end: filters.state.priceRange.end } });
    },
    [filters]
  );

  const handleFilterEndPrice = useCallback(
    (event) => {
      const newEndPrice = Number(event.target.value);
      filters.setState({ priceRange: { start: filters.state.priceRange.start, end: newEndPrice } });
    },
    [filters]
  );

  const handleFilterRating = useCallback(
    (newValue) => {
      filters.setState({ rating: newValue });
    },
    [filters]
  );

  const renderHead = (
    <>
      <Box display="flex" alignItems="center" sx={{ py: 2, pr: 1, pl: 2.5 }}>



        <IconButton onClick={onClose} aria-label={t('Close')}>
          <Iconify icon="mingcute:close-line" />
        </IconButton>

        <Tooltip title={t('Reset')}>
          <IconButton onClick={filters.onResetState} aria-label={t('Reset')}>
            <Badge color="error" variant="dot" invisible={!canReset}>
              <Iconify icon="solar:restart-bold" />
            </Badge>
          </IconButton>
        </Tooltip>
      </Box>
      <Divider  />
    </>
  );




  const renderPrice = (
    <Block title={t('Price')}>
      <Box display="flex" flexDirection="column">
        <FilterPrice
          // priceRange is { start, end }: [0] / [1] were undefined, so the fields were uncontrolled
          // and "Reset" cleared the filter but left the typed price showing
          filterPrice={{ start: filters.state.priceRange.start, end: filters.state.priceRange.end }}
          onChangeStartPrice={handleFilterStartPrice}
          onChangeEndPrice={handleFilterEndPrice}
          sx={{ my: 2, alignSelf: 'center', width: '100%' }}
        />
      </Box>
    </Block>
  );

  const renderRating = (
    <Block title={t('Rating')}>
      <Box display="flex" flexDirection="column">
        {options.ratings.map((item, index) => (
          <Box
            key={item}
            onClick={() => handleFilterRating(item)}
            sx={{
              mb: 1,
              gap: 1,
              ml: -1,
              p: 0.5,
              display: 'flex',
              borderRadius: 1,
              cursor: 'pointer',
              typography: 'body2',
              alignItems: 'center',
              '&:hover': { opacity: 0.48 },
              ...(filters.state.rating === item && {
                bgcolor: 'action.selected',
              }),
            }}
          >
            {/* Custom star display replacing the MUI Rating component */}
            <Stack direction="row" spacing={0.5} sx={{ mr: 1 }}>
              {Array.from({ length: 5 }).map((_, idx) => {
                // Compute number of filled stars from (4 - index)
                const filledStars = 4 - index;
                const starColor = idx < filledStars ? '#FFAB00' : '#ccc';
                return <StarFilledIcon key={idx} width={16} color={starColor} />;
              })}
            </Stack>
            {t('& Up')}
          </Box>
        ))}
      </Box>
    </Block>
  );





  const renderers = {
    modelSearch: (
      <Block title={t('Model')}>
        <Autocomplete
          freeSolo
          options={options.models || []}
          inputValue={filters.state.model}
          onInputChange={(_, v) => filters.setState({ model: v })}
          renderInput={params => (
            <TextField {...params} placeholder={t('Search model…')} size="small" fullWidth />
          )}
        />
      </Block>
    ),

    transmission: (
      <Block title={t('Transmission')}>
        <Box display="flex" flexDirection="column">
          {(options.transmissions || []).map(tn => {
            const checked = filters.state.transmission === tn;
            return (
              <FormControlLabel
                key={tn}
                control={
                  <Radio
                    checked={checked}
                    onClick={() => filters.setState({ transmission: tn })}
                  />
                }
                label={tn}
              />
            );
          })}
        </Box>
      </Block>
    ),

    fuelType: (
      <Block title={t('Fuel Type')}>
        <Box display="flex" flexDirection="column">
          {(options.fuelTypes || []).map(ft => {
            const checked = filters.state.fuelType === ft;
            return (
              <FormControlLabel
                key={ft}
                control={
                  <Radio
                    checked={checked}
                    onClick={() => filters.setState({ fuelType: ft })}
                  />
                }
                label={ft}
              />
            );
          })}
        </Box>
      </Block>
    ),

    doors: (
      <Block title={t('Number Of Doors')}>
        <Box display="flex" flexDirection="column">
          {(options.doorCounts || []).map(dc => {

            const checked = filters.state.doors === dc;
            return (
              <FormControlLabel
                key={dc}
                control={
                  <Radio
                    checked={checked}
                    onClick={() => filters.setState({ doors: dc })}
                  />
                }
                label={dc}
              />
            );
          })}
        </Box>
      </Block>
    ),

    seats: (
      <Block title={t('Seats')}>
        <Box display="flex" flexDirection="column">
          {(options.seatCounts || []).map(sc => {
            const checked = filters.state.seats === sc;
            return (
              <FormControlLabel
                key={sc}
                control={
                  <Radio
                    checked={checked}
                    onClick={() => filters.setState({ seats: sc })}
                  />
                }
                label={sc}
              />
            );
          })}
        </Box>
      </Block>
    ),

    price: renderPrice,     // your existing renderPrice block
    ratings: renderRating,  // your existing renderRating block
  };



  return (
    <>
      <Button
        disableRipple
        color="primary"
        variant="contained"

        sx={{ px: 7, py: 1.2 }}
        endIcon={
          <Badge color="error" variant="dot" invisible={!canReset}>
            <FilterIcon />
          </Badge>
        }
        onClick={onOpen}
      >
        {t('filters')}
      </Button>
      <Drawer
        anchor="right"
        open={open}
        onClose={onClose}
        slotProps={{ backdrop: { invisible: true } }}
        PaperProps={{
          sx: {
            width: { xs: '90%', md: '50%' },
            maxWidth: 660,
          },
        }}
      >
        {renderHead}
        <Scrollbar sx={{ px: 2.5, py: 3 }}>
          <Stack spacing={3}>


          {options.filters.map((key) => (
             <Fragment key={key}>
               {renderers[key]}
               <Divider sx={{ borderStyle: 'dashed' }} />
             </Fragment>
           ))}


          </Stack>
        </Scrollbar>

        {/* Back to the results with the live count (closing was only the small x at the top) */}
        {typeof resultCount === 'number' && (
          <Box sx={{ p: 2, borderTop: (theme) => `1px solid ${theme.palette.divider}` }}>
            <Button fullWidth size="large" variant="contained" onClick={onClose}>
              {resultCount > 0
                ? t('Show results ({{count}})', { count: resultCount })
                : t('No results: change the filters')}
            </Button>
          </Box>
        )}
      </Drawer>
    </>
  );
}

ProductFilters.propTypes = {
  open: PropTypes.bool.isRequired,
  onOpen: PropTypes.func.isRequired,
  onClose: PropTypes.func.isRequired,
  resultCount: PropTypes.number,
  canReset: PropTypes.bool.isRequired,
  filters: PropTypes.shape({
    state: PropTypes.shape({
      // common filters
      gender:     PropTypes.arrayOf(PropTypes.string).isRequired,
      category:   PropTypes.string.isRequired,
      priceRange: PropTypes.shape({
        start: PropTypes.number.isRequired,
        end:   PropTypes.number.isRequired,
      }).isRequired,
      rating:     PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
      // cars-specific
      model:        PropTypes.string,
      transmission: PropTypes.string,
      fuelType:     PropTypes.string,
      doors:        PropTypes.string,
      seats:        PropTypes.string,
      // villas-specific
      rooms:     PropTypes.arrayOf(PropTypes.string),
      amenities: PropTypes.arrayOf(PropTypes.string),
    }).isRequired,
    setState:     PropTypes.func.isRequired,
    onResetState: PropTypes.func.isRequired,
  }).isRequired,

  options: PropTypes.shape({
    filters:       PropTypes.arrayOf(PropTypes.string).isRequired,
    // cars UI options
    models:        PropTypes.arrayOf(PropTypes.string),
    transmissions: PropTypes.arrayOf(PropTypes.string),
    fuelTypes:     PropTypes.arrayOf(PropTypes.string),
    doorCounts:    PropTypes.arrayOf(PropTypes.string),
    seatCounts:    PropTypes.arrayOf(PropTypes.string),
    // default UI options
    price:         PropTypes.bool,
    ratings:       PropTypes.arrayOf(PropTypes.string),
    // villas UI options
    rooms:         PropTypes.arrayOf(PropTypes.string),
    amenities:     PropTypes.arrayOf(PropTypes.string),
  }).isRequired,
};


function Block({ title, children, ...other }) {
  const contentOpen = useBoolean(true);
  return (
    <Stack alignItems="flex-start" sx={{ width: 1 }} {...other}>
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        onClick={contentOpen.onToggle}
        sx={{ width: 1, cursor: 'pointer' }}
      >
        <Typography variant="h6">{title}</Typography>
        <Iconify
          icon={contentOpen.value ? 'carbon:subtract' : 'carbon:add'}
          sx={{ color: 'text.secondary' }}
        />
      </Stack>
      <Collapse unmountOnExit in={contentOpen.value} sx={{ px: 0.5 }}>
        {children}
      </Collapse>
    </Stack>
  );
}

Block.propTypes = {
  children: PropTypes.node,
  title: PropTypes.string,
};
