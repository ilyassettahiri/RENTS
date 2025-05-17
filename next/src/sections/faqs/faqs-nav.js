import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Tabs from '@mui/material/Tabs';
import Stack from '@mui/material/Stack';
import Drawer from '@mui/material/Drawer';
import { styled } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import Tab, { tabClasses } from '@mui/material/Tab';
import CardActionArea from '@mui/material/CardActionArea';

import { useResponsive } from 'src/hooks/use-responsive';

import Image from 'src/components/image';
import Scrollbar from 'src/components/scrollbar';
import ChatIcon from 'src/assets/icons/ChatIcon';
import PhoneIcon from 'src/assets/icons/PhoneIcon';
import  EmailIcon  from 'src/assets/icons/EmailIcon';


// ----------------------------------------------------------------------

const StyledButton = styled((props) => (
  <CardActionArea sx={{ borderRadius: 1 }}>
    <Stack direction="row" alignItems="center" spacing={2} {...props} />
  </CardActionArea>
))(({ theme }) => ({
  ...theme.typography.subtitle2,
  padding: theme.spacing(2),
  borderRadius: theme.shape.borderRadius,
  border: `solid 1px ${theme.palette.divider}`,
}));

// ----------------------------------------------------------------------

export default function SupportNav({ topic, data, onChangeTopic, open, onClose }) {
  const mdUp = useResponsive('up', 'md');

  const renderContent = (
    <Scrollbar
      sx={{
        py: { xs: 3, md: 0 },
      }}
    >
      <Tabs
        value={topic}
        onChange={onChangeTopic}
        orientation="vertical"
        sx={{
          pl: { xs: 2.5, md: 0 },
        }}
      >
        {data.map((item) => (
          <Tab
            key={item.title}
            value={item.title}
            label={item.title}
            icon={
              <Image
                disabledEffect
                alt={item.icon}

                src={`${process.env.NEXT_PUBLIC_STATIC_IMAGE_BASE_URL}/icons/faq/${item.icon}`}
                sx={{ width: 28, height: 28, mr: `20px !important` }}
              />
            }
            sx={{
              height: 56,
              typography: 'body2',
              justifyContent: 'flex-start',
              [`& .${tabClasses.selected}`]: {
                typography: 'subtitle2',
              },
            }}
          />
        ))}
      </Tabs>

      <Box
        sx={{
          mt: { xs: 2.5, md: 5 },
          pl: { xs: 2.5, md: 0 },
          pr: { xs: 2.5, md: 5 },
        }}
      >
        <Typography variant="h4" paragraph>
          Do you still need help?
        </Typography>

        <Typography variant="body2" sx={{ color: 'text.secondary', mb: 4 }}>
          Always support whenever you need (24/7).
        </Typography>

        <Stack spacing={2}>
          <StyledButton>
          <EmailIcon width={24} />
            <Typography variant="subtitle2">Email</Typography>
          </StyledButton>

          <StyledButton>
            <ChatIcon width={24} />
            <Typography variant="subtitle2">Chat Now</Typography>
          </StyledButton>

          <StyledButton>
            <PhoneIcon width={24} />
            <Typography variant="subtitle2">
              {`Call `}
              <Box component="span" sx={{ color: 'primary.main' }}>
                +212 631-724613
              </Box>
            </Typography>
          </StyledButton>
        </Stack>
      </Box>
    </Scrollbar>
  );

  return mdUp ? (
    <Drawer
      variant="permanent"
      PaperProps={{
        sx: {
          width: 280,
          position: 'unset',
          bgcolor: 'background.default',
        },
      }}
    >
      {renderContent}
    </Drawer>
  ) : (
    <Drawer
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: { width: 280 },
      }}
    >
      {renderContent}
    </Drawer>
  );
}

SupportNav.propTypes = {
  data: PropTypes.array,
  onChangeTopic: PropTypes.func,
  onClose: PropTypes.func,
  open: PropTypes.bool,
  topic: PropTypes.string,
};
