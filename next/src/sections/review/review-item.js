'use client';

import dynamic from 'next/dynamic';
import PropTypes from 'prop-types';
import { useState, useCallback, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Avatar from '@mui/material/Avatar';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { alpha } from '@mui/material/styles';

import { useBoolean } from 'src/hooks/use-boolean';
import useAuthDialog from 'src/hooks/use-authdialog';
import { fDate } from 'src/utils/format-time';
import CrudService from 'src/services/cruds-service';
import StarFilledIcon from 'src/assets/icons/StarFilledIcon';

// Loaded when it opens (it brought the sign-in form code into every page load).
const LoginDialog = dynamic(() => import('src/sections/auth/login-dialog'), { ssr: false });

const AVATAR_SIZE = 44;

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
  canReply = false,
}) {
  const replyOpen = useBoolean();
  const [replyMessage, setReplyMessage] = useState('');
  const [replyError, setReplyError] = useState('');
  const [helpfulCount, setHelpfulCount] = useState(helpful);
  const { t } = useTranslation();

  useEffect(() => {
    setHelpfulCount(helpful);
  }, [helpful]);

  const { requireAuth, loginDialogOpen, handleLoginDialogClose } = useAuthDialog();

  const handleLike = useCallback(() => {
    requireAuth(async () => {
      setHelpfulCount((prev) => {
        const next = prev + 1;
        if (onLike) onLike(id, next);
        return next;
      });

      try {
        const response = await CrudService.createReviewHelpful({}, category, url, id);
        const resData = response?.data ?? response;
        const serverLikes = resData?.likes ?? resData?.helpful;

        if (resData?.success || typeof serverLikes === 'number') {
          const finalCount = Number(serverLikes);
          setHelpfulCount(finalCount);
          if (onLike) onLike(id, finalCount);
        } else {
          setHelpfulCount((prev) => {
            const reverted = Math.max(0, prev - 1);
            if (onLike) onLike(id, reverted);
            return reverted;
          });
        }
      } catch (error) {
        console.error('Failed to like review:', error);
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
    if (!replyMessage.trim()) return;
    setReplyError('');
    try {
      const response = await CrudService.createReviewReply({ message: replyMessage }, category, url, id);
      if (response.data) {
        onNewReply(id, response.data.attributes);
        setReplyMessage('');
        replyOpen.onFalse();
      }
    } catch (error) {
      // it failed silently before
      const fieldError = error?.errors ? Object.values(error.errors).flat()[0] : null;
      setReplyError(t(fieldError || error?.message || 'Your reply could not be posted. Please try again.'));
    }
  };

  return (
    <Box
      sx={{
        p: { xs: 2.5, sm: 3 },
        borderRadius: 2.5,
        bgcolor: 'background.paper',
        border: (theme) => `1px solid ${alpha(theme.palette.grey[500], 0.12)}`,
        transition: 'all 0.2s ease-in-out',
        '&:hover': {
          borderColor: (theme) => alpha(theme.palette.primary.main, 0.24),
          boxShadow: (theme) => `0 4px 16px ${alpha(theme.palette.common.black, 0.04)}`,
        },
        ...(hasReply && {
          ml: { xs: 2, sm: 4 },
          mt: 2,
          bgcolor: (theme) => alpha(theme.palette.primary.main, 0.02),
          borderColor: (theme) => alpha(theme.palette.primary.main, 0.1),
        }),
      }}
    >
      <Stack spacing={2}>
        {/* Header: User Info & Rating */}
        <Stack direction="row" alignItems="center" spacing={2}>
          <Avatar
            alt={name}
            src={`${process.env.NEXT_PUBLIC_IMAGE_BASE_URL}${profile_image}`}
            sx={{
              width: AVATAR_SIZE,
              height: AVATAR_SIZE,
              border: (theme) => `2px solid ${alpha(theme.palette.primary.main, 0.1)}`,
            }}
          />

          <Stack spacing={0.25} sx={{ flexGrow: 1 }}>
            <Stack direction="row" alignItems="center" justifyContent="space-between">
              <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                {name}
              </Typography>

              {!hasReply && (
                <Stack direction="row" spacing={0.25} alignItems="center">
                  {Array.from({ length: 5 }).map((_, index) => {
                    const starColor = rating > index ? '#FFAB00' : '#E0E0E0';
                    return <StarFilledIcon key={index} width={16} color={starColor} />;
                  })}
                </Stack>
              )}
            </Stack>

            {createdAt && (
              <Typography variant="caption" sx={{ color: 'text.disabled', fontWeight: 500 }}>
                {fDate(createdAt)}
              </Typography>
            )}
          </Stack>
        </Stack>

        {/* Message Body */}
        <Typography
          variant="body2"
          sx={{
            color: 'text.primary',
            lineHeight: 1.6,
            fontSize: '0.925rem',
          }}
        >
          {tagUser && (
            <Typography
              component="span"
              variant="subtitle2"
              sx={{ color: 'primary.main', mr: 0.5 }}
            >
              @{tagUser}
            </Typography>
          )}
          {message}
        </Typography>

        {/* Action Buttons */}
        {!hasReply && (
          <Stack direction="row" alignItems="center" spacing={1.5} sx={{ pt: 0.5 }}>
            <Button
              size="small"
              onClick={handleLike}
              sx={{
                px: 1.5,
                py: 0.5,
                borderRadius: '20px',
                fontSize: '0.75rem',
                fontWeight: 600,
                color: helpfulCount > 0 ? 'primary.main' : 'text.secondary',
                bgcolor: (theme) =>
                  helpfulCount > 0
                    ? alpha(theme.palette.primary.main, 0.08)
                    : alpha(theme.palette.grey[500], 0.06),
                '&:hover': {
                  bgcolor: (theme) => alpha(theme.palette.primary.main, 0.12),
                },
              }}
            >
              👍 {t('Helpful')} ({helpfulCount})
            </Button>

            {canReply && (
            <Button
              size="small"
              onClick={handleToggleReply}
              sx={{
                px: 1.5,
                py: 0.5,
                borderRadius: '20px',
                fontSize: '0.75rem',
                fontWeight: 600,
                color: replyOpen.value ? 'primary.main' : 'text.secondary',
                bgcolor: (theme) =>
                  replyOpen.value
                    ? alpha(theme.palette.primary.main, 0.08)
                    : 'transparent',
                '&:hover': {
                  bgcolor: (theme) => alpha(theme.palette.primary.main, 0.03),
                },
              }}
            >
              💬 {t('Reply')}
            </Button>
            )}
          </Stack>
        )}

        {/* Inline Reply Form */}
        {!hasReply && replyOpen.value && (
          <Stack spacing={1.5} sx={{ pt: 1 }}>
            <TextField
              fullWidth
              multiline
              rows={2}
              placeholder={t('Write a reply...')}
              value={replyMessage}
              onChange={(e) => setReplyMessage(e.target.value)}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                  bgcolor: (theme) => alpha(theme.palette.primary.main, 0.03),
                },
              }}
            />
            {replyError && (
              <Typography variant="caption" sx={{ color: 'error.main' }}>
                {replyError}
              </Typography>
            )}
            <Stack direction="row" justifyContent="flex-end" spacing={1}>
              <Button size="small" color="inherit" onClick={replyOpen.onFalse}>
                {t('Cancel')}
              </Button>
              <Button
                size="small"
                variant="contained"
                color="primary"
                onClick={handleReplySubmit}
                disabled={!replyMessage.trim()}
                sx={{ borderRadius: 1.5, px: 2.5 }}
              >
                {t('Submit')}
              </Button>
            </Stack>
          </Stack>
        )}

        {/* Nested Replies Thread */}
        {replies.length > 0 && (
          <Stack
            spacing={2}
            sx={{
              pl: 2,
              pt: 1,
              borderLeft: (theme) => `2px solid ${alpha(theme.palette.primary.main, 0.2)}`,
            }}
          >
            {replies.map((reply) => (
              <Stack key={reply.id} direction="row" spacing={1.5} alignItems="flex-start">
                <Avatar
                  alt={reply.name}
                  src={`${process.env.NEXT_PUBLIC_IMAGE_BASE_URL}${
                    reply.profile_image || reply.picture
                  }`}
                  sx={{ width: 32, height: 32 }}
                />
                <Box
                  sx={{
                    p: 1.5,
                    borderRadius: 2,
                    bgcolor: (theme) => alpha(theme.palette.grey[500], 0.05),
                    flexGrow: 1,
                  }}
                >
                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    alignItems="center"
                    sx={{ mb: 0.5 }}
                  >
                    <Typography variant="subtitle2" sx={{ fontWeight: 700, fontSize: '0.85rem' }}>
                      {reply.name}
                    </Typography>
                    <Typography
                      variant="caption"
                      sx={{ color: 'text.disabled', fontSize: '0.7rem' }}
                    >
                      {fDate(new Date(reply.created_at))}
                    </Typography>
                  </Stack>
                  <Typography variant="body2" sx={{ fontSize: '0.875rem' }}>
                    {reply.message}
                  </Typography>
                </Box>
              </Stack>
            ))}
          </Stack>
        )}
      </Stack>

      {loginDialogOpen && <LoginDialog open onClose={handleLoginDialogClose} />}
    </Box>
  );
}

ReviewItem.propTypes = {
  canReply: PropTypes.bool,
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
  replies: PropTypes.array,
};
