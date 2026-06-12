'use client';


import PropTypes from 'prop-types';
import Box from '@mui/material/Box';
import { useTranslation } from 'react-i18next';

import Stack from '@mui/material/Stack';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import Markdown from 'src/components/markdown';





export default function ListingSummary({ specifications, description, category }) {


  const { t } = useTranslation();

  return (
    <Stack spacing={5}>
      <Stack spacing={3}>

        <Box
          sx={{
            rowGap: 2.5,
            columnGap: 3,
            display: 'grid',
            gridTemplateColumns: {
              xs: 'repeat(1, 1fr)',
              sm: 'repeat(2, 1fr)',
            },
          }}
        >
          {specifications && renderSpecificationsByCategory(category, specifications)}
        </Box>
      </Stack>

      <Divider sx={{  my: 3 }} />

      <Stack spacing={2}>

        <Markdown content={description} />
      </Stack>





    </Stack>
  );
}

ListingSummary.propTypes = {
  specifications: PropTypes.object.isRequired, // Assuming specifications is an object with key-value pairs
  description: PropTypes.string.isRequired,
  category: PropTypes.string.isRequired,
};

function renderSpecificationsByCategory(category, specifications) {

  const imageBaseUrl = process.env.NEXT_PUBLIC_IMAGE_BASE_URL;

  const validSpecifications = Object.entries(specifications).filter(
    ([, value]) => value !== null && value !== undefined && value !== ''
  );

  switch (category) {


    case 'activities':
      return validSpecifications.map(([key, value]) => (
        <OverviewItem
          key={key}
          icon={`${imageBaseUrl}/categoryicons/activities/${key}.svg`}
          label={formatLabel(key)}
          text={formatLabel(value)}
        />
      ));

    case 'apartments':
      return validSpecifications.map(([key, value]) => (
        <OverviewItem
          key={key}
          icon={`${imageBaseUrl}/categoryicons/apartments/${key}.svg`}
          label={formatLabel(key)}
          text={formatLabel(value)}
        />
      ));



    case 'boats':
      return validSpecifications.map(([key, value]) => (
        <OverviewItem
          key={key}
          icon={`${imageBaseUrl}/categoryicons/boats/${key}.svg`}
          label={formatLabel(key)}
          text={formatLabel(value)}
        />
      ));



    case 'cameras':
      return validSpecifications.map(([key, value]) => (
        <OverviewItem
          key={key}
          icon={`${imageBaseUrl}/categoryicons/cameras/${key}.svg`}
          label={formatLabel(key)}
          text={formatLabel(value)}
        />
      ));



    case 'caravans':
      return validSpecifications.map(([key, value]) => (
        <OverviewItem
          key={key}
          icon={`${imageBaseUrl}/categoryicons/caravans/${key}.svg`}
          label={formatLabel(key)}
          text={formatLabel(value)}
        />
      ));

    case 'cars':
      return validSpecifications.map(([key, value]) => (
        <OverviewItem
          key={key}
          icon={`${imageBaseUrl}/categoryicons/cars/${key}.svg`}
          label={formatLabel(key)}
          text={formatLabel(value)}
        />
      ));






    case 'electrical-tools':
      return validSpecifications.map(([key, value]) => (
        <OverviewItem
          key={key}
          icon={`${imageBaseUrl}/categoryicons/electricaltools/${key}.svg`}
          label={formatLabel(key)}
          text={formatLabel(value)}
        />
      ));











    case 'mechanical-tools':
      return validSpecifications.map(([key, value]) => (
        <OverviewItem
          key={key}
          icon={`${imageBaseUrl}/categoryicons/mechanicaltools/${key}.svg`}
          label={formatLabel(key)}
          text={formatLabel(value)}
        />
      ));



    case 'motorcycles':
      return validSpecifications.map(([key, value]) => (
        <OverviewItem
          key={key}
          icon={`${imageBaseUrl}/categoryicons/motos/${key}.svg`}
          label={formatLabel(key)}
          text={formatLabel(value)}
        />
      ));



    case 'tours':
      return validSpecifications.map(([key, value]) => (
        <OverviewItem
          key={key}
          icon={`${imageBaseUrl}/categoryicons/tours/${key}.svg`}
          label={formatLabel(key)}
          text={formatLabel(value)}
        />
      ));

    case 'excursions':
      return validSpecifications.map(([key, value]) => (
        <OverviewItem
          key={key}
          icon={`${imageBaseUrl}/categoryicons/excursions/${key}.svg`}
          label={formatLabel(key)}
          text={formatLabel(value)}
        />
      ));






    case 'riads':
      return validSpecifications.map(([key, value]) => (
        <OverviewItem
          key={key}
          icon={`${imageBaseUrl}/categoryicons/riads/${key}.svg`}
          label={formatLabel(key)}
          text={formatLabel(value)}
        />
      ));



    case 'scooters':
      return validSpecifications.map(([key, value]) => (
        <OverviewItem
          key={key}
          icon={`${imageBaseUrl}/categoryicons/scooters/${key}.svg`}
          label={formatLabel(key)}
          text={formatLabel(value)}
        />
      ));

    case 'services':
      return validSpecifications.map(([key, value]) => (
        <OverviewItem
          key={key}
          icon={`${imageBaseUrl}/categoryicons/services/${key}.svg`}
          label={formatLabel(key)}
          text={formatLabel(value)}
        />
      ));





    case 'surf':
      return validSpecifications.map(([key, value]) => (
        <OverviewItem
          key={key}
          icon={`${imageBaseUrl}/categoryicons/surfs/${key}.svg`}
          label={formatLabel(key)}
          text={formatLabel(value)}
        />
      ));



    case 'airport-taxis':
      return validSpecifications.map(([key, value]) => (
        <OverviewItem
          key={key}
          icon={`${imageBaseUrl}/categoryicons/taxiaeroports/${key}.svg`}
          label={formatLabel(key)}
          text={formatLabel(value)}
        />
      ));







    case 'transportation':
      return validSpecifications.map(([key, value]) => (
        <OverviewItem
          key={key}
          icon={`${imageBaseUrl}/categoryicons/transportations/${key}.svg`}
          label={formatLabel(key)}
          text={formatLabel(value)}
        />
      ));

    case 'bicycles':
      return validSpecifications.map(([key, value]) => (
        <OverviewItem
          key={key}
          icon={`${imageBaseUrl}/categoryicons/velos/${key}.svg`}
          label={formatLabel(key)}
          text={formatLabel(value)}
        />
      ));

    case 'villas':
      return validSpecifications.map(([key, value]) => (
        <OverviewItem
          key={key}
          icon={`${imageBaseUrl}/categoryicons/villas/${key}.svg`}
          label={formatLabel(key)}
          text={formatLabel(value)}
        />
      ));

      default:
        return null; // Ensure a return value in the default case
  }
}

function formatLabel(label) {
  return label.replace(/_/g, ' ').replace(/\b\w/g, char => char.toUpperCase());
}

function OverviewItem({ icon, label, text = '-' }) {

  const { t } = useTranslation();


  return (
    <Stack spacing={1.5} direction="row" alignItems="flex-start">

        <img src={icon} alt={label} width={50} height={50} />

      <Stack spacing={0.5}>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
        {t(label)}
        </Typography>
        <Typography>
          {t(text.split(',').join(', '))}
        </Typography>
      </Stack>
    </Stack>
  );
}

OverviewItem.propTypes = {
  icon: PropTypes.string.isRequired,
  label: PropTypes.string.isRequired,
  text: PropTypes.string.isRequired,
};
