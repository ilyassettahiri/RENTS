'use client';


import PropTypes from 'prop-types';

import Stack from '@mui/material/Stack';

import { useBoolean } from 'src/hooks/use-boolean';
import Button from '@mui/material/Button';
import Iconify from 'src/components/iconify';


import Switch from '@mui/material/Switch';
import Collapse from '@mui/material/Collapse';
import Typography from '@mui/material/Typography';
import FormControlLabel from '@mui/material/FormControlLabel';
import { useTranslation } from 'react-i18next';
import { FileManagerNewFolderDialog } from 'src/sections/checkout/file-manager-new-folder-dialog';



// ----------------------------------------------------------------------

export default function CheckOutUploadForm() {

  const { t } = useTranslation();

  const upload = useBoolean();

  return (
    <Stack spacing={5}>


          <Button
            variant="contained"
            size="large"
            startIcon={<Iconify icon="eva:cloud-upload-fill" />}
            onClick={upload.onTrue}
          >
            Upload
          </Button>

          <FileManagerNewFolderDialog open={upload.value} onClose={upload.onFalse} />




    </Stack>
  );
}


