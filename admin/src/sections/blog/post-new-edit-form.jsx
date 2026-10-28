import { z as zod } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMemo, useEffect, useCallback, useState } from 'react';

import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Switch from '@mui/material/Switch';
import Divider from '@mui/material/Divider';
import CardHeader from '@mui/material/CardHeader';
import Typography from '@mui/material/Typography';
import LoadingButton from '@mui/lab/LoadingButton';
import FormControlLabel from '@mui/material/FormControlLabel';

import { paths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';

import { useBoolean } from 'src/hooks/use-boolean';

import { toast } from 'src/components/snackbar';
import { Form, Field, schemaHelper } from 'src/components/hook-form';
import { createPost, getPostData } from 'src/actions/blog-ssr'; // Make sure getPostData is imported here

import { PostDetailsPreview } from './post-details-preview';

export const NewPostSchema = zod.object({
  title: zod.string().min(1, { message: 'Title is required!' }),

  content: schemaHelper.editor().min(100, { message: 'Content must be at least 100 characters' }),
  thumb: schemaHelper.file({ message: { required_error: 'Cover is required!' } }),
  tags: zod.string().array().min(2, { message: 'Must have at least 2 items!' }),

  blogcategory: zod.string().min(1, { message: 'Must have at least 1 item!' }),
  author: zod.string().min(1, { message: 'Must have at least 1 item!' }),

});

export function PostNewEditForm({ currentPost }) {
  const router = useRouter();
  const preview = useBoolean();
  const [postData, setPostData] = useState({ authors: [], tags: [], blogCategories: [] });

  const defaultValues = useMemo(
    () => ({
      title: currentPost?.title || '',

      content: currentPost?.content || '',
      thumb: currentPost?.thumb || null,

      tags: postData.tags.length >= 2
      ? postData.tags.slice(0, 2).map(tag => tag.attributes.name)
      : currentPost?.tags || [],


      blogcategory: postData.blogCategories.length > 0
        ? postData.blogCategories[0].attributes.name
        : currentPost?.blogcategory || '',
      author: postData.authors.length > 0
        ? postData.authors[0].attributes.name
        : currentPost?.author || '',


    }),
    [currentPost, postData.tags, postData.blogCategories, postData.authors]
  );



  const methods = useForm({
    mode: 'all',
    resolver: zodResolver(NewPostSchema),
    defaultValues,
  });

  const {
    reset,
    watch,
    setValue,
    handleSubmit,
    formState: { isSubmitting, isValid },
  } = methods;

  const values = watch();

  useEffect(() => {
    if (currentPost) {
      reset(defaultValues);
    }
  }, [currentPost, defaultValues, reset]);

  useEffect(() => {
    async function fetchData() {
      try {
        const data = await getPostData();
        setPostData(data.data);


        if (data.data.tags.length >= 2) {
          methods.setValue('tags', data.data.tags.slice(0, 2).map(tag => tag.attributes.name));
        }

        if (data.data.blogCategories.length > 0) {
          methods.setValue('blogcategory', data.data.blogCategories[0].attributes.name);
        }
        if (data.data.authors.length > 0) {
            methods.setValue('author', data.data.authors[0].attributes.name);
        }


      } catch (error) {
        console.error('Error fetching post data:', error);
      }
    }
    fetchData();
  }, [methods]);

  const onSubmit = handleSubmit(async (data) => {
    try {
      // Create a new post or update an existing post
      if (!currentPost) {
        await createPost(data);
        toast.success('Create success!');
      } else {
        // Update existing post logic here (if needed)
        toast.success('Update success!');
      }
      reset();
      preview.onFalse();
      router.push('/dashboard/post/');

      console.info('DATA', data);
    } catch (error) {
      console.error(error);
      toast.error('An error occurred while creating the post');
    }
  });

  const handleRemoveFile = useCallback(() => {
    setValue('thumb', null);
  }, [setValue]);

  const renderDetails = (
    <Card>


      <Stack spacing={3} sx={{ p: 3 }}>
        <Field.Text name="title" label="Post title" />


        <Stack spacing={1.5}>
          <Typography variant="subtitle2">Content</Typography>
          <Field.Editor name="content" sx={{ maxHeight: 480 }} />
        </Stack>

        <Stack spacing={1.5}>
          <Typography variant="subtitle2">Cover</Typography>
          <Field.Upload name="thumb" maxSize={333145728} onDelete={handleRemoveFile} />
        </Stack>
      </Stack>
    </Card>
  );

  const renderProperties = (
    <Card>


      <Stack spacing={3} sx={{ p: 3 }}>
        <Field.Autocomplete
          name="tags"
          label="Tags"
          placeholder="+ Tags"
          multiple
          freeSolo
          disableCloseOnSelect
          options={postData.tags.map((option) => option.attributes.name)}
          getOptionLabel={(option) => option}
          isOptionEqualToValue={(option, value) => option === value}
          renderOption={(props, option) => (
            <li {...props} key={option}>
              {option}
            </li>
          )}
          renderTags={(selected, getTagProps) =>
            selected.map((option, index) => (
              <Chip
                {...getTagProps({ index })}
                key={option}
                label={option}
                size="small"
                color="info"
                variant="soft"
              />
            ))
          }
        />

        <Field.Autocomplete
          name="blogcategory"
          label="Blog Category"
          placeholder="+ Blog Category"
          freeSolo
          disableCloseOnSelect
          options={postData.blogCategories.map((option) => option.attributes.name)}
          getOptionLabel={(option) => option}
          isOptionEqualToValue={(option, value) => option === value}
          renderOption={(props, option) => (
            <li {...props} key={option}>
              {option}
            </li>
          )}
          renderTags={(selected, getTagProps) =>
            selected.map((option, index) => (
              <Chip
                {...getTagProps({ index })}
                key={option}
                label={option}
                size="small"
                color="info"
                variant="soft"
              />
            ))
          }
        />

        <Field.Autocomplete
          name="author"
          label="Author"
          placeholder="+ Author"
          freeSolo
          disableCloseOnSelect
          options={postData.authors.map((option) => option.attributes.name)}
          getOptionLabel={(option) => option}
          isOptionEqualToValue={(option, value) => option === value}
          renderOption={(props, option) => (
            <li {...props} key={option}>
              {option}
            </li>
          )}
          renderTags={(selected, getTagProps) =>
            selected.map((option, index) => (
              <Chip
                {...getTagProps({ index })}
                key={option}
                label={option}
                size="small"
                color="info"
                variant="soft"
              />
            ))
          }
        />




      </Stack>
    </Card>
  );

  const renderActions = (
    <Box display="flex" alignItems="center" flexWrap="wrap" justifyContent="flex-end">
      <FormControlLabel
        control={<Switch defaultChecked inputProps={{ id: 'publish-switch' }} />}
        label="Publish"
        sx={{ pl: 3, flexGrow: 1 }}
      />

      <div>
        <Button color="inherit" variant="outlined" size="large" onClick={preview.onTrue}>
          Preview
        </Button>

        <LoadingButton
          type="submit"
          variant="contained"
          size="large"
          loading={isSubmitting}
          sx={{ ml: 2 }}
        >
          {!currentPost ? 'Create post' : 'Save changes'}
        </LoadingButton>
      </div>
    </Box>
  );

  return (
    <Form methods={methods} onSubmit={onSubmit}>
      <Stack spacing={5} sx={{ mx: 'auto', mb: 5, maxWidth: { xs: 720, xl: 880 } }}>
        {renderDetails}
        {renderProperties}
        {renderActions}
      </Stack>

      <PostDetailsPreview
        isValid={isValid}
        onSubmit={onSubmit}
        title={values.title}
        open={preview.value}
        content={values.content}
        onClose={preview.onFalse}
        thumb={values.thumb}
        isSubmitting={isSubmitting}
        description={values.description}
      />
    </Form>
  );
}
