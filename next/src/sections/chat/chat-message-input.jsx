'use client';




import PropTypes from 'prop-types'; // Import PropTypes
import { useRef, useMemo, useState, useCallback } from 'react';
import Stack from '@mui/material/Stack';
import InputBase from '@mui/material/InputBase';
import IconButton from '@mui/material/IconButton';
import { useRouter } from 'src/routes/hooks';
import { paths as getPaths } from 'src/routes/paths';
import { formatISO } from 'date-fns';
import { useTranslation } from 'react-i18next';

import { uuidv4 } from 'src/utils/uuidv4';
import { Iconify } from 'src/components/iconifyy';
import CrudService from 'src/services/cruds-service';

export function ChatMessageInput({
  disabled,
  recipients,
  authuser,
  selectedConversationId,
}) {
  const router = useRouter();
  const fileRef = useRef(null);
  const [message, setMessage] = useState('');
  const { i18n , t } = useTranslation();

  const paths = useMemo(() => getPaths(i18n.language), [i18n.language]);

  const handleAttach = useCallback(() => {
    if (fileRef.current) {
      fileRef.current.click();
    }
  }, []);

  const handleChangeMessage = useCallback((event) => {
    setMessage(event.target.value);
  }, []);

  const handleSendMessage = useCallback(async () => {
    if (!message) return;

    try {
      const messageData = {
        id: uuidv4(),
        attachments: [],
        body: message,
        contentType: 'text',
        createdAt: formatISO(new Date()), // Current time
        sender_id: authuser.id,
      };

      if (selectedConversationId) {
        // Send message to the existing conversation
        await CrudService.sendMessage(messageData, selectedConversationId);
      } else if (recipients.length > 0) {
        // Create a new conversation if one doesn't exist
        const conversationData = {
          id: uuidv4(),
          messages: [messageData],
          participants: recipients,
          type: recipients.length > 1 ? 'GROUP' : 'ONE_TO_ONE',
        };

        const response = await CrudService.createConversation(conversationData, recipients[0].id);
        const newConversationId = response.data.id;

        console.log('New Conversation ID:', newConversationId);
        // Redirect to the new conversation
        router.push(`${paths.eCommerce.chat}?id=${newConversationId}`);
      }

      setMessage(''); // Clear input
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  }, [message, authuser.id, recipients, selectedConversationId, router, paths.eCommerce.chat]);

  const handleKeyUp = useCallback(
    (event) => {
      if (event.key === 'Enter') {
        handleSendMessage();
      }
    },
    [handleSendMessage]
  );

  return (
    <>
      <InputBase
        name="chat-message"
        id="chat-message-input"
        value={message}
        onKeyUp={handleKeyUp}
        onChange={handleChangeMessage}
        placeholder={t('Type a message')}
        disabled={disabled}
        startAdornment={
          <IconButton>
            <Iconify icon="eva:smiling-face-fill" />
          </IconButton>
        }
        endAdornment={
          <Stack direction="row" sx={{ flexShrink: 0 }}>
            <IconButton onClick={handleSendMessage}>
              <Iconify icon="eva:paper-plane-fill" />
            </IconButton>
            <IconButton onClick={handleAttach}>
              <Iconify icon="solar:gallery-add-bold" />
            </IconButton>
            <IconButton onClick={handleAttach}>
              <Iconify icon="eva:attach-2-fill" />
            </IconButton>
            <IconButton>
              <Iconify icon="solar:microphone-bold" />
            </IconButton>
          </Stack>
        }
        sx={{
          px: 1,
          height: 56,
          flexShrink: 0,
          borderTop: (theme) => `solid 1px ${theme.palette.divider}`,
        }}
      />

      <input type="file" ref={fileRef} style={{ display: 'none' }} />
    </>
  );
}

// Define prop types
ChatMessageInput.propTypes = {
  disabled: PropTypes.bool.isRequired,
  recipients: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.number.isRequired,
    })
  ).isRequired,
  authuser: PropTypes.shape({
    id: PropTypes.number.isRequired,
  }).isRequired,
  selectedConversationId: PropTypes.string,
};
