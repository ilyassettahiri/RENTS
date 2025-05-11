
"use client";



import PropTypes from 'prop-types';
import { useState, useCallback, useEffect } from 'react';
import { GoogleMap, useLoadScript, Marker, InfoWindow } from '@react-google-maps/api';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import axios from 'axios';
import Typography from '@mui/material/Typography';

import Image from 'src/components/image';
import LocationIcon from 'src/assets/icons/LocationIcon';
import PhoneIcon from 'src/assets/icons/PhoneIcon';

import { GOOGLE_MAP_API } from 'src/config-global';
import { mapStyle } from './styles';

// Define the libraries once
const libraries = ['places'];

export default function Map({ offices, sx, ...other }) {
  const [showMap, setShowMap] = useState(false);

  if (!showMap) {
    // Render a placeholder with a CTA button that when clicked shows the map
    return (
      <Box
        sx={{
          height: 500,
          position: 'relative',
          backgroundColor: '#f1f1f2', // or use a static image if available
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          ...sx,
        }}
        {...other}
      >
        <Button variant="contained" color="primary" onClick={() => setShowMap(true)}>
         <LocationIcon width={20} height={20} color="white"   />

         <Typography variant="body1" sx={{ ml: 0.8 }}>View map</Typography>
        </Button>
      </Box>
    );
  }

  // Once the user clicks the CTA, render the actual map.
  return <ActualMap offices={offices} sx={sx} {...other} />;
}

Map.propTypes = {
  offices: PropTypes.object.isRequired,
  sx: PropTypes.object,
};

//
// The ActualMap component contains your original map logic.
// This component is rendered only when showMap is true.
//
function ActualMap({ offices, sx, ...other }) {
  const { isLoaded, loadError } = useLoadScript({
    googleMapsApiKey: GOOGLE_MAP_API,
    libraries,
  });

  const [tooltip, setTooltip] = useState(null);
  const [centerMap, setCenterMap] = useState({ lat: 0, lng: 0 });

  useEffect(() => {
    if (!isLoaded) return;

    // Use the Google Geocoding API to get the coordinates from the address
    const getLatLng = async (address) => {
      try {
        const response = await axios.get('https://maps.googleapis.com/maps/api/geocode/json', {
          params: {
            address,
            key: GOOGLE_MAP_API,
          },
        });

        if (response.data.status === 'OK') {
          const { lat, lng } = response.data.results[0].geometry.location;
          setCenterMap({ lat, lng });
        } else {
          console.error('Geocoding failed:', response.data.status);
        }
      } catch (error) {
        console.error('Error fetching geocoding data:', error);
      }
    };

    const fullAddress = `${offices.attributes.address}, ${offices.attributes.city}, ${offices.attributes.zip}, ${offices.attributes.country}`;
    getLatLng(fullAddress);
  }, [offices, isLoaded]);

  const handleOpen = useCallback((lat, lng, office) => {
    setCenterMap({ lat, lng });
    setTooltip(office);
  }, []);

  if (loadError) return <div>Error loading maps</div>;
  if (!isLoaded) return <div>Loading Maps...</div>;

  return (
    <Box sx={{ height: 500, overflow: 'hidden', ...sx }} {...other}>
      <GoogleMap
        mapContainerStyle={{ height: '100%', width: '100%' }}
        center={centerMap}
        zoom={12}
        options={{
          styles: mapStyle,
          zoomControl: true,
          disableDefaultUI: false,
        }}
      >
        <Marker
          position={centerMap}
          onClick={() => handleOpen(centerMap.lat, centerMap.lng, offices)}
        />

        {tooltip && (
          <InfoWindow
            position={centerMap}
            onCloseClick={() => setTooltip(null)}
          >
            <MapPopup offices={tooltip} onClose={() => setTooltip(null)} />
          </InfoWindow>
        )}
      </GoogleMap>
    </Box>
  );
}

ActualMap.propTypes = {
  offices: PropTypes.object.isRequired,
  sx: PropTypes.object,
};

//
// MapPopup displays additional information when a marker is clicked.
//
function MapPopup({ offices, onClose }) {
  const handleClose = useCallback(
    (event) => {
      event.stopPropagation();
      onClose();
    },
    [onClose]
  );

  return (
    <Paper
      sx={{
        width: 220,
        overflow: 'hidden',
        borderRadius: 1.5,
        position: 'relative',
      }}
    >
      {offices && (
        <Image
          alt="Office Photo"
          src={`${process.env.NEXT_PUBLIC_IMAGE_LISTING_SMALL}${offices.attributes.picture}`}
          ratio={{ xs: '4/3', md: '4/3' }}
        />
      )}

      <Stack
        spacing={1}
        sx={{
          pt: 1,
          wordBreak: 'break-all',
        }}
      >
        {offices.attributes.address && (
          <Stack
            direction="row"
            gap={0.9}
            alignItems="flex-start"
            sx={{ typography: 'caption' }}
          >
            <LocationIcon width={24} height={24} color="black" />
            {`${offices.attributes.address}, ${offices.attributes.city}, ${offices.attributes.country} ${offices.attributes.zip}`}
          </Stack>
        )}

        {offices.attributes.phone && (
          <Stack
            direction="row"
            gap={0.9}
            alignItems="flex-start"
            sx={{ typography: 'caption' }}
          >
            <PhoneIcon width={18} />
            {offices.attributes.phone}
          </Stack>
        )}
      </Stack>
    </Paper>
  );
}

MapPopup.propTypes = {
  offices: PropTypes.object.isRequired,
  onClose: PropTypes.func.isRequired,
};
