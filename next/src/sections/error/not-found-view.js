'use client';

import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';


import { RouterLink } from 'src/routes/components';
import MainLayout from 'src/layouts/main';
import { useTranslate } from 'src/locales/use-locales';

export default function NotFoundView() {
  const { t } = useTranslate();

  return (
    <MainLayout>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '80vh',
          backgroundColor: 'background.default',
        }}
      >
        <Container maxWidth="sm">
          <Stack
            spacing={3}
            alignItems="center"
            textAlign="center"
            sx={{ py: 4, px: 2 }}
          >

            <Typography variant="h2" component="h1">
              {t('Oops! Page Not Found')}
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Sorry, we couldn’t find the page you’re looking for. It may have
              been moved or deleted.
            </Typography>
            <Button
              component={RouterLink}
              href="/"
              variant="contained"
              size="large"
            >
              {t('Go Back Home')}
            </Button>
          </Stack>
        </Container>
      </Box>
    </MainLayout>
  );
}
