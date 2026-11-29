'use client';

import { useState } from 'react';

import Tab from '@mui/material/Tab';
import Card from '@mui/material/Card';
import Tabs from '@mui/material/Tabs';
import Typography from '@mui/material/Typography';

import { useReports } from 'src/actions/marketplace';
import { DashboardContent } from 'src/layouts/dashboard';

import { Label } from 'src/components/label';

import { ReportsList } from './reports-list';

// Reports page: problems travellers reported about a company or a listing on rents.ma.

export function ReportsView() {
  const [status, setStatus] = useState('open');
  const { open } = useReports();

  return (
    <DashboardContent maxWidth="xl">
      <Typography variant="h4" sx={{ mb: 1 }}>Reports</Typography>
      <Typography variant="body2" sx={{ color: 'text.secondary', mb: 3 }}>
        Problems reported by travellers from a listing, a company page or the chat. Each one is also emailed to contact@rents.ma.
      </Typography>

      <Card>
        <Tabs value={status} onChange={(e, v) => setStatus(v)} sx={{ px: 2.5 }}>
          <Tab value="open" label="Open" iconPosition="end" icon={<Label color={open ? 'error' : 'default'}>{open}</Label>} />
          <Tab value="resolved" label="Resolved" />
          <Tab value="all" label="All" />
        </Tabs>
        <ReportsList status={status} emptyText={status === 'open' ? 'No open reports.' : 'No reports.'} />
      </Card>
    </DashboardContent>
  );
}
