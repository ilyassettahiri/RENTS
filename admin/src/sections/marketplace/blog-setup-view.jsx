'use client';

import PropTypes from 'prop-types';
import { useState, useEffect } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Avatar from '@mui/material/Avatar';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Unstable_Grid2';
import TextField from '@mui/material/TextField';
import CardHeader from '@mui/material/CardHeader';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';

import { DashboardContent } from 'src/layouts/dashboard';
import { useBlogSetup, saveBlogItem, deleteBlogItem, BLOG_IMAGE_BASE } from 'src/actions/marketplace';

import { toast } from 'src/components/snackbar';
import { ConfirmDialog } from 'src/components/custom-dialog';

// Blog categories, authors and tags (admin/blog-setup). Something used by an article can't be
// deleted: move those articles first.

const KINDS = {
  categories: { title: 'Categories', one: 'category', image: 'Picture', help: 'Groups articles on the blog.' },
  authors: { title: 'Authors', one: 'author', image: 'Photo', bio: true, help: 'Shown with each article on rents.ma.' },
  tags: { title: 'Tags', one: 'tag', help: 'Keywords added to articles.' },
};

function errorText(e, fallback) {
  const first = e?.errors && Object.values(e.errors)[0]?.[0];
  return first || e?.message || fallback;
}

function ItemDialog({ kind, item, onClose }) {
  const k = KINDS[kind];
  const [name, setName] = useState('');
  const [bio, setBio] = useState('');
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setName(item?.name || '');
    setBio(item?.bio || '');
    setFile(null);
    setPreview(item?.image ? `${BLOG_IMAGE_BASE}/${item.image}` : null);
  }, [item]);

  useEffect(() => () => preview?.startsWith('blob:') && URL.revokeObjectURL(preview), [preview]);

  const save = async () => {
    setSaving(true);
    try {
      await saveBlogItem(kind, item?.id, { name: name.trim(), ...(k.bio ? { bio } : {}), ...(file ? { image: file } : {}) });
      toast.success(item?.id ? 'Saved' : `${k.one[0].toUpperCase()}${k.one.slice(1)} added`);
      onClose();
    } catch (e) {
      toast.error(errorText(e, 'Could not save'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <ConfirmDialog
      open={Boolean(item)}
      onClose={() => !saving && onClose()}
      title={item?.id ? `Edit ${k.one}` : `Add a ${k.one}`}
      content={
        <Stack spacing={2} sx={{ pt: 1 }}>
          <TextField autoFocus label="Name" value={name} onChange={(e) => setName(e.target.value)} inputProps={{ maxLength: 100 }} />
          {k.bio && <TextField label="Bio" multiline minRows={3} value={bio} onChange={(e) => setBio(e.target.value)} inputProps={{ maxLength: 1000 }} />}
          {k.image && (
            <Stack direction="row" spacing={2} alignItems="center">
              <Avatar src={preview || undefined} variant={kind === 'authors' ? 'circular' : 'rounded'} sx={{ width: 64, height: 64 }} />
              <Button component="label" variant="outlined" size="small">
                {preview ? `Change ${k.image.toLowerCase()}` : `Add a ${k.image.toLowerCase()}`}
                <input
                  hidden
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      setFile(f);
                      setPreview(URL.createObjectURL(f));
                    }
                  }}
                />
              </Button>
            </Stack>
          )}
        </Stack>
      }
      action={
        <Button variant="contained" disabled={saving || !name.trim()} onClick={save}>
          {saving ? 'Saving…' : 'Save'}
        </Button>
      }
    />
  );
}

ItemDialog.propTypes = {
  kind: PropTypes.string,
  item: PropTypes.shape({ id: PropTypes.string, name: PropTypes.string, bio: PropTypes.string, image: PropTypes.string }),
  onClose: PropTypes.func,
};

function KindCard({ kind, items, onEdit, onDelete }) {
  const k = KINDS[kind];
  return (
    <Card sx={{ height: 1 }}>
      <CardHeader
        title={`${k.title} (${items.length})`}
        subheader={k.help}
        action={
          <Button size="small" variant="contained" onClick={() => onEdit({})}>
            Add
          </Button>
        }
      />
      <Stack divider={<Divider sx={{ borderStyle: 'dashed' }} />} sx={{ p: 2, pt: 2.5 }}>
        {items.length === 0 && <Typography sx={{ color: 'text.secondary', p: 1 }}>None yet.</Typography>}
        {items.map((it) => (
          <Stack key={it.id} direction="row" spacing={1.5} alignItems="center" sx={{ py: 1 }}>
            {k.image && (
              <Avatar src={it.image ? `${BLOG_IMAGE_BASE}/${it.image}` : undefined} variant={kind === 'authors' ? 'circular' : 'rounded'} sx={{ width: 40, height: 40 }}>
                {(it.name || '?')[0]}
              </Avatar>
            )}
            <Box sx={{ flexGrow: 1, minWidth: 0 }}>
              <Typography variant="subtitle2" sx={{ wordBreak: 'break-word' }}>{it.name || '—'}</Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                {it.articles} article{it.articles === 1 ? '' : 's'}
              </Typography>
            </Box>
            <Button size="small" color="inherit" onClick={() => onEdit(it)}>
              Edit
            </Button>
            <Button size="small" color="error" disabled={it.articles > 0} title={it.articles > 0 ? 'Used by articles' : undefined} onClick={() => onDelete(it)}>
              Delete
            </Button>
          </Stack>
        ))}
      </Stack>
    </Card>
  );
}

KindCard.propTypes = { kind: PropTypes.string, items: PropTypes.arrayOf(PropTypes.shape({ id: PropTypes.string })), onEdit: PropTypes.func, onDelete: PropTypes.func };

export function BlogSetupView() {
  const { setup, loading, error } = useBlogSetup();
  const [editing, setEditing] = useState(null); // { kind, item }
  const [deleting, setDeleting] = useState(null); // { kind, item }
  const [busy, setBusy] = useState(false);

  if (error) {
    return (
      <DashboardContent>
        <Typography color="error">Could not load the blog setup.</Typography>
      </DashboardContent>
    );
  }
  if (loading || !setup) {
    return (
      <DashboardContent>
        <CircularProgress />
      </DashboardContent>
    );
  }

  return (
    <DashboardContent maxWidth="xl">
      <Typography variant="h4" sx={{ mb: 1 }}>
        Blog setup
      </Typography>
      <Typography variant="body2" sx={{ color: 'text.secondary', mb: 3 }}>
        Categories, authors and tags used by the articles. Something used by an article can&apos;t be deleted.
      </Typography>

      <Grid container spacing={3}>
        {Object.keys(KINDS).map((kind) => (
          <Grid key={kind} xs={12} md={6}>
            <KindCard
              kind={kind}
              items={setup[kind] || []}
              onEdit={(item) => setEditing({ kind, item })}
              onDelete={(item) => setDeleting({ kind, item })}
            />
          </Grid>
        ))}
      </Grid>

      <ItemDialog kind={editing?.kind || 'tags'} item={editing?.item || null} onClose={() => setEditing(null)} />

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => !busy && setDeleting(null)}
        title={deleting ? `Delete "${deleting.item.name}"?` : ''}
        content="It is not used by any article."
        action={
          <Button
            variant="contained"
            color="error"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              try {
                await deleteBlogItem(deleting.kind, deleting.item.id);
                toast.success('Deleted');
                setDeleting(null);
              } catch (e) {
                toast.error(errorText(e, 'Could not delete'));
              } finally {
                setBusy(false);
              }
            }}
          >
            Delete
          </Button>
        }
      />
    </DashboardContent>
  );
}
