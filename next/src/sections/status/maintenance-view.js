'use client';

import { useState, useEffect, useCallback } from "react";
import CrudService from "src/services/cruds-service";


import { m } from 'framer-motion';

import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';

import { RouterLink } from 'src/routes/components';

import Image from 'src/components/image';

// ----------------------------------------------------------------------

export default function MaintenanceView() {






  const [data, setData] = useState(null);


  useEffect(() => {
    (async () => {
      try {
        const response = await CrudService.getAbouts();

        setData(response.data);

        console.log('Response data:', response.data); // Logging the response


      } catch (error) {
        console.error('Failed to fetch Home:', error);
      }
    })();
  }, []);










  return (
    <>


      <Button component={RouterLink} href="/" size="large" color="primary" variant="contained">
        Go to Home
      </Button>
    </>
  );
}
