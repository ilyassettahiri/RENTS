'use client';

import { useState } from 'react';
import PropTypes from 'prop-types';

import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';

import axios from 'src/utils/axios';

import { toast } from 'src/components/snackbar';

// "Export CSV" for an admin list: fetches every page of the list with the current filters
// (25 rows a page, up to MAX_ROWS) and downloads a CSV file that Excel opens directly
// (semicolons, UTF-8 with BOM). Built in the browser: nothing is stored on the server.

const MAX_ROWS = 5000;
const BOM = String.fromCharCode(0xfeff); // so Excel reads the file as UTF-8

function cell(value) {
  if (value === null || value === undefined) return '';
  let s = String(value);
  // A cell starting with = + - @ could run as a formula in Excel; numbers and phone numbers stay as they are
  if (/^[=@]/.test(s) || /^[+-][^\d\s]/.test(s)) s = `'${s}`;
  return /[";\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function ExportButton({ path, params, columns, filename }) {
  const [busy, setBusy] = useState(false);

  const run = async () => {
    setBusy(true);
    try {
      const query = Object.fromEntries(Object.entries(params || {}).filter(([k, v]) => k !== 'page' && v !== '' && v != null));
      const rows = [];
      let page = 1;
      let last = 1;
      do {
        // eslint-disable-next-line no-await-in-loop
        const res = await axios.get(path, { params: { ...query, page } });
        rows.push(...(res.data?.data || []));
        last = res.data?.meta?.last_page || 1;
        page += 1;
      } while (page <= last && rows.length < MAX_ROWS);

      const lines = [columns.map((c) => cell(c.label)).join(';'), ...rows.slice(0, MAX_ROWS).map((r) => columns.map((c) => cell(c.value(r))).join(';'))];
      const blob = new Blob([`${BOM}${lines.join('\r\n')}`], { type: 'text/csv;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${filename}-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      toast.success(rows.length > MAX_ROWS ? `First ${MAX_ROWS} rows exported. Narrow the filters for the rest.` : `${rows.length} rows exported`);
    } catch (e) {
      toast.error(e?.message || 'The export failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Button variant="outlined" color="inherit" onClick={run} disabled={busy} startIcon={busy ? <CircularProgress size={16} /> : null}>
      {busy ? 'Exporting…' : 'Export CSV'}
    </Button>
  );
}

ExportButton.propTypes = {
  path: PropTypes.string.isRequired,
  params: PropTypes.shape({}),
  columns: PropTypes.arrayOf(PropTypes.shape({ label: PropTypes.string, value: PropTypes.func })).isRequired,
  filename: PropTypes.string.isRequired,
};
