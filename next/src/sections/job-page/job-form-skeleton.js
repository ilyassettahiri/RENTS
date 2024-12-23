'use client';

import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Divider from '@mui/material/Divider';
import Skeleton from '@mui/material/Skeleton';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';

export default function JobFormSkeleton() {
  return (
    <Card>
      <Stack spacing={3} sx={{ p: 2 }}>
        <Stack spacing={1} direction="row" alignItems="center">
          <Skeleton variant="text" width={80} height={32} />
          <Skeleton variant="text" width={40} height={20} sx={{ ml: 1 }} />
        </Stack>


      </Stack>



      <Stack spacing={3} sx={{ p: 2 }}>




        <Skeleton variant="rectangular" height={48} sx={{ borderRadius: 1 }} />

        <Skeleton variant="text" width={40} height={20} sx={{ ml: 1 }} />

      </Stack>
    </Card>
  );
}
