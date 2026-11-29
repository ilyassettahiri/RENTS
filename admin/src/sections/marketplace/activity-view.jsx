'use client';

import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';

import { DashboardContent } from 'src/layouts/dashboard';

import { ActivityList } from './activity-list';

// Everything that happens on rents.ma (admin/activity): sign-ups, sign-ins, listings, bookings,
// stores, reviews, payments and the team's own decisions. Kept 12 months.

export function ActivityView() {
  return (
    <DashboardContent maxWidth="xl">
      <Typography variant="h4" sx={{ mb: 1 }}>
        Activity
      </Typography>
      <Typography variant="body2" sx={{ color: 'text.secondary', mb: 3 }}>
        Who did what on rents.ma: customers, sellers and the rents.ma team. Kept for 12 months. Passwords, ID numbers and message text are never recorded.
      </Typography>
      <Card sx={{ p: 3 }}>
        <ActivityList filters />
      </Card>
    </DashboardContent>
  );
}
