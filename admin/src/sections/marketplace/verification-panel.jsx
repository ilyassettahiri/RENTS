'use client';

import PropTypes from 'prop-types';
import { useState, useEffect } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import Divider from '@mui/material/Divider';
import TextField from '@mui/material/TextField';
import CardHeader from '@mui/material/CardHeader';
import Typography from '@mui/material/Typography';
import DialogTitle from '@mui/material/DialogTitle';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import CircularProgress from '@mui/material/CircularProgress';

import { openDocument, reviewDocument, fetchDocumentUrl, useStoreVerification } from 'src/actions/marketplace';

import { Label } from 'src/components/label';
import { toast } from 'src/components/snackbar';
import { ConfirmDialog } from 'src/components/custom-dialog';

import { fDay } from './status';

// Verified businesses only (admin/stores/{id}/verification): the company's legal identity and
// documents. Preview each file inside the admin (private, fetched with your token; Previous/Next
// move through them), approve it or refuse it with a reason (the company is emailed). The store can be approved once every required document is.

export const VERIFY_STATE = {
  verified: { label: 'Verified business', color: 'success' },
  submitted: { label: 'Documents to review', color: 'warning' },
  ready: { label: 'Complete, not sent yet', color: 'info' },
  changes_requested: { label: 'Waiting for new documents', color: 'error' },
  incomplete: { label: 'Application incomplete', color: 'default' },
};

const DOC_COLOR = { approved: 'success', rejected: 'error', pending: 'warning' };
const FORM = { SARL: 'SARL', SARL_AU: 'SARL AU', SA: 'SA', SNC: 'SNC', SCS: 'SCS', BRANCH: 'Branch of a company' };

function Row({ label, children }) {
  return (
    <Stack direction="row" spacing={1} sx={{ py: 0.5 }}>
      <Typography variant="body2" sx={{ color: 'text.secondary', minWidth: 150 }}>{label}</Typography>
      <Typography component="div" variant="body2" sx={{ wordBreak: 'break-word' }}>{children || <Box component="span" sx={{ color: 'error.main' }}>missing</Box>}</Typography>
    </Stack>
  );
}

Row.propTypes = { label: PropTypes.string, children: PropTypes.node };

