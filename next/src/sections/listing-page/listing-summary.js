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

// Spec keys whose icon file was never uploaded: the surf form saves brand, type, volume… but the
// CDN only has these five surf icons, so 9 icons answered 404 on every surf listing (link check,
// 2026-12-01). Keys not listed here keep <key>.svg.
const ICON_ALIASES = {
  surfs: {
    brand: 'surf_category',
    type: 'surf_board_types',
    board_type: 'surf_board_types',
    condition: 'surf_category',
    volume: 'surf_board_size',
    fin_system: 'surf_equipment',
    includes: 'surf_equipment',
    accessories: 'surf_equipment',
    wetsuit: 'wetsuits',
  },
};

export default function ListingSummary({ specifications, description, category }) {
  const { t, i18n } = useTranslation();

  const renderedSpecs = specifications
    ? renderSpecificationsByCategory(category, specifications, i18n.language)
    : null;

  return (
    <Stack spacing={10} >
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
                xs: 'repeat(2, minmax(0, 1fr))',
                sm: 'repeat(2, minmax(0, 1fr))',
                md: 'repeat(2, minmax(0, 1fr))',
              },
            }}
          >
            {renderedSpecs}
          </Box>
        </Stack>
      )}



      {/* Description / Overview Section */}
      {description && (
        <Stack spacing={2}>
          {/* Section heading like "Questions fréquentes": the seller's own h3 headings ("What's
              included") came straight after the page title, with no h2 in between. */}
          <Typography variant="h4" component="h2" sx={{ fontWeight: 700, fontSize: { xs: 20, md: 24 } }}>
            {t('Description')}
          </Typography>
          <Markdown content={description} />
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

function renderSpecificationsByCategory(category, specifications, lang) {
  const imageBaseUrl = process.env.NEXT_PUBLIC_IMAGE_BASE_URL || '';
  const folder = CATEGORY_ICON_FOLDERS[category];

  if (!folder || !specifications) return null;

  const validSpecifications = Object.entries(specifications).filter(
    ([, value]) => value !== null && value !== undefined && value !== ''
  );

  return validSpecifications.map(([key, value]) => (
    <OverviewItem
      key={key}
      icon={`${imageBaseUrl}/categoryicons/${folder}/${ICON_ALIASES[folder]?.[key] || key}.svg`}
      label={formatLabel(key)}
      text={(key === 'duration' && durationText(value, lang)) || (key === 'age_requirement' && ageText(value, lang)) || withUnit(key, category, formatLabel(value))}
    />
  ));
}

// Durations are typed freely ("4h", "4 Hours", "3 days 2 nights"): shown as "4 H" and in English on
// French pages. Numbers with a known unit are written out in the page language; anything else is
// shown as typed.
const DURATION_UNITS = [
  [/^(h|hr|hrs|hour|hours|heure|heures)$/i, ['hour', 'hours', 'heure', 'heures']],
  [/^(min|mins|minute|minutes)$/i, ['minute', 'minutes', 'minute', 'minutes']],
  [/^(d|day|days|jour|jours)$/i, ['day', 'days', 'jour', 'jours']],
  [/^(night|nights|nuit|nuits)$/i, ['night', 'nights', 'nuit', 'nuits']],
  [/^(week|weeks|semaine|semaines)$/i, ['week', 'weeks', 'semaine', 'semaines']],
];

function durationText(value, lang) {
  if (typeof value !== 'string') return null;
  const fr = String(lang || '').startsWith('fr');
  const parts = [];
  const marked = value
    .trim()
    .replace(/(\d+(?:[.,]\d+)?)\s*([a-zA-Zéè]+)/g, (match, number, unit) => {
      const found = DURATION_UNITS.find(([pattern]) => pattern.test(unit));
      if (!found) return match;
      const amount = parseFloat(number.replace(',', '.'));
      const [one, many, oneFr, manyFr] = found[1];
      let word = amount === 1 ? one : many;
      if (fr) word = amount < 2 ? oneFr : manyFr;
      parts.push(`${fr ? number.replace('.', ',') : number.replace(',', '.')} ${word}`);
      return `§${parts.length - 1}§`;
    });
  // Only when every part was understood ("2 hours and a half" stays as typed)
  const rest = marked.replace(/§\d+§/g, '');
  if (!parts.length || rest.replace(/\b(and|et)\b|[+,&\s-]/gi, '')) return null;
  return marked
    .replace(/§(\d+)§/g, (m, i) => parts[Number(i)])
    .replace(/\band\b/gi, fr ? 'et' : 'and')
    .replace(/\bet\b/gi, fr ? 'et' : 'and');
}

// Units for specs that sellers enter as bare numbers ("100" range showed without "km").
// Only applied when the value is a plain number, so "100 km" or "2h" stay as typed.
const SPEC_UNITS = {
  autonomy: 'km',
  speed: 'km/h',
  surface: 'm²',
  length: 'm',
  volume: 'L',
};

// Minimum age typed as a bare number ("8"): shown as "8 ans et +" / "8+ years". Anything else as typed.
function ageText(value, lang) {
  const n = String(value ?? '').trim();
  if (!/^\d{1,2}$/.test(n)) return null;
  return lang === 'fr' ? `${n} ans et +` : `${n}+ years`;
}

function withUnit(key, category, text) {
  const unit = key === 'engine' && category === 'motorcycles' ? 'cc' : SPEC_UNITS[key];
  if (!unit || !/^\d+([.,]\d+)?$/.test(String(text).trim())) return text;
  return `${String(text).trim()} ${unit}`;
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
  // Multi-select values arrive as "ABS,Traction Control": translate each option, not the whole list.
  // (not a decimal comma: "1,5 heure")
  const translatedText = text
    .split(/,(?!\d)/)
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => t(part))
    .join(', ');
  const translatedLabel = t(label);

  return (
    <Stack
      direction="row"
      alignItems="center"
      spacing={{ xs: 1.25, sm: 2 }}
      sx={{
        py: { xs: 1.25, sm: 1.5 },
        px: { xs: 1.25, sm: 1.5 },
        width: '100%',
        boxSizing: 'border-box',
        // Soft tiles (the icons floated on white)
        borderRadius: 2,
        bgcolor: 'background.neutral',
        border: '1px solid transparent',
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

        <Box sx={{ width: { xs: 44, sm: 52 }, height: { xs: 44, sm: 52 }, flexShrink: 0, borderRadius: 1.5, bgcolor: 'background.paper', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Box
          component="img"
          src={icon}
          // Decorative: the translated label is right next to it (the English key was read out)
          alt=""
          // Below the first screen: React preloaded all ~15 icons at high priority, competing
          // with the main photo. Lazy = fetched only when scrolled near.
          loading="lazy"
          decoding="async"
          onError={(e) => {
            e.target.style.opacity = '0';
          }}
          sx={{
            width: { xs: 28, sm: 32 },
            height: { xs: 28, sm: 32 },
            objectFit: 'contain',
          }}
        />
        </Box>


      {/* Text Container with Rigid Ellipsis Truncation */}
      <Stack spacing={0.25} sx={{ minWidth: 0, flexGrow: 1, overflow: 'hidden' }}>
        <Typography
          variant="caption"
          sx={{
            color: 'text.secondary',
            fontWeight: 500,
            textTransform: 'uppercase',
            letterSpacing: 0.5,
            lineHeight: 1.4,
            fontSize: { xs: '0.65rem', sm: '0.7rem' },
            // Break long words at a syllable with a dash ("Responsabi-lité"); 'anywhere' cut them
            // at any letter ("Responsabilit / é civile"). break-word stays as the last resort.
            overflowWrap: 'break-word',
            hyphens: 'auto',
            WebkitHyphens: 'auto', // iPhone Safari
            // Only long words (12+ letters): "Bluetooth" and "Ordinateur" stay whole
            hyphenateLimitChars: '12 5 4',
          }}
        >
          {translatedLabel}
        </Typography>

        {/* Full value, wrapped: lists like "2 casques inclus, Combinaison de pluie…" were cut
            off, with the rest only in a hover tooltip (none on phones). */}
        <Typography
          variant="subtitle2"
          sx={{
            fontWeight: 600,
            color: 'text.primary',
            fontSize: { xs: '0.825rem', sm: '0.925rem' },
            lineHeight: 1.35,
            // Break long words at a syllable with a dash ("Responsabi-lité"); 'anywhere' cut them
            // at any letter ("Responsabilit / é civile"). break-word stays as the last resort.
            overflowWrap: 'break-word',
            hyphens: 'auto',
            WebkitHyphens: 'auto', // iPhone Safari
            // Only long words (12+ letters): "Bluetooth" and "Ordinateur" stay whole
            hyphenateLimitChars: '12 5 4',
          }}
        >
          {translatedText}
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
