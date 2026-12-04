'use client';

import PropTypes from 'prop-types';
import { useState, useCallback, useEffect } from 'react';
import { GoogleMap, useLoadScript, Marker, InfoWindow } from '@react-google-maps/api';
import axios from 'axios';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Paper from '@mui/material/Paper';
import Button from '@mui/material/Button';
import Skeleton from '@mui/material/Skeleton';
import Typography from '@mui/material/Typography';
import { alpha } from '@mui/material/styles';

import Image from 'src/components/image';
import LocationIcon from 'src/assets/icons/LocationIcon';
import PhoneIcon from 'src/assets/icons/PhoneIcon';

import { GOOGLE_MAP_API } from 'src/config-global';
import { useTranslate } from 'src/locales/use-locales';
import { formatLabel } from 'src/utils/listing-seo';

// No extra Google Maps libraries: "places" was loaded on every map but nothing uses it.
const LIBRARIES = [];

// Address -> { lat, lng }, remembered in the browser: the map called Google's (paid) geocoding
// service on every view of every page with a map, for addresses that do not change.
const GEOCODE_CACHE_KEY = 'rents-geocode-v1';

function readGeocodeCache() {
  try {
    return JSON.parse(window.localStorage.getItem(GEOCODE_CACHE_KEY)) || {};
  } catch (error) {
    return {};
  }
}

function saveGeocode(address, position) {
  try {
    const cache = readGeocodeCache();
    cache[address] = position;
    // Keep the 50 most recent addresses
    const entries = Object.entries(cache).slice(-50);
    window.localStorage.setItem(GEOCODE_CACHE_KEY, JSON.stringify(Object.fromEntries(entries)));
  } catch (error) {
    // storage blocked or full: the map still works, it just looks the address up again
  }
}

// ----------------------------------------------------------------------

