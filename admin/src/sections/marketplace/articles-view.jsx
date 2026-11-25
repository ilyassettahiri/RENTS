'use client';

import { useState } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import Button from '@mui/material/Button';
import TableRow from '@mui/material/TableRow';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import TableContainer from '@mui/material/TableContainer';
import TablePagination from '@mui/material/TablePagination';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { endpoints } from 'src/utils/axios';

import { DashboardContent } from 'src/layouts/dashboard';
import { useAdminList, deleteArticle, BLOG_IMAGE_BASE } from 'src/actions/marketplace';

import { Label } from 'src/components/label';
import { toast } from 'src/components/snackbar';
import { Scrollbar } from 'src/components/scrollbar';
import { ConfirmDialog } from 'src/components/custom-dialog';

import { fDay } from './status';

// Blog articles (GET admin/articles), published on rents.ma/post/<address>.

export function ArticlesView() {
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [toDelete, setToDelete] = useState(null);
  const [busy, setBusy] = useState(false);
  const { rows, meta, loading, error } = useAdminList(endpoints.admin.articles, { q, page });

  const remove = async () => {
    setBusy(true);
    try {
      await deleteArticle(toDelete.id);
      toast.success('Article deleted.');
      setToDelete(null);
    } catch (e) {
      toast.error(e?.message || 'Could not delete the article.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <DashboardContent maxWidth="xl">
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 3 }}>
        <Typography variant="h4">Blog articles</Typography>
        <Button component={RouterLink} href={paths.dashboard.articleNew} variant="contained">
          New article
        </Button>
      </Stack>

      <Card>
        <TextField
          label="Search by title"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setPage(1);
          }}
          sx={{ m: 2.5, width: { xs: 'calc(100% - 40px)', md: 420 } }}
        />

        {error && <Typography sx={{ p: 3 }} color="error">Could not load the articles.</Typography>}

        <TableContainer>
          <Scrollbar>
            <Table size="small" sx={{ minWidth: 900 }}>
              <TableHead>
                <TableRow>
                  <TableCell>Article</TableCell>
                  <TableCell>Category</TableCell>
                  <TableCell>Author</TableCell>
                  <TableCell>Tags</TableCell>
                  <TableCell>Published</TableCell>
                  <TableCell align="right" />
                </TableRow>
              </TableHead>
              <TableBody>
                {rows.map((a) => (
                  <TableRow key={a.id} hover>
                    <TableCell>
                      <Stack direction="row" spacing={2} alignItems="center">
                        <Box
                          component="img"
                          src={a.thumb ? `${BLOG_IMAGE_BASE}${a.thumb}` : undefined}
                          alt=""
                          sx={{ width: 72, height: 48, borderRadius: 1, objectFit: 'cover', bgcolor: 'background.neutral', flexShrink: 0 }}
                        />
                        <Typography variant="subtitle2" sx={{ maxWidth: 360 }}>
                          {a.title}
                        </Typography>
                      </Stack>
                    </TableCell>
                    <TableCell>{a.category?.name || '—'}</TableCell>
                    <TableCell>{a.author?.name || '—'}</TableCell>
                    <TableCell>
                      <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
                        {(a.tags || []).map((t) => (
                          <Label key={t.id}>{t.name}</Label>
                        ))}
                      </Stack>
                    </TableCell>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>{fDay(a.created_at)}</TableCell>
                    <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                      <Button size="small" color="inherit" href={`https://rents.ma/post/${a.url}`} target="_blank" rel="noopener noreferrer">
                        View
                      </Button>
                      <Button size="small" component={RouterLink} href={paths.dashboard.articleEdit(a.id)}>
                        Edit
                      </Button>
                      <Button size="small" color="error" onClick={() => setToDelete(a)}>
                        Delete
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {!loading && rows.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} sx={{ py: 4, textAlign: 'center', color: 'text.secondary' }}>
                      No article yet.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </Scrollbar>
        </TableContainer>

        <TablePagination
          component="div"
          count={meta.total || 0}
          page={(meta.page || page) - 1}
          rowsPerPage={meta.per_page || 25}
          rowsPerPageOptions={[]}
          onPageChange={(e, p) => setPage(p + 1)}
        />
      </Card>

      <ConfirmDialog
        open={Boolean(toDelete)}
        onClose={() => setToDelete(null)}
        title="Delete this article?"
        content={`"${toDelete?.title || ''}" disappears from the blog and its address stops working. This cannot be undone.`}
        action={
          <Button variant="contained" color="error" disabled={busy} onClick={remove}>
            Delete
          </Button>
        }
      />
    </DashboardContent>
  );
}
