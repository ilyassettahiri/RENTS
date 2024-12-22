import Stack from '@mui/material/Stack';
import Avatar from '@mui/material/Avatar';
import Collapse from '@mui/material/Collapse';
import Typography from '@mui/material/Typography';
import PropTypes from 'prop-types'; // Import PropTypes
import TextMaxLine from 'src/components/text-max-line';
import Box from '@mui/material/Box';
import Verified from 'src/sections/components/listings/list/verified';

import { useBoolean } from 'src/hooks/use-boolean';
import { Iconify } from 'src/components/iconifyy';
import { CollapseButton } from './styles';


export function ChatRoomSingle({ participant }) {
  const collapse = useBoolean(true);

  const renderInfo = (
    <Stack alignItems="center" sx={{ py: 5 }}>
      <Avatar
        alt={participant?.name}

        src={`${process.env.NEXT_PUBLIC_IMAGE_BASE_URL}${participant?.avatarUrl}`}
        sx={{ width: 96, height: 96, mb: 2 }}
      />

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          <TextMaxLine variant="subtitle1" line={1} sx={{ flexShrink: 1, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {participant?.name}
                          </TextMaxLine>
                          <Verified />
                </Box>


      <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
        {participant?.role}
      </Typography>
    </Stack>
  );

  const renderContact = (
    <Stack spacing={2} sx={{ px: 2, py: 2.5 }}>
      {[
        { icon: 'mingcute:location-fill', value: participant?.address },
        { icon: 'solar:phone-bold', value: participant?.phoneNumber },
        { icon: 'fluent:mail-24-filled', value: participant?.email },
      ].map((item) => (
        <Stack
          key={item.icon}
          spacing={1}
          direction="row"
          sx={{ typography: 'body2', wordBreak: 'break-all' }}
        >
          <Iconify icon={item.icon} sx={{ flexShrink: 0, color: 'text.disabled' }} />
          {item.value}
        </Stack>
      ))}
    </Stack>
  );

  return (
    <>
      {renderInfo}

      <CollapseButton selected={collapse.value} onClick={collapse.onToggle}>
        Information
      </CollapseButton>

      <Collapse in={collapse.value}>{renderContact}</Collapse>
    </>
  );
}

// Define prop types for the participant prop
ChatRoomSingle.propTypes = {
  participant: PropTypes.shape({
    name: PropTypes.string,
    avatarUrl: PropTypes.string,
    role: PropTypes.string,
    address: PropTypes.string,
    phoneNumber: PropTypes.string,
    email: PropTypes.string,
  }).isRequired,
};
