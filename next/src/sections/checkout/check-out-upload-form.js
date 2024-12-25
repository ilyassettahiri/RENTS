'use client';

import { useState, useCallback } from 'react';
import PropTypes from 'prop-types';

import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';

import { Upload } from 'src/components/upload';

// ----------------------------------------------------------------------

export default function CheckOutUploadForm({onFilesChange }) {
  const [files, setFiles] = useState([]);

  const handleDrop = useCallback(
    (acceptedFiles) => {
      const newFiles = [...files, ...acceptedFiles];
      setFiles(newFiles);
      onFilesChange(newFiles); // Notify parent of file changes
      console.log('Files after drop:', newFiles); // Log new files
    },
    [files, onFilesChange]
  );

  const handleRemoveFile = (inputFile) => {
    const filtered = files.filter((file) => file !== inputFile);
    setFiles(filtered);
    onFilesChange(filtered); // Notify parent of file changes
    console.log('Files after removing one:', filtered); // Log remaining files
  };

  const handleRemoveAllFiles = () => {
    setFiles([]);
    onFilesChange([]); // Notify parent of file changes
    console.log('Files after removing all:', []); // Log empty files
  };

  return (
    <Stack spacing={3}>


      <Upload multiple value={files} onDrop={handleDrop} onRemove={handleRemoveFile} />

      <Stack direction="row" spacing={2}>
        {!!files.length && (
          <Button variant="outlined" color="inherit" onClick={handleRemoveAllFiles}>
            Remove all
          </Button>
        )}
      </Stack>
    </Stack>
  );
}

CheckOutUploadForm.propTypes = {

  onFilesChange: PropTypes.func.isRequired,
};
