'use client';

import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import { alpha } from '@mui/material/styles';

import Markdown from 'src/components/markdown';

// ----------------------------------------------------------------------

// Map category key to image subfolder
const CATEGORY_ICON_FOLDERS = {
  activities: 'activities',
  apartments: 'apartments',
  boats: 'boats',
  caravans: 'caravans',
  cars: 'cars',
  motorcycles: 'motos',
  tours: 'tours',
  excursions: 'excursions',
  riads: 'riads',
  scooters: 'scooters',
  services: 'services',
  surf: 'surfs',
  'airport-taxis': 'taxiaeroports',
  transportation: 'transportations',
  bicycles: 'velos',
  villas: 'villas',
};

export default function ListingSummary({ specifications, description, category }) {
  const { t } = useTranslation();

  const renderedSpecs = specifications
    ? renderSpecificationsByCategory(category, specifications)
    : null;

  return (
    <Stack spacing={4} sx={{ py: 1 }}>
      {/* Specifications Grid */}
      {renderedSpecs && renderedSpecs.length > 0 && (
        <Stack spacing={2.5}>
          <Typography variant="h5" sx={{ fontWeight: 700 }}>
            {t('Specifications')}
          </Typography>

          <Box
            sx={{
              display: 'grid',
              gap: 2,
              gridTemplateColumns: {
                xs: 'repeat(1, 1fr)',
                sm: 'repeat(2, 1fr)',
                md: 'repeat(3, 1fr)',
              },
            }}
          >
            {renderedSpecs}
          </Box>
        </Stack>
      )}

      {renderedSpecs && renderedSpecs.length > 0 && description && (
        <Divider sx={{ borderStyle: 'dashed', opacity: 0.6 }} />
      )}

      {/* Description / Overview Section */}
      {description && (
        <Stack spacing={2}>
          <Typography variant="h5" sx={{ fontWeight: 700 }}>
            {t('Overview')}
          </Typography>

          <Box
            sx={{
              p: { xs: 2.5, md: 3 },
              borderRadius: 2.5,
              bgcolor: (theme) => alpha(theme.palette.grey[500], 0.04),
              border: (theme) => `1px solid ${alpha(theme.palette.grey[500], 0.12)}`,
            }}
          >
            <Markdown content={description} />
          </Box>
        </Stack>
      )}
    </Stack>
  );
}

ListingSummary.propTypes = {
  specifications: PropTypes.object,
  description: PropTypes.string,
  category: PropTypes.string,
};

// ----------------------------------------------------------------------

function renderSpecificationsByCategory(category, specifications) {
  const imageBaseUrl = process.env.NEXT_PUBLIC_IMAGE_BASE_URL || '';
  const folder = CATEGORY_ICON_FOLDERS[category];

  if (!folder || !specifications) return null;

  const validSpecifications = Object.entries(specifications).filter(
    ([, value]) => value !== null && value !== undefined && value !== ''
  );

  return validSpecifications.map(([key, value]) => (
    <OverviewItem
      key={key}
      icon={`${imageBaseUrl}/categoryicons/${folder}/${key}.svg`}
      label={formatLabel(key)}
      text={formatLabel(value)}
    />
  ));
}

function formatLabel(label) {
  if (label === null || label === undefined) return '-';
  if (typeof label === 'boolean') return label ? 'Yes' : 'No';
  if (typeof label !== 'string') return String(label);
  return label.replace(/_/g, ' ').replace(/\b\w/g, (char) => char.toUpperCase());
}

// ----------------------------------------------------------------------

function OverviewItem({ icon, label, text = '-' }) {
  const { t } = useTranslation();

  return (
    <Stack
      direction="row"
      alignItems="center"
      spacing={2}
      sx={{
        p: 2,
        borderRadius: 2,
        border: (theme) => `1px solid ${alpha(theme.palette.grey[500], 0.12)}`,
        bgcolor: 'background.paper',
        transition: 'all 0.2s ease-in-out',
        '&:hover': {
          borderColor: 'primary.main',
          boxShadow: (theme) => `0 4px 12px ${alpha(theme.palette.primary.main, 0.08)}`,
          transform: 'translateY(-2px)',
        },
      }}
    >
      <Box
        sx={{
          width: 48,
          height: 48,
          borderRadius: 2,
          display: 'flex',
          flexShrink: 0,
          alignItems: 'center',
          justifyContent: 'center',
          bgcolor: (theme) => alpha(theme.palette.primary.main, 0.08),
          p: 1,
        }}
      >
        <Box
          component="img"
          src={icon}
          alt={label}
          onError={(e) => {
            // Graceful hide if specific SVG icon fails to load
            e.target.style.opacity = '0';
          }}
          sx={{
            width: 28,
            height: 28,
            objectFit: 'contain',
          }}
        />
      </Box>

      <Stack spacing={0.25} sx={{ minWidth: 0, flexGrow: 1 }}>
        <Typography
          variant="caption"
          sx={{
            color: 'text.secondary',
            fontWeight: 500,
            textTransform: 'uppercase',
            letterSpacing: 0.5,
            fontSize: '0.7rem',
          }}
        >
          {t(label)}
        </Typography>

        <Typography
          variant="subtitle2"
          noWrap
          sx={{
            fontWeight: 600,
            color: 'text.primary',
            fontSize: '0.925rem',
          }}
        >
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
