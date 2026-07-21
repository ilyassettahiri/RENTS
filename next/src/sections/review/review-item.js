'use client';

import PropTypes from 'prop-types';
import { useState, useCallback, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Avatar from '@mui/material/Avatar';
import Divider from '@mui/material/Divider';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import { useBoolean } from 'src/hooks/use-boolean';
import useAuthDialog from 'src/hooks/use-authdialog';
import LoginDialog from 'src/sections/auth/login-dialog';
import { fDate } from 'src/utils/format-time';
import CrudService from 'src/services/cruds-service';
import StarFilledIcon from 'src/assets/icons/StarFilledIcon';

const AVATAR_SIZE = 48;
const WIDTH = `calc(100% - ${AVATAR_SIZE + 20}px)`;

export default function ReviewItem({
  id,
  name,
  rating,
  message,
  tagUser = '',
  createdAt,
  hasReply = false,
  profile_image = '',
  helpful = 0,
  replies = [],
  category,
  url,
  onLike,
  onNewReply,
}) {
  const replyOpen = useBoolean();
  const [replyMessage, setReplyMessage] = useState('');
  const [helpfulCount, setHelpfulCount] = useState(helpful);
  const { t } = useTranslation();

  // ⚡ Keep local counter synced if parent props change
  useEffect(() => {
    setHelpfulCount(helpful);
  }, [helpful]);

  const { requireAuth, loginDialogOpen, handleLoginDialogClose } = useAuthDialog();

  // ⚡ Resilient Optimistic Update with safe API parsing
  const handleLike = useCallback(() => {
    requireAuth(async () => {
      // 1. Optimistic increment
      setHelpfulCount((prev) => {
        const next = prev + 1;
        if (onLike) onLike(id, next);
        return next;
      });

      try {
        const response = await CrudService.createReviewHelpful({}, category, url, id);

        // Safely extract payload whether response is raw Axios or res.data
        const resData = response?.data ?? response;
        const serverLikes = resData?.likes ?? resData?.helpful;

        if (resData?.success || typeof serverLikes === 'number') {
          const finalCount = Number(serverLikes);
          setHelpfulCount(finalCount);
          if (onLike) onLike(id, finalCount);
        } else {
          // Revert if server explicitly returned failure
          setHelpfulCount((prev) => {
            const reverted = Math.max(0, prev - 1);
            if (onLike) onLike(id, reverted);
            return reverted;
          });
        }
      } catch (error) {
        console.error('Failed to like review:', error);
        // Revert on network error
        setHelpfulCount((prev) => {
          const reverted = Math.max(0, prev - 1);
          if (onLike) onLike(id, reverted);
          return reverted;
        });
      }
    });
  }, [requireAuth, category, url, id, onLike]);

  const handleToggleReply = useCallback(() => {
    requireAuth(() => {
      replyOpen.onToggle();
    });
  }, [requireAuth, replyOpen]);

  const handleReplySubmit = async () => {
    try {
      const response = await CrudService.createReviewReply({ message: replyMessage }, category, url, id);
      if (response.data) {
        onNewReply(id, response.data.attributes);
        setReplyMessage('');
        replyOpen.onFalse();
      }
    } catch (error) {
      console.error('Failed to submit reply:', error);
    }
  };

  return (
    <>
      <Stack
        direction="row"
        sx={{
          py: 3,
          alignItems: 'flex-start',
          ...(hasReply && {
            ml: 'auto',
            width: WIDTH,
          }),
        }}
      >
        <Avatar
          alt={name}
          src={`${process.env.NEXT_PUBLIC_IMAGE_BASE_URL}${profile_image}`}
          sx={{ width: AVATAR_SIZE, height: AVATAR_SIZE, mr: 2.5 }}
        />

        <Stack sx={{ width: 1 }}>
          <Stack
            spacing={1}
            alignItems={{ sm: 'center' }}
            direction={{ xs: 'column', sm: 'row' }}
            justifyContent={{ sm: 'space-between' }}
          >
            <Typography variant="subtitle2">{name}</Typography>

            {!hasReply && (
              <Stack direction="row" spacing={0.5}>
                {Array.from({ length: 5 }).map((_, index) => {
                  const starColor = rating > index ? '#FFAB00' : '#ccc';
                  return <StarFilledIcon key={index} width={20} color={starColor} />;
                })}
              </Stack>
            )}
          </Stack>

          {createdAt && (
            <Typography
              variant="body2"
              sx={{
                mb: 1,
                mt: { xs: 1, sm: 0.5 },
                color: 'text.disabled',
              }}
            >
              {fDate(createdAt)}
            </Typography>
          )}

          <Typography variant="body2">
            {tagUser && <strong>{`@${tagUser} `}</strong>}
            {message}
          </Typography>

          {!hasReply && (
            <Stack direction="row" alignItems="center" spacing={2} sx={{ mt: 2 }}>
              <Button size="small" color="inherit" onClick={handleLike}>
                {t('Helpful')} ({helpfulCount})
              </Button>

              <Box
                sx={{
                  width: 4,
                  height: 4,
                  bgcolor: 'text.disabled',
                  borderRadius: '50%',
                }}
              />

              <Button
                size="small"
                color={replyOpen.value ? 'primary' : 'inherit'}
                onClick={handleToggleReply}
              >
                {t('Reply')}
              </Button>
            </Stack>
          )}

          {!hasReply && replyOpen.value && (
            <>
              <TextField
                fullWidth
                hiddenLabel
                placeholder="Write comment..."
                InputProps={{ sx: { height: 48 } }}
                sx={{ mt: 3 }}
                value={replyMessage}
                onChange={(e) => setReplyMessage(e.target.value)}
              />
              <Button onClick={handleReplySubmit}> {t('Submit')} </Button>
            </>
          )}

          {replies.length > 0 && (
            <Box sx={{ mt: 2 }}>
              {replies.map((reply) => (
                <Stack key={reply.id} direction="row" sx={{ mt: 2 }}>
                  <Avatar
                    alt={reply.name}
                    src={`${process.env.NEXT_PUBLIC_IMAGE_BASE_URL}${reply.profile_image || reply.picture}`}
                    sx={{ width: AVATAR_SIZE, height: AVATAR_SIZE, mr: 2.5 }}
                  />
                  <Box>
                    <Typography variant="subtitle2">{reply.name}</Typography>
                    <Typography variant="body2" sx={{ color: 'text.disabled', mb: 1 }}>
                      {fDate(new Date(reply.created_at))}
                    </Typography>
                    <Typography variant="body2">{reply.message}</Typography>
                  </Box>
                </Stack>
              ))}
            </Box>
          )}
        </Stack>
      </Stack>

      <Divider sx={{ ml: 'auto', width: WIDTH }} />

      <LoginDialog open={loginDialogOpen} onClose={handleLoginDialogClose} />
    </>
  );
}

ReviewItem.propTypes = {
  id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  name: PropTypes.string.isRequired,
  hasReply: PropTypes.bool,
  rating: PropTypes.number.isRequired,
  helpful: PropTypes.number,
  message: PropTypes.string.isRequired,
  tagUser: PropTypes.string,
  profile_image: PropTypes.string,
  createdAt: PropTypes.instanceOf(Date).isRequired,
  category: PropTypes.string.isRequired,
  url: PropTypes.string.isRequired,
  onLike: PropTypes.func,
  onNewReply: PropTypes.func.isRequired,
  replies: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
      name: PropTypes.string.isRequired,
      picture: PropTypes.string,
      profile_image: PropTypes.string,
      message: PropTypes.string.isRequired,
      created_at: PropTypes.string.isRequired,
    })
  ),
};
