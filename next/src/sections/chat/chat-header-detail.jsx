'use client';


import PropTypes from 'prop-types'; // Import PropTypes
import { useState, useCallback } from 'react';
import Stack from '@mui/material/Stack';
import Badge from '@mui/material/Badge';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

import Avatar from '@mui/material/Avatar';
import MenuList from '@mui/material/MenuList';
import MenuItem from '@mui/material/MenuItem';
import IconButton from '@mui/material/IconButton';
import ListItemText from '@mui/material/ListItemText';
import AvatarGroup, { avatarGroupClasses } from '@mui/material/AvatarGroup';

import { useResponsive } from 'src/hooks/use-responsive';
import { fToNow } from 'src/utils/format-time';
import { Iconify } from 'src/components/iconifyy';
import { usePopover, CustomPopover } from 'src/components/custom-popover';
import { useTranslate } from 'src/locales/use-locales';
import { ReportDialog } from 'src/sections/components/report/report-dialog';
import { ChatHeaderSkeleton } from './chat-skeleton';

// ----------------------------------------------------------------------

export function ChatHeaderDetail({ collapseNav, participants, loading }) {
  const popover = usePopover();
  const { t } = useTranslate();
  const [reportOpen, setReportOpen] = useState(false);
  const lgUp = useResponsive('up', 'lg');
  const group = participants.length > 1;
  const singleParticipant = participants[0];
  const { collapseDesktop, onCollapseDesktop, onOpenMobile } = collapseNav;

  const handleToggleNav = useCallback(() => {
    if (lgUp) {
      onCollapseDesktop();
    } else {
      onOpenMobile();
    }
  }, [lgUp, onCollapseDesktop, onOpenMobile]);

  const renderGroup = (
    <AvatarGroup max={3} sx={{ [`& .${avatarGroupClasses.avatar}`]: { width: 32, height: 32 } }}>
      {participants.map((participant) => (
        <Avatar key={participant.id} alt={participant.name} src={`${process.env.NEXT_PUBLIC_IMAGE_BASE_URL}${participant.avatarUrl}`} />
      ))}
    </AvatarGroup>
  );

  const renderSingle = (
    <Stack direction="row" alignItems="center" spacing={2}>
      <Badge
        variant={singleParticipant?.status}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Avatar src={`${process.env.NEXT_PUBLIC_IMAGE_BASE_URL}${singleParticipant?.avatarUrl}`}   alt={singleParticipant?.name} />
      </Badge>

      <ListItemText


        primary={
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <Typography noWrap component="span" variant="subtitle2">
              {singleParticipant?.name}
            </Typography>
            {/* no badge: chat has no verification data */}
          </Box>
        }
        secondary={
          singleParticipant?.status === 'offline'
            ? fToNow(singleParticipant?.lastActivity)
            : singleParticipant?.status
        }
        secondaryTypographyProps={{
          component: 'span',
          ...(singleParticipant?.status !== 'offline' && { textTransform: 'capitalize' }),
        }}
      />
    </Stack>
  );

  if (loading) {
    return <ChatHeaderSkeleton />;
  }

  return (
    <>
      {group ? renderGroup : renderSingle}

      <Stack direction="row" flexGrow={1} justifyContent="flex-end">
        <IconButton aria-label="Open phone">
          <Iconify icon="solar:phone-bold" />
        </IconButton>

        <IconButton aria-label="Open video camera">
          <Iconify icon="solar:videocamera-record-bold" />
        </IconButton>

        <IconButton onClick={handleToggleNav} aria-label="Open collapse">
          <Iconify icon={!collapseDesktop ? 'ri:sidebar-unfold-fill' : 'ri:sidebar-fold-fill'} />
        </IconButton>

        <IconButton onClick={popover.onOpen} aria-label="Open more icon">
          <Iconify icon="eva:more-vertical-fill" />
        </IconButton>
      </Stack>

      <CustomPopover open={popover.open} anchorEl={popover.anchorEl} onClose={popover.onClose}>
        <MenuList>
          <MenuItem
            disabled={!singleParticipant?.id}
            onClick={() => {
              popover.onClose();
              setReportOpen(true);
            }}
          >
            <Iconify icon="solar:danger-triangle-bold" />
            {t('reportCompany')}
          </MenuItem>
        </MenuList>
      </CustomPopover>

      {singleParticipant?.id && (
        <ReportDialog
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          target={{ company_user_id: singleParticipant.id }}
          source="chat"
          title={singleParticipant?.name}
        />
      )}
    </>
  );
}

// Define prop types
ChatHeaderDetail.propTypes = {
  collapseNav: PropTypes.shape({
    collapseDesktop: PropTypes.bool.isRequired,
    onCollapseDesktop: PropTypes.func.isRequired,
    onOpenMobile: PropTypes.func.isRequired,
  }).isRequired,
  participants: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.number.isRequired,
      name: PropTypes.string.isRequired,
      avatarUrl: PropTypes.string.isRequired,
      status: PropTypes.string.isRequired,
      lastActivity: PropTypes.string,
    })
  ).isRequired,
  loading: PropTypes.bool.isRequired,
};
