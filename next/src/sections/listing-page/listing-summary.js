'use client';

import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import Tooltip from '@mui/material/Tooltip';
import { alpha } from '@mui/material/styles';

import Markdown from 'src/components/markdown';

// ----------------------------------------------------------------------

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
    <Stack spacing={4} sx={{ py: 3 }}>
      {/* Specifications Grid */}
      {renderedSpecs && renderedSpecs.length > 0 && (
        <Stack spacing={2.5}>
          <Box
            sx={{
              display: 'grid',
              gap: { xs: 1.5, sm: 2 },
              width: '100%',
              // minmax(0, 1fr) ensures rigid grid column widths that do not expand based on content
              gridTemplateColumns: {
                xs: 'repeat(1, minmax(0, 1fr))',
                sm: 'repeat(2, minmax(0, 1fr))',
                md: 'repeat(2, minmax(0, 1fr))',
              },
            }}
          >
            {renderedSpecs}
          </Box>
        </Stack>
      )}

      {renderedSpecs && renderedSpecs.length > 0 && description && (
        <Divider sx={{ borderStyle: 'dashed', opacity: 0.6, my: 5 }} />
      )}

      {/* Description / Overview Section */}
      {description && (
        <Stack spacing={2}>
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
  const translatedText = t(text.split(',').join(', '));
  const translatedLabel = t(label);

  return (
    <Stack
      direction="row"
      alignItems="center"
      spacing={{ xs: 1.25, sm: 2 }}
      sx={{
        p: { xs: 1.5, sm: 2 },
        width: '100%',
        boxSizing: 'border-box',
        borderRadius: 2,
        border: (theme) => `1px solid ${alpha(theme.palette.grey[500], 0.12)}`,
        bgcolor: 'background.paper',
        minWidth: 0, // Prevents flex children from stretching parent box
        transition: 'all 0.2s ease-in-out',
        '&:hover': {
          borderColor: 'primary.main',
          boxShadow: (theme) => `0 4px 12px ${alpha(theme.palette.primary.main, 0.08)}`,
          transform: 'translateY(-2px)',
        },
      }}
    >
      {/* Icon Container with Rigid Dimensions */}
      <Box
        sx={{
          width: { xs: 38, sm: 48 },
          height: { xs: 38, sm: 48 },
          borderRadius: 2,
          display: 'flex',
          flexShrink: 0, // Icon won't compress when text is long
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
            e.target.style.opacity = '0';
          }}
          sx={{
            width: { xs: 22, sm: 28 },
            height: { xs: 22, sm: 28 },
            objectFit: 'contain',
          }}
        />
      </Box>

      {/* Text Container with Rigid Ellipsis Truncation */}
      <Stack spacing={0.25} sx={{ minWidth: 0, flexGrow: 1, overflow: 'hidden' }}>
        <Typography
          variant="caption"
          noWrap
          sx={{
            color: 'text.secondary',
            fontWeight: 500,
            textTransform: 'uppercase',
            letterSpacing: 0.5,
            fontSize: { xs: '0.65rem', sm: '0.7rem' },
            textOverflow: 'ellipsis',
            overflow: 'hidden',
          }}
        >
          {translatedLabel}
        </Typography>

        <Tooltip title={translatedText} placement="top" arrow>
          <Typography
            variant="subtitle2"
            noWrap
            sx={{
              fontWeight: 600,
              color: 'text.primary',
              fontSize: { xs: '0.825rem', sm: '0.925rem' },
              textOverflow: 'ellipsis',
              overflow: 'hidden',
            }}
          >
            {translatedText}
          </Typography>
        </Tooltip>
      </Stack>
    </Stack>
  );
}

OverviewItem.propTypes = {
  icon: PropTypes.string.isRequired,
  label: PropTypes.string.isRequired,
  text: PropTypes.string.isRequired,
};
