import Stack from '@mui/material/Stack';
import Avatar from '@mui/material/Avatar';
import Dialog from '@mui/material/Dialog';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import TextMaxLine from 'src/components/text-max-line';
import Box from '@mui/material/Box';

import DialogContent from '@mui/material/DialogContent';

import PropTypes from 'prop-types'; // Import PropTypes
import { varAlpha } from 'src/theme/styles';
import { Iconify } from 'src/components/iconifyy';
import Verified from 'src/sections/components/listings/list/verified';

// ----------------------------------------------------------------------

export function ChatRoomParticipantDialog({ participant, open, onClose }) {
  return (
    <Dialog fullWidth maxWidth="xs" open={open} onClose={onClose}>
      <IconButton onClick={onClose} sx={{ position: 'absolute', right: 8, top: 8 }} aria-label="Open close line">
        <Iconify icon="mingcute:close-line" />
      </IconButton>

      <DialogContent sx={{ py: 5, px: 3, display: 'flex' }}>
        <Avatar
          alt={participant.name}

          src={`${process.env.NEXT_PUBLIC_IMAGE_BASE_URL}${participant.avatarUrl}`}
          sx={{ width: 96, height: 96, mr: 3 }}
        />

        <Stack spacing={1}>
          <Typography variant="caption" sx={{ color: 'primary.main' }}>
            {participant.role}
          </Typography>



          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <TextMaxLine variant="subtitle1" line={1} sx={{ flexShrink: 1, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {participant.name}
                    </TextMaxLine>
                    <Verified />
          </Box>


          <Stack direction="row" sx={{ typography: 'caption', color: 'text.disabled' }}>
            <Iconify
              icon="mingcute:location-fill"
              width={16}
              sx={{ flexShrink: 0, mr: 0.5, mt: '2px' }}
            />
            {participant.address}
          </Stack>

          <Stack spacing={1} direction="row" sx={{ pt: 1.5 }}>
            <IconButton
              size="small"
              color="error"
              aria-label="Open phone icon"
              sx={{
                borderRadius: 1,
                bgcolor: (theme) => varAlpha(theme.vars.palette.error.mainChannel, 0.08),
                '&:hover': {
                  bgcolor: (theme) => varAlpha(theme.vars.palette.error.mainChannel, 0.16),
                },
              }}
            >
              <Iconify width={18} icon="solar:phone-bold" />
            </IconButton>

            <IconButton
              size="small"
              color="info"
              aria-label="Open chat-round-dots-bold"
              sx={{
                borderRadius: 1,
                bgcolor: (theme) => varAlpha(theme.vars.palette.info.mainChannel, 0.08),
                '&:hover': {
                  bgcolor: (theme) => varAlpha(theme.vars.palette.info.mainChannel, 0.16),
                },
              }}
            >
              <Iconify width={18} icon="solar:chat-round-dots-bold" />
            </IconButton>

            <IconButton
              size="small"
              color="primary"
              aria-label="Open mail-24-filled"
              sx={{
                borderRadius: 1,
                bgcolor: (theme) => varAlpha(theme.vars.palette.primary.mainChannel, 0.08),
                '&:hover': {
                  bgcolor: (theme) => varAlpha(theme.vars.palette.primary.mainChannel, 0.16),
                },
              }}
            >
              <Iconify width={18} icon="fluent:mail-24-filled" />
            </IconButton>

            <IconButton
              size="small"
              color="secondary"
              aria-label="Open videocamera"
              sx={{
                borderRadius: 1,
                bgcolor: (theme) => varAlpha(theme.vars.palette.secondary.mainChannel, 0.08),
                '&:hover': {
                  bgcolor: (theme) => varAlpha(theme.vars.palette.secondary.mainChannel, 0.16),
                },
              }}
            >
              <Iconify width={18} icon="solar:videocamera-record-bold" />
            </IconButton>
          </Stack>
        </Stack>
      </DialogContent>
    </Dialog>
  );
}

// Define prop types for the component
ChatRoomParticipantDialog.propTypes = {
  participant: PropTypes.shape({
    name: PropTypes.string,
    avatarUrl: PropTypes.string,
    role: PropTypes.string,
    address: PropTypes.string,
  }).isRequired,
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
};
