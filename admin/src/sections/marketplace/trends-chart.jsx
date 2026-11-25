'use client';

import { useState } from 'react';
import PropTypes from 'prop-types';

import Card from '@mui/material/Card';
import { useTheme } from '@mui/material/styles';
import CardHeader from '@mui/material/CardHeader';

import { Chart, useChart, ChartSelect } from 'src/components/chart';

import { fDh } from './status';

// The last 12 months of rents.ma (GET admin/overview > trends), one view at a time.

const VIEWS = {
  Bookings: { type: 'bar', series: [{ name: 'Bookings', key: 'bookings' }], money: false, sub: 'Bookings made each month' },
  'Booking value': { type: 'area', series: [{ name: 'Booking value', key: 'booking_value' }], money: true, sub: 'Total of the bookings made each month (canceled ones left out)' },
  'Subscription income': { type: 'bar', series: [{ name: 'Income', key: 'income' }], money: true, sub: 'Subscription payments recorded each month' },
  'New accounts': {
    type: 'bar',
    series: [
      { name: 'New companies', key: 'new_companies' },
      { name: 'New customers', key: 'new_customers' },
    ],
    money: false,
    sub: 'Store applications and customer accounts created each month',
  },
};

function monthLabel(key) {
  const [y, m] = key.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('en-GB', { month: 'short', year: '2-digit' });
}

export function TrendsChart({ trends }) {
  const theme = useTheme();
  const [view, setView] = useState('Bookings');
  const v = VIEWS[view];
  const format = (n) => (v.money ? fDh(n) : String(Math.round(n || 0)));
  const total = trends.reduce((t, m) => t + v.series.reduce((s, x) => s + (m[x.key] || 0), 0), 0);

  const options = useChart({
    colors: [theme.palette.primary.main, theme.palette.warning.main],
    xaxis: { categories: trends.map((m) => monthLabel(m.month)) },
    // Counts: whole numbers only (no repeated "1, 1, 0" when the numbers are small)
    yaxis: { min: 0, labels: { formatter: (n) => (v.money ? String(Math.round(n)) : Number.isInteger(n) ? String(n) : "") } },
    tooltip: { y: { formatter: format } },
    plotOptions: { bar: { columnWidth: '45%', borderRadius: 4 } },
    stroke: { width: v.type === 'area' ? 2 : 0 },
    legend: { show: v.series.length > 1, position: 'top', horizontalAlign: 'right' },
    dataLabels: { enabled: false },
  });

  return (
    <Card>
      <CardHeader
        title={`Last 12 months · ${format(total)}${v.money ? '' : ` ${view === 'New accounts' ? 'accounts' : 'bookings'}`}`}
        subheader={v.sub}
        action={<ChartSelect options={Object.keys(VIEWS)} value={view} onChange={setView} />}
      />
      <Chart
        key={view}
        type={v.type}
        series={v.series.map((s) => ({ name: s.name, data: trends.map((m) => m[s.key] || 0) }))}
        options={options}
        height={300}
        loadingProps={{ sx: { p: 2.5 } }}
        sx={{ py: 2.5, pl: 1, pr: 2.5 }}
      />
    </Card>
  );
}

TrendsChart.propTypes = {
  trends: PropTypes.arrayOf(PropTypes.shape({ month: PropTypes.string })).isRequired,
};
