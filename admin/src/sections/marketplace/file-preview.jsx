'use client';

import PropTypes from 'prop-types';
import { useState, useEffect } from 'react';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';

// Shows a private file inside the admin (PDF in a frame, image as a picture), used for company
// documents and payment receipts. `load` fetches it with the admin token as a blob;
// its temporary URL is freed when the file changes or the preview closes.
export function FilePreview({ id, name = '', load }) {
  const [state, setState] = useState({ loading: true });

  useEffect(() => {
    let url = null;
    let cancelled = false;
    setState({ loading: true });
    load(id)
      .then((res) => {
        ({ url } = res);
        if (cancelled) URL.revokeObjectURL(url);
        else setState({ loading: false, ...res });
      })
      .catch((e) => !cancelled && setState({ loading: false, error: e?.message || 'Could not load the document.' }));
    return () => {
      cancelled = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [id, load]);

  const box = { height: { xs: '60vh', md: '70vh' }, bgcolor: 'background.neutral', borderRadius: 1, overflow: 'hidden' };

  if (state.loading) {
    return <Stack alignItems="center" justifyContent="center" sx={box}><CircularProgress size={28} /></Stack>;
  }
  if (state.error) {
    return <Stack alignItems="center" justifyContent="center" sx={{ ...box, p: 3 }}><Typography color="error" variant="body2">{state.error}</Typography></Stack>;
  }

  const lower = (name || '').toLowerCase();
  const isImage = state.type.startsWith('image/') || /\.(jpe?g|png|webp|gif)$/.test(lower);
  const isPdf = state.type === 'application/pdf' || lower.endsWith('.pdf');

  if (isImage) {
    return (
      <Stack alignItems="center" justifyContent="center" sx={box}>
        <Box component="img" src={state.url} alt={name} sx={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
      </Stack>
    );
  }
  if (isPdf) {
    return <Box component="iframe" src={state.url} title={name || 'Document'} sx={{ ...box, width: '100%', border: 0, display: 'block' }} />;
  }
  return (
    <Stack alignItems="center" justifyContent="center" spacing={2} sx={{ ...box, p: 3 }}>
      <Typography variant="body2" sx={{ color: 'text.secondary' }}>This file type can’t be shown here.</Typography>
      <Button variant="outlined" color="inherit" href={state.url} download={name || true}>Download</Button>
    </Stack>
  );
}

FilePreview.propTypes = {
  id: PropTypes.oneOfType([PropTypes.number, PropTypes.string]).isRequired,
  name: PropTypes.string,
  load: PropTypes.func.isRequired, // (id) => Promise<{ url, type }>
};