// Shows one document inside the admin (PDF in a frame, image as a picture). The file is fetched
// with the admin token as a blob; its temporary URL is freed when the document changes or closes.
function DocumentPreview({ file }) {
  const [state, setState] = useState({ loading: true });

  useEffect(() => {
    let url = null;
    let cancelled = false;
    setState({ loading: true });
    fetchDocumentUrl(file.id)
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
  }, [file.id]);

  const box = { height: { xs: '60vh', md: '70vh' }, bgcolor: 'background.neutral', borderRadius: 1, overflow: 'hidden' };

  if (state.loading) {
    return <Stack alignItems="center" justifyContent="center" sx={box}><CircularProgress size={28} /></Stack>;
  }
  if (state.error) {
    return <Stack alignItems="center" justifyContent="center" sx={{ ...box, p: 3 }}><Typography color="error" variant="body2">{state.error}</Typography></Stack>;
  }

  const name = (file.name || '').toLowerCase();
  const isImage = state.type.startsWith('image/') || /\.(jpe?g|png|webp|gif)$/.test(name);
  const isPdf = state.type === 'application/pdf' || name.endsWith('.pdf');

  if (isImage) {
    return (
      <Stack alignItems="center" justifyContent="center" sx={box}>
        <Box component="img" src={state.url} alt={file.name} sx={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
      </Stack>
    );
  }
  if (isPdf) {
    return <Box component="iframe" src={state.url} title={file.name} sx={{ ...box, width: '100%', border: 0, display: 'block' }} />;
  }
  return (
    <Stack alignItems="center" justifyContent="center" spacing={2} sx={{ ...box, p: 3 }}>
      <Typography variant="body2" sx={{ color: 'text.secondary' }}>This file type can’t be shown here.</Typography>
      <Button variant="outlined" color="inherit" href={state.url} download={file.name}>Download</Button>
    </Stack>
  );
}

DocumentPreview.propTypes = {
  file: PropTypes.shape({ id: PropTypes.oneOfType([PropTypes.number, PropTypes.string]), name: PropTypes.string }).isRequired,
};

export function VerificationPanel({ storeId }) {
  const { verification: v, loading, error } = useStoreVerification(storeId);
  const [refuse, setRefuse] = useState(null); // document being refused
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(null);
  const [preview, setPreview] = useState(null); // type of the document being previewed

  const act = async (doc, status, why) => {
    setBusy(doc.id);
    try {
      await reviewDocument(doc.id, { status, ...(why ? { reason: why } : {}) });
      toast.success(status === 'approved' ? 'Document approved.' : 'Document refused. The company was emailed.');
      setRefuse(null);
      setReason('');
      return true;
    } catch (e) {
      const first = e?.errors && Object.values(e.errors)[0]?.[0];
      toast.error(first || e?.message || 'The action failed.');
      return false;
    } finally {
      setBusy(null);
    }
  };

  const open = async (doc) => {
    try {
      await openDocument(doc.id);
    } catch (e) {
      toast.error(e?.message || 'Could not open the document.');
    }
  };

  if (loading) return <Card sx={{ p: 3 }}><CircularProgress size={24} /></Card>;
  if (error || !v) return <Card sx={{ p: 3 }}><Typography color="error">Could not load the verification.</Typography></Card>;

  const s = VERIFY_STATE[v.state] || VERIFY_STATE.incomplete;

  // Documents with a file, in the panel's order; the preview moves through them.
  const withFiles = v.documents.filter((doc) => doc.file);
  const at = withFiles.findIndex((doc) => doc.type === preview);
  const shown = at >= 0 ? withFiles[at] : null;
  const d = v.details;

  return (
    <Card>
      <CardHeader
        title="Company verification"
        subheader={v.exempt ? 'Free store of rents.ma: no documents needed.' : v.submitted_at ? `Sent ${fDay(v.submitted_at)}${v.verified_at ? ` · verified ${fDay(v.verified_at)}` : ''}` : 'Not sent by the company yet'}
        action={<Label color={v.exempt ? 'default' : s.color}>{v.exempt ? 'Exempt' : s.label}</Label>}
      />
      <Box sx={{ p: 3, pt: 2 }}>
        <Row label="Legal name">{d.legal_name}</Row>
        <Row label="Legal form">{FORM[d.legal_form] || d.legal_form}</Row>
        <Row label="RC number">{d.rc_number ? `${d.rc_number}${d.rc_city ? ` (${d.rc_city})` : ''}` : null}</Row>
        <Row label="ICE">{d.ice}</Row>
        <Row label="Taxe professionnelle">{d.tp_number}</Row>
        {v.terms?.version && (
          <Row label="Partner terms">{v.terms.accepted_at ? `Accepted ${fDay(v.terms.accepted_at)} (version ${v.terms.version})` : null}</Row>
        )}
        <Row label="Manager">{d.manager_name ? `${d.manager_name}${d.manager_id_number ? ` · ID ${d.manager_id_number}` : ''}` : null}</Row>

        <Divider sx={{ my: 2, borderStyle: 'dashed' }} />
        <Stack divider={<Divider sx={{ borderStyle: 'dashed' }} />}>
          {v.documents.map((doc) => (
            <Stack key={doc.type} direction={{ xs: 'column', sm: 'row' }} spacing={1.5} alignItems={{ sm: 'center' }} sx={{ py: 1.25 }}>
              <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                <Typography variant="subtitle2">
                  {doc.label}
                  {!doc.required && <Typography component="span" variant="caption" sx={{ color: 'text.secondary', ml: 1 }}>optional</Typography>}
                </Typography>
                {doc.file ? (
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    {doc.file.name} · {Math.round((doc.file.size || 0) / 1024)} KB · uploaded {fDay(doc.file.uploaded_at)}
                    {doc.file.status === 'rejected' && doc.file.rejection_reason ? ` · refused: “${doc.file.rejection_reason}”` : ''}
                  </Typography>
                ) : (
                  <Typography variant="caption" sx={{ color: doc.required ? 'error.main' : 'text.disabled' }}>Not uploaded</Typography>
                )}
              </Box>
              {doc.file && (
                <Stack direction="row" spacing={1} alignItems="center">
                  <Label color={DOC_COLOR[doc.file.status] || 'default'}>{doc.file.status}</Label>
                  <Button size="small" variant="outlined" color="inherit" onClick={() => setPreview(doc.type)}>View</Button>
                  {doc.file.status !== 'approved' && (
                    <Button size="small" variant="contained" color="success" disabled={busy === doc.file.id} onClick={() => act(doc.file, 'approved')}>Approve</Button>
                  )}
                  {doc.file.status !== 'rejected' && (
                    <Button size="small" color="error" disabled={busy === doc.file.id} onClick={() => { setReason(''); setRefuse(doc); }}>Refuse</Button>
                  )}
                </Stack>
              )}
            </Stack>
          ))}
        </Stack>
      </Box>

      <Dialog fullWidth maxWidth="md" open={Boolean(shown) && !refuse} onClose={() => setPreview(null)}>
        {shown && (
          <>
            <DialogTitle sx={{ pb: 1 }}>
              <Stack direction="row" spacing={1.5} alignItems="center">
                <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                  {shown.label}
                  <Typography variant="caption" component="div" sx={{ color: 'text.secondary' }} noWrap>
                    {at + 1} of {withFiles.length} · {shown.file.name}
                    {shown.file.status === 'rejected' && shown.file.rejection_reason ? ` · refused: “${shown.file.rejection_reason}”` : ''}
                  </Typography>
                </Box>
                <Label color={DOC_COLOR[shown.file.status] || 'default'}>{shown.file.status}</Label>
              </Stack>
            </DialogTitle>
            <DialogContent sx={{ pb: 1 }}>
              <DocumentPreview file={shown.file} />
            </DialogContent>
            <DialogActions sx={{ flexWrap: 'wrap', gap: 1 }}>
              <Button color="inherit" disabled={at <= 0} onClick={() => setPreview(withFiles[at - 1].type)}>Previous</Button>
              <Button color="inherit" disabled={at >= withFiles.length - 1} onClick={() => setPreview(withFiles[at + 1].type)}>Next</Button>
              <Button color="inherit" onClick={() => open(shown.file)}>New tab</Button>
              <Box sx={{ flexGrow: 1 }} />
              {shown.file.status !== 'rejected' && (
                <Button color="error" disabled={busy === shown.file.id} onClick={() => { setReason(''); setRefuse(shown); }}>Refuse</Button>
              )}
              {shown.file.status !== 'approved' && (
                <Button
                  variant="contained"
                  color="success"
                  disabled={busy === shown.file.id}
                  onClick={async () => {
                    if (!(await act(shown.file, 'approved'))) return;
                    // Move on to the next document still to review, if any
                    const next = withFiles.slice(at + 1).find((doc) => doc.file.status !== 'approved');
                    if (next) setPreview(next.type);
                  }}
                >
                  Approve
                </Button>
              )}
              <Button variant="outlined" color="inherit" onClick={() => setPreview(null)}>Close</Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      <ConfirmDialog
        open={Boolean(refuse)}
        onClose={() => !busy && setRefuse(null)}
        title={refuse ? `Refuse “${refuse.label}”?` : ''}
        content={
          <Stack spacing={2} sx={{ pt: 1 }}>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>The company receives this reason by email and is asked to upload a new document.</Typography>
            <TextField autoFocus multiline minRows={3} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. The extract is older than 3 months." inputProps={{ maxLength: 1000 }} />
          </Stack>
        }
        action={
          <Button variant="contained" color="error" disabled={Boolean(busy) || reason.trim().length < 5} onClick={() => act(refuse.file, 'rejected', reason.trim())}>
            Refuse
          </Button>
        }
      />
    </Card>
  );
}

VerificationPanel.propTypes = { storeId: PropTypes.string.isRequired };
