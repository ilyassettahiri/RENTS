'use client';




import PropTypes from 'prop-types'; // Import PropTypes
import { useRef, useCallback } from 'react';
import Stack from '@mui/material/Stack';
import InputBase from '@mui/material/InputBase';
import IconButton from '@mui/material/IconButton';

import { useTranslation } from 'react-i18next';


import { Iconify } from 'src/components/iconifyy';


export function ChatMessageInput({
  disabled,

  message,
  setMessage,
  handleSendMessage,
}) {

  const fileRef = useRef(null);

  const { i18n , t } = useTranslation();



  const handleAttach = useCallback(() => {
    if (fileRef.current) {
      fileRef.current.click();
    }
  }, []);

  const handleChangeMessage = useCallback((event) => {
    setMessage(event.target.value);
  }, [setMessage]);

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
          <IconButton aria-label="Open smilling face">
            <Iconify icon="eva:smiling-face-fill" />
          </IconButton>
        }
        endAdornment={
          <Stack direction="row" sx={{ flexShrink: 0 }}>
            <IconButton onClick={handleSendMessage} aria-label="Open paper plane">
              <Iconify icon="eva:paper-plane-fill" />
            </IconButton>
            <IconButton onClick={handleAttach} aria-label="Open gallery">
              <Iconify icon="solar:gallery-add-bold" />
            </IconButton>
            <IconButton onClick={handleAttach} aria-label="Open attach">
              <Iconify icon="eva:attach-2-fill" />
            </IconButton>
            <IconButton aria-label="Open microphone">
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


ChatMessageInput.propTypes = {
  disabled: PropTypes.bool.isRequired,


  message: PropTypes.string.isRequired,
  setMessage: PropTypes.func.isRequired,
  handleSendMessage: PropTypes.func.isRequired, // Add prop type
};
