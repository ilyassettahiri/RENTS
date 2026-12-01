'use client';

import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Card from '@mui/material/Card';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Drawer from '@mui/material/Drawer';
import Typography from '@mui/material/Typography';
import CardActionArea from '@mui/material/CardActionArea';
import { alpha, useTheme } from '@mui/material/styles';

import { useResponsive } from 'src/hooks/use-responsive';
import Iconify from 'src/components/iconify';

import { faqStrings } from './faqs-strings';

export default function SupportNav({ topic, data, onChangeTopic, open, onClose, lang = 'en' }) {
  const s = faqStrings(lang);
  const theme = useTheme();
  const mdUp = useResponsive('up', 'md');

  const contactMethods = [
    {
      title: s.emailUs,
      subtitle: 'contact@rents.ma',
      icon: 'solar:letter-bold-duotone',
      href: 'mailto:contact@rents.ma',
      color: theme.palette.primary.main,
    },
    {
      title: s.callSupport,
      subtitle: '+212 673-044836',
      icon: 'solar:phone-calling-bold-duotone',
      href: 'tel:+212673044836',
      color: theme.palette.info.main,
    },
  ];

  const renderContent = (
    <Stack spacing={3} sx={{ p: { xs: 2.5, md: 0 }, width: { md: 280 }, position: { md: 'sticky' }, top: { md: 96 }, alignSelf: { md: 'flex-start' } }}>
      {/* Topics List Card */}
      <Card
        elevation={0}
        sx={{
          p: 1.5,
          borderRadius: 3,
          border: `solid 1px ${alpha(theme.palette.grey[500], 0.12)}`,
          bgcolor: 'background.paper',
        }}
      >
        <Typography variant="overline" sx={{ px: 1.5, pt: 1, pb: 1, display: 'block', color: 'text.secondary' }}>
          {s.categories}
        </Typography>

        <Tabs
          value={topic}
          onChange={onChangeTopic}
          orientation="vertical"
          sx={{
            '& .MuiTabs-indicator': {
              width: 3,
              borderRadius: '2px',
            },
          }}
        >
          {data.map((item) => (
            <Tab
              key={item.title}
              value={item.title}
              label={item.title}
              icon={<Iconify icon="solar:question-square-bold-duotone" width={22} />}
              iconPosition="start"
              sx={{
                minHeight: 48,
                borderRadius: 2,
                justifyContent: 'flex-start',
                // labels left-aligned on one or two lines (they were centred and wrapped oddly)
                textAlign: 'left',
                lineHeight: 1.35,
                textTransform: 'none',
                fontWeight: 600,
                fontSize: '0.875rem',
                mb: 0.5,
                '&.Mui-selected': {
                  bgcolor: alpha(theme.palette.primary.main, 0.08),
                  color: 'primary.main',
                },
              }}
            />
          ))}
        </Tabs>
      </Card>

      {/* 24/7 Support Card */}
      <Card
        elevation={0}
        sx={{
          p: 2.5,
          borderRadius: 3,
          border: `solid 1px ${alpha(theme.palette.grey[500], 0.12)}`,
          bgcolor: 'background.paper',
        }}
      >
        <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 0.5 }}>
          {s.stillNeedHelp}
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2.5 }}>
          {s.supportText}
        </Typography>

        <Stack spacing={1.5}>
          {contactMethods.map((method) => (
            <CardActionArea
              key={method.title}
              component={Link}
              href={method.href}
              underline="none"
              sx={{
                p: 1.5,
                borderRadius: 2,
                border: `1px solid ${alpha(theme.palette.grey[500], 0.12)}`,
                bgcolor: alpha(theme.palette.grey[500], 0.02),
                '&:hover': {
                  bgcolor: alpha(method.color, 0.04),
                  borderColor: alpha(method.color, 0.24),
                },
              }}
            >
              <Stack direction="row" spacing={1.5} alignItems="center">
                <Box
                  sx={{
                    width: 36,
                    height: 36,
                    borderRadius: 1.5,
                    bgcolor: alpha(method.color, 0.1),
                    color: method.color,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Iconify icon={method.icon} width={20} />
                </Box>
                <Stack>
                  <Typography variant="subtitle2" color="text.primary">
                    {method.title}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {method.subtitle}
                  </Typography>
                </Stack>
              </Stack>
            </CardActionArea>
          ))}
        </Stack>
      </Card>
    </Stack>
  );

  if (mdUp) {
    return renderContent;
  }

  return (
    <Drawer open={open} onClose={onClose} PaperProps={{ sx: { width: 300, p: 2 } }}>
      {renderContent}
    </Drawer>
  );
}

SupportNav.propTypes = {
  data: PropTypes.array,
  lang: PropTypes.string,
  onChangeTopic: PropTypes.func,
  onClose: PropTypes.func,
  open: PropTypes.bool,
  topic: PropTypes.string,
};
