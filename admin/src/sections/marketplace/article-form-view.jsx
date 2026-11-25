'use client';

import PropTypes from 'prop-types';
import { useState, useEffect } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Grid from '@mui/material/Unstable_Grid2';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';
import Autocomplete, { createFilterOptions } from '@mui/material/Autocomplete';

import { paths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';

import { endpoints } from 'src/utils/axios';

import { DashboardContent } from 'src/layouts/dashboard';
import { saveArticle, useAdminList, createBlogTag, useAdminArticle, BLOG_IMAGE_BASE } from 'src/actions/marketplace';

import { Upload } from 'src/components/upload';
import { Editor } from 'src/components/editor';
import { toast } from 'src/components/snackbar';

const filterTags = createFilterOptions();

// Write or edit a blog article (POST admin/articles[/id]). Saving publishes it on
// rents.ma/post/<address>. The address is set at creation and kept when editing.

export function ArticleFormView({ id }) {
  const router = useRouter();
  const editing = Boolean(id);
  const { article, options: articleOptions, loading } = useAdminArticle(id);
  // Categories, authors and tags come with the list endpoint (first page is enough)
  const { meta: listMeta } = useAdminList(endpoints.admin.articles, { page: 1 });
  const options = editing ? articleOptions : listMeta;

  const [form, setForm] = useState({ title: '', content: '', blogcategory_id: '', author_id: '', tags: [] });
  const [thumb, setThumb] = useState(null);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (article) {
      setForm({
        title: article.title || '',
        content: article.content || '',
        blogcategory_id: article.category?.id || '',
        author_id: article.author?.id || '',
        tags: (article.tags || []).map((t) => t.id),
      });
    }
  }, [article]);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });
  const [newTags, setNewTags] = useState([]); // tags created on this page
  const tagOptions = [...(options?.tags || []), ...newTags.filter((n) => !(options?.tags || []).some((t) => t.id === n.id))];

  // Picking "Add …" creates the tag (POST blogs/tag), then selects it
  const changeTags = async (e, value) => {
    const typed = value.find((t) => t.inputValue);
    if (!typed) {
      setForm({ ...form, tags: value.map((t) => t.id) });
      return;
    }
    const name = typed.inputValue.trim();
    const existing = tagOptions.find((t) => t.name.toLowerCase() === name.toLowerCase());
    try {
      const tag = existing || (await createBlogTag(name));
      if (!existing) setNewTags((list) => [...list, tag]);
      setForm({ ...form, tags: [...new Set([...value.filter((t) => !t.inputValue).map((t) => t.id), tag.id])] });
      if (!existing) toast.success(`Tag "${tag.name}" created`);
    } catch (err) {
      toast.error(err?.message || 'Could not create the tag');
    }
  };

  const submit = async () => {
    setSaving(true);
    setErrors({});
    try {
      const res = await saveArticle(id, { ...form, thumb });
      toast.success(editing ? 'Article updated.' : 'Article published on rents.ma.');
      if (!editing) router.push(paths.dashboard.articleEdit(res.data.id));
    } catch (e) {
      setErrors(e?.errors || {});
      toast.error(e?.message || 'Could not save the article.');
    } finally {
      setSaving(false);
    }
  };

  if (editing && loading) {
    return (
      <DashboardContent>
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
          <CircularProgress />
        </Box>
      </DashboardContent>
    );
  }

  const err = (key) => (errors[key] ? errors[key][0] : undefined);
  const preview = thumb || (article?.thumb ? `${BLOG_IMAGE_BASE}${article.thumb}` : null);

  return (
    <DashboardContent maxWidth="lg">
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 3 }} spacing={2}>
        <Typography variant="h4">{editing ? 'Edit article' : 'New article'}</Typography>
        <Stack direction="row" spacing={1}>
          {editing && article?.url && (
            <Button color="inherit" href={`https://rents.ma/post/${article.url}`} target="_blank" rel="noopener noreferrer">
              View on rents.ma
            </Button>
          )}
          <Button variant="contained" disabled={saving} onClick={submit}>
            {saving ? 'Saving…' : editing ? 'Save changes' : 'Publish'}
          </Button>
        </Stack>
      </Stack>

      <Grid container spacing={3}>
        <Grid xs={12} md={8}>
          <Card sx={{ p: 3 }}>
            <Stack spacing={3}>
              <TextField label="Title" value={form.title} onChange={set('title')} error={Boolean(err('title'))} helperText={err('title')} />
              <Box>
                <Typography variant="subtitle2" sx={{ mb: 1 }}>
                  Content
                </Typography>
                <Editor
                  fullItem
                  value={form.content}
                  onChange={(html) => setForm((f) => ({ ...f, content: html }))}
                  placeholder="Write the article…"
                  sx={{ maxHeight: 640 }}
                />
                {err('content') && (
                  <Typography variant="caption" color="error">
                    {err('content')}
                  </Typography>
                )}
              </Box>
            </Stack>
          </Card>
        </Grid>

        <Grid xs={12} md={4}>
          <Card sx={{ p: 3 }}>
            <Stack spacing={3}>
              <TextField select label="Category" value={form.blogcategory_id} onChange={set('blogcategory_id')} error={Boolean(err('blogcategory_id'))} helperText={err('blogcategory_id')}>
                {(options?.categories || []).map((c) => (
                  <MenuItem key={c.id} value={c.id}>
                    {c.name}
                  </MenuItem>
                ))}
              </TextField>
              <TextField select label="Author" value={form.author_id} onChange={set('author_id')} error={Boolean(err('author_id'))} helperText={err('author_id')}>
                {(options?.authors || []).map((a) => (
                  <MenuItem key={a.id} value={a.id}>
                    {a.name}
                  </MenuItem>
                ))}
              </TextField>
              <Autocomplete
                multiple
                options={tagOptions}
                getOptionLabel={(t) => t.label || t.name}
                isOptionEqualToValue={(o, v) => o.id === v.id}
                value={tagOptions.filter((t) => form.tags.includes(t.id))}
                onChange={changeTags}
                filterOptions={(opts, params) => {
                  const filtered = filterTags(opts, params);
                  const typed = params.inputValue.trim();
                  if (typed && !opts.some((t) => t.name.toLowerCase() === typed.toLowerCase())) {
                    filtered.push({ id: `new:${typed}`, inputValue: typed, name: typed, label: `Add "${typed}"` });
                  }
                  return filtered;
                }}
                renderInput={(params) => <TextField {...params} label="Tags" helperText="Type a new tag and pick Add to create it" />}
              />
              <Box>
                <Typography variant="subtitle2" sx={{ mb: 1 }}>
                  Cover photo {editing ? '(leave empty to keep the current one)' : ''}
                </Typography>
                <Upload
                  value={preview}
                  accept={{ 'image/jpeg': [], 'image/png': [], 'image/webp': [] }}
                  maxSize={10 * 1024 * 1024}
                  onDrop={(files) => files[0] && setThumb(files[0])}
                  onDelete={() => setThumb(null)}
                  error={Boolean(err('thumb'))}
                  helperText={err('thumb') || 'JPG, PNG or WebP, up to 10 MB. Resized to 800 px wide.'}
                />
              </Box>
              {editing && (
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  Address: rents.ma/post/{article?.url} (kept when you edit, so links keep working)
                </Typography>
              )}
            </Stack>
          </Card>
        </Grid>
      </Grid>
    </DashboardContent>
  );
}

ArticleFormView.propTypes = { id: PropTypes.string };
