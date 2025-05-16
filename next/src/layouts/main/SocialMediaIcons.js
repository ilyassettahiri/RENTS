'use client';

import React, { memo } from 'react';
import Stack from '@mui/material/Stack';
import Image from 'src/components/image';

const SocialMediaIcons = () => {
  const staticImageBaseUrl = process.env.NEXT_PUBLIC_STATIC_IMAGE_BASE_URL;

  return (
    <Stack direction="row" alignItems="center" spacing={2} sx={{py: 2 }}>
      <a
        href="https://www.facebook.com/profile.php?id=61556972157814"
        target="_blank"
        rel="noopener noreferrer"
      >
        <Image
          alt="Facebook"
          src={`${staticImageBaseUrl}/socialicon/facebook.webp`}
          width={35}
          height={35}
        />
      </a>

      <a
        href="https://www.instagram.com/rents.ma"
        target="_blank"
        rel="noopener noreferrer"
      >
        <Image
          alt="Instagram"
          src={`${staticImageBaseUrl}/socialicon/instagram.webp`}
          width={35}
          height={35}
        />
      </a>

      <a
        href="https://www.pinterest.com/rents025"
        target="_blank"
        rel="noopener noreferrer"
      >
        <Image
          alt="Pinterest"
          src={`${staticImageBaseUrl}/socialicon/pinterest.webp`}
          width={35}
          height={35}
        />
      </a>

      <a
        href="https://x.com/rents0ma"
        target="_blank"
        rel="noopener noreferrer"
      >
        <Image
          alt="Twitter"
          src={`${staticImageBaseUrl}/socialicon/twitter.webp`}
          width={35}
          height={35}
        />
      </a>

      <a
        href="https://www.linkedin.com/company/rents-ma"
        target="_blank"
        rel="noopener noreferrer"
      >
        <Image
          alt="LinkedIn"
          src={`${staticImageBaseUrl}/socialicon/linkedin.webp`}
          width={35}
          height={35}
        />
      </a>

      <a
        href="https://www.youtube.com/@RENTS-ma"
        target="_blank"
        rel="noopener noreferrer"
      >
        <Image
          alt="YouTube"
          src={`${staticImageBaseUrl}/socialicon/youtube.webp`}
          width={35}
          height={35}
        />
      </a>
    </Stack>
  );
};

export default memo(SocialMediaIcons);