export default function Map({ offices, sx, ...other }) {
  // The labels around the map ("Directions", "Open in Google Maps", ", Morocco") were English on
  // the French pages (contact page and every listing page).
  const { t } = useTranslate();
  const { isLoaded, loadError } = useLoadScript({
    googleMapsApiKey: GOOGLE_MAP_API,
    libraries: LIBRARIES,
  });

  const [tooltip, setTooltip] = useState(null);
  const [centerMap, setCenterMap] = useState({ lat: 31.6295, lng: -7.9811 }); // Default fallback center (Morocco)
  const [geocoded, setGeocoded] = useState(false);

  const attributes = offices?.attributes || {};
  const city = String(attributes.city || '').trim().toLowerCase();
  const fullAddress = [attributes.address, attributes.city, attributes.zip, attributes.country]
    .filter(Boolean)
    .join(', ');

  const googleMapsDirectionsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    fullAddress
  )}`;

  // Geocode address to lat/lng
  useEffect(() => {
    let isMounted = true;

    if (isLoaded && fullAddress) {
      const cached = readGeocodeCache()[fullAddress];
      if (cached && Number.isFinite(cached.lat) && Number.isFinite(cached.lng)) {
        setCenterMap(cached);
        setGeocoded(true);
        return () => {
          isMounted = false;
        };
      }

      const getLatLng = async () => {
        try {
          const response = await axios.get('https://maps.googleapis.com/maps/api/geocode/json', {
            params: {
              address: fullAddress,
              key: GOOGLE_MAP_API,
            },
          });

          if (response.data?.status === 'OK' && isMounted) {
            const { lat, lng } = response.data.results[0].geometry.location;
            saveGeocode(fullAddress, { lat, lng });
            setCenterMap({ lat, lng });
            setGeocoded(true);
          }
        } catch (error) {
          console.error('Geocoding error:', error);
        }
      };

      getLatLng();
    }

    return () => {
      isMounted = false;
    };
  }, [fullAddress, isLoaded]);

  const handleMarkerClick = useCallback(() => {
    setTooltip(offices);
  }, [offices]);

  // Loading skeleton state
  if (!isLoaded) {
    return (
      <Skeleton
        variant="rounded"
        sx={{
          height: { xs: 320, md: 420 },
          width: '100%',
          borderRadius: 3,
          ...sx,
        }}
      />
    );
  }

  if (loadError) {
    return (
      <Box
        sx={{
          height: { xs: 320, md: 420 },
          borderRadius: 3,
          bgcolor: (theme) => alpha(theme.palette.grey[500], 0.08),
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          p: 3,
          textAlign: 'center',
          ...sx,
        }}
      >
        <Typography variant="subtitle2" color="text.secondary">
          {t('Unable to load map at this moment.')}
        </Typography>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        position: 'relative',
        height: { xs: 340, md: 420 },
        width: '100%',
        borderRadius: 3,
        overflow: 'hidden',
        border: (theme) => `1px solid ${alpha(theme.palette.grey[500], 0.16)}`,
        boxShadow: (theme) => `0 8px 24px ${alpha(theme.palette.common.black, 0.06)}`,
        ...sx,
      }}
      {...other}
    >
      {/* Floating Modern Header Info Overlay */}
      {attributes.city && (
        <Paper
          elevation={0}
          sx={{
            position: 'absolute',
            top: 16,
            left: 16,
            right: { xs: 16, sm: 'auto' },
            zIndex: 10,
            p: 1.5,
            px: 2,
            borderRadius: 2.5,
            bgcolor: (theme) => alpha('#FFFFFF', 0.92),
            backdropFilter: 'blur(12px)',
            border: (theme) => `1px solid ${alpha(theme.palette.grey[500], 0.16)}`,
            boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 2,
          }}
        >
          <Stack direction="row" alignItems="center" spacing={1.25} sx={{ minWidth: 0 }}>
            <Box
              sx={{
                width: 32,
                height: 32,
                borderRadius: '50%',
                bgcolor: (theme) => alpha(theme.palette.primary.main, 0.12),
                color: 'primary.main',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <LocationIcon width={18} height={18} />
            </Box>

            <Box sx={{ minWidth: 0 }}>
              <Typography
                variant="subtitle2"
                noWrap
                sx={{ fontWeight: 700, color: 'text.primary', fontSize: '0.875rem' }}
              >
                {attributes.address || (city && formatLabel(city)) || t('Morocco')}
              </Typography>
              <Typography variant="caption" noWrap sx={{ color: 'text.secondary', display: 'block' }}>
                {/* Cities are stored in lowercase ("taghazout, Maroc") */}
                {city && city !== 'morocco' ? `${formatLabel(city)}, ${t('Morocco')}` : t('Morocco')}
              </Typography>
            </Box>
          </Stack>

          <Button
            component="a"
            href={googleMapsDirectionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            size="small"
            variant="contained"
            color="primary"
            sx={{
              borderRadius: 1.5,
              fontWeight: 700,
              fontSize: '0.75rem',
              whiteSpace: 'nowrap',
              px: 1.75,
              py: 0.75,
            }}
          >
            {t('Directions')}
          </Button>
        </Paper>
      )}

      {/* Google Map Instance */}
      <GoogleMap
        mapContainerStyle={{ height: '100%', width: '100%' }}
        center={centerMap}
        zoom={geocoded ? 14 : 11}
        options={{
          styles: modernMapStyle,
          zoomControl: true,
          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: false,
          disableDefaultUI: false,
        }}
      >
        <Marker position={centerMap} onClick={handleMarkerClick} />

        {tooltip && (
          <InfoWindow position={centerMap} onCloseClick={() => setTooltip(null)}>
            <MapPopup offices={tooltip} directionsUrl={googleMapsDirectionsUrl} t={t} />
          </InfoWindow>
        )}
      </GoogleMap>
    </Box>
  );
}

Map.propTypes = {
  offices: PropTypes.object.isRequired,
  sx: PropTypes.object,
};

// ----------------------------------------------------------------------

function MapPopup({ offices, directionsUrl, t }) {
  const attributes = offices?.attributes || {};
  const imageBaseUrl = process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL || '';

  return (
    <Box sx={{ width: 220, p: 0.5 }}>
      {attributes.picture && (
        <Box sx={{ borderRadius: 1.5, overflow: 'hidden', mb: 1.25 }}>
          <Image
            alt={attributes.address || t('Location')}
            src={`${imageBaseUrl}${attributes.picture}`}
            ratio="16/9"
          />
        </Box>
      )}

      <Stack spacing={1}>
        {attributes.address && (
          <Stack direction="row" spacing={1} alignItems="flex-start">
            <LocationIcon width={16} height={16} sx={{ mt: 0.2, color: 'primary.main', flexShrink: 0 }} />
            <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.primary', lineHeight: 1.3 }}>
              {[attributes.address, attributes.city && formatLabel(String(attributes.city).trim().toLowerCase())].filter(Boolean).join(', ')}
            </Typography>
          </Stack>
        )}

        {attributes.phone && (
          <Stack direction="row" spacing={1} alignItems="center">
            <PhoneIcon width={14} height={14} sx={{ color: 'text.secondary', flexShrink: 0 }} />
            <Typography
              component="a"
              href={`tel:${attributes.phone}`}
              variant="caption"
              sx={{ color: 'primary.main', fontWeight: 600, textDecoration: 'none' }}
            >
              {attributes.phone}
            </Typography>
          </Stack>
        )}

        <Button
          component="a"
          href={directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          size="small"
          variant="outlined"
          color="primary"
          fullWidth
          sx={{ mt: 0.5, borderRadius: 1, fontSize: '0.7rem', py: 0.5 }}
        >
          {t('Open in Google Maps')}
        </Button>
      </Stack>
    </Box>
  );
}

MapPopup.propTypes = {
  offices: PropTypes.object.isRequired,
  directionsUrl: PropTypes.string,
  t: PropTypes.func,
};

// ----------------------------------------------------------------------
// Modern Ultra-Clean Light Map Palette
// ----------------------------------------------------------------------

export const modernMapStyle = [
  {
    elementType: 'geometry',
    stylers: [{ color: '#f5f5f7' }],
  },
  {
    elementType: 'labels.icon',
    stylers: [{ visibility: 'off' }],
  },
  {
    elementType: 'labels.text.fill',
    stylers: [{ color: '#616161' }],
  },
  {
    elementType: 'labels.text.stroke',
    stylers: [{ color: '#f5f5f7' }],
  },
  {
    featureType: 'administrative.land_parcel',
    elementType: 'labels.text.fill',
    stylers: [{ color: '#bdbdbd' }],
  },
  {
    featureType: 'poi',
    elementType: 'all',
    stylers: [{ visibility: 'off' }],
  },
  {
    featureType: 'poi.park',
    elementType: 'geometry',
    stylers: [{ color: '#e2f0d9' }, { visibility: 'simplified' }],
  },
  {
    featureType: 'road',
    elementType: 'geometry',
    stylers: [{ color: '#ffffff' }],
  },
  {
    featureType: 'road.arterial',
    elementType: 'labels.text.fill',
    stylers: [{ color: '#757575' }],
  },
  {
    featureType: 'road.highway',
    elementType: 'geometry',
    stylers: [{ color: '#ffe0b2' }],
  },
  {
    featureType: 'road.highway',
    elementType: 'labels.text.fill',
    stylers: [{ color: '#616161' }],
  },
  {
    featureType: 'transit',
    elementType: 'all',
    stylers: [{ visibility: 'off' }],
  },
  {
    featureType: 'water',
    elementType: 'geometry',
    stylers: [{ color: '#cbe6f3' }],
  },
  {
    featureType: 'water',
    elementType: 'labels.text.fill',
    stylers: [{ color: '#9e9e9e' }],
  },
];
