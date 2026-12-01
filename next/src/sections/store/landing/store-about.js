import Link from 'next/link';
import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

import Iconify from 'src/components/iconify';

// ----------------------------------------------------------------------

// "About this company" section under a store's listings, rendered on the server (description and
// links to every rental are in the HTML Google reads). Server component: no style functions in sx.

const TEXT = {
  en: {
    facts: 'Company details',
    verified: 'Verified company',
    verifiedText: 'RENTS.ma checked its commercial register, ICE, tax registration and manager ID.',
    city: 'City',
    address: 'Address',
    since: 'On RENTS.ma since',
    listings: 'Rentals',
    all: 'See all rental companies',
  },
  fr: {
    facts: 'Informations sur la société',
    verified: 'Société vérifiée',
    verifiedText: "RENTS.ma a contrôlé son registre de commerce, son ICE, sa taxe professionnelle et l'identité du gérant.",
    city: 'Ville',
    address: 'Adresse',
    since: 'Sur RENTS.ma depuis',
    listings: 'Locations',
    all: 'Voir toutes les sociétés de location',
  },
};

const BORDER = '1px solid rgba(145, 158, 171, 0.2)';

export default function StoreAbout({ lang = 'en', title, description, verified, city, address, since, rentalsTitle, rentals = [], allHref }) {
  const s = TEXT[lang === 'fr' ? 'fr' : 'en'];
  const facts = [
    city && { icon: 'solar:map-point-bold-duotone', label: s.city, value: city },
    address && { icon: 'solar:streets-map-point-bold-duotone', label: s.address, value: address },
    since && { icon: 'solar:calendar-bold-duotone', label: s.since, value: since },
    rentals.length > 0 && { icon: 'solar:list-bold-duotone', label: s.listings, value: String(rentals.length) },
  ].filter(Boolean);

  return (
    <Container component="section" maxWidth={false} sx={{ px: { xs: '8px', lg: '50px' }, pb: { xs: 8, md: 10 } }}>
      <Box
        sx={{
          display: 'grid',
          gap: { xs: 3, md: 4 },
          alignItems: 'start',
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 8fr) minmax(0, 4fr)' },
        }}
      >
        <Box sx={{ p: { xs: 3, md: 5 }, borderRadius: 3, border: BORDER, bgcolor: 'background.paper' }}>
          <Typography component="h2" sx={{ fontWeight: 800, fontSize: { xs: 22, md: 28 }, lineHeight: 1.3, mb: 2 }}>
            {title}
          </Typography>
          {description && (
            <Typography sx={{ color: 'text.secondary', lineHeight: 1.8, fontSize: { md: 17 }, mb: rentals.length ? 4 : 0, whiteSpace: 'pre-line' }}>
              {description}
            </Typography>
          )}

          {rentals.length > 0 && (
            <>
              <Typography component="h2" sx={{ fontWeight: 700, fontSize: 18, mb: 2 }}>
                {rentalsTitle}
              </Typography>
              <Box
                component="ul"
                sx={{
                  m: 0,
                  p: 0,
                  listStyle: 'none',
                  display: 'grid',
                  gap: 1,
                  gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)' },
                  '& li': { p: 1.5, borderRadius: 1.5, bgcolor: 'rgba(145, 158, 171, 0.06)', lineHeight: 1.5 },
                  '& a': { color: 'text.primary', textDecoration: 'none', fontWeight: 600, fontSize: 14, lineHeight: 1.5 },
                  '& a:hover': { color: 'primary.main', textDecoration: 'underline' },
                }}
              >
                {rentals.map((item) => (
                  <li key={item.key}>
                    <Link href={item.href}>{item.title}</Link>
                    {item.price && (
                      <Typography component="span" variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.5 }}>
                        {' '}
                        · {item.price}
                      </Typography>
                    )}
                  </li>
                ))}
              </Box>
            </>
          )}
        </Box>

        <Stack spacing={2}>
          {verified && (
            <Box sx={{ p: 3, borderRadius: 3, bgcolor: 'rgba(30, 144, 255, 0.06)', border: '1px solid rgba(30, 144, 255, 0.2)' }}>
              <Stack direction="row" spacing={1.25} alignItems="center" sx={{ mb: 1, color: 'primary.main' }}>
                <Iconify icon="solar:verified-check-bold" width={22} />
                <Typography sx={{ fontWeight: 700 }}>{s.verified}</Typography>
              </Stack>
              <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.7 }}>
                {s.verifiedText}
              </Typography>
            </Box>
          )}

          {facts.length > 0 && (
            <Box sx={{ p: 3, borderRadius: 3, border: BORDER, bgcolor: 'background.paper' }}>
              <Typography variant="overline" sx={{ display: 'block', color: 'text.disabled', mb: 2 }}>
                {s.facts}
              </Typography>
              <Stack spacing={2}>
                {facts.map((fact) => (
                  <Stack key={fact.label} direction="row" spacing={1.5} alignItems="flex-start">
                    <Iconify icon={fact.icon} width={20} sx={{ color: 'primary.main', flexShrink: 0, mt: '2px' }} />
                    <Box sx={{ minWidth: 0 }}>
                      <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                        {fact.label}
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600, wordBreak: 'break-word' }}>
                        {fact.value}
                      </Typography>
                    </Box>
                  </Stack>
                ))}
              </Stack>
            </Box>
          )}

          <Box sx={{ px: 1, '& a': { color: 'text.primary', fontWeight: 600, fontSize: 14 } }}>
            <Link href={allHref}>{s.all} →</Link>
          </Box>
        </Stack>
      </Box>
    </Container>
  );
}

StoreAbout.propTypes = {
  lang: PropTypes.string,
  title: PropTypes.string,
  description: PropTypes.string,
  verified: PropTypes.bool,
  city: PropTypes.string,
  address: PropTypes.string,
  since: PropTypes.string,
  rentalsTitle: PropTypes.string,
  rentals: PropTypes.array,
  allHref: PropTypes.string,
};
