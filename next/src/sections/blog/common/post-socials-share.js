'use client';

import PropTypes from 'prop-types';
import { useState } from 'react';

import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import { alpha, useTheme } from '@mui/material/styles';

import Iconify from 'src/components/iconify';

// ----------------------------------------------------------------------

// Share buttons for an article. They did nothing before (no links); Instagram and TikTok have no
// share link, so they were replaced by WhatsApp and "Copy link".

export default function PostSocialsShare({ url, title = '', direction = 'row', label = 'Share' }) {
  const theme = useTheme();
  const [copied, setCopied] = useState(false);
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);

  const links = [
    { label: 'WhatsApp', icon: 'mdi:whatsapp', href: `https://wa.me/?text=${t}%20${u}` },
    { label: 'Facebook', icon: 'mdi:facebook', href: `https://www.facebook.com/sharer/sharer.php?u=${u}` },
    { label: 'X', icon: 'ri:twitter-x-fill', href: `https://twitter.com/intent/tweet?url=${u}&text=${t}` },
    { label: 'LinkedIn', icon: 'mdi:linkedin', href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}` },
  ];

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {
      // clipboard not available: nothing to do
    }
  };

  const buttonSx = {
    width: 40,
    height: 40,
    color: 'text.secondary',
    border: `solid 1px ${alpha(theme.palette.grey[500], 0.24)}`,
    '&:hover': { color: 'primary.main', borderColor: 'primary.main', bgcolor: alpha(theme.palette.primary.main, 0.06) },
  };

  return (
    <Stack direction={direction} spacing={1} alignItems="center">
      {label && (
        <Typography variant="caption" sx={{ color: 'text.disabled', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.8 }}>
          {label}
        </Typography>
      )}
      {links.map((link) => (
        <Tooltip key={link.label} title={link.label} placement={direction === 'column' ? 'right' : 'top'}>
          <IconButton
            component="a"
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Share on ${link.label}`}
            sx={buttonSx}
          >
            <Iconify icon={link.icon} width={20} />
          </IconButton>
        </Tooltip>
      ))}
      <Tooltip title={copied ? 'Link copied' : 'Copy link'} placement={direction === 'column' ? 'right' : 'top'}>
        <IconButton onClick={copy} aria-label="Copy link" sx={buttonSx}>
          <Iconify icon={copied ? 'eva:checkmark-fill' : 'solar:link-bold'} width={20} />
        </IconButton>
      </Tooltip>
    </Stack>
  );
}

PostSocialsShare.propTypes = {
  url: PropTypes.string.isRequired,
  title: PropTypes.string,
  direction: PropTypes.string,
  label: PropTypes.string,
};
