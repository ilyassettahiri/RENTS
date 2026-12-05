'use client';

import PropTypes from 'prop-types';
import dynamic from 'next/dynamic';
import { useRef, useState, useEffect } from 'react';

import Skeleton from '@mui/material/Skeleton';

// Same grey box the map shows while Google Maps loads
function MapPlaceholder({ sx }) {
  return <Skeleton variant="rounded" sx={{ height: { xs: 320, md: 420 }, width: '100%', borderRadius: 3, ...sx }} />;
}

MapPlaceholder.propTypes = {
  sx: PropTypes.object,
};

const MapView = dynamic(() => import('./map'), { ssr: false, loading: () => <MapPlaceholder /> });

// The map sits at the bottom of listing pages and the contact page, but Google Maps (~300 KB,
// 20+ files) was downloaded as soon as the page opened, competing with the photos on phones.
// It now loads when the visitor scrolls near it.
export default function Map(props) {
  const { sx } = props;
  const ref = useRef(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    if (near) return undefined;
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setNear(true);
      return undefined;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setNear(true);
          observer.disconnect();
        }
      },
      { rootMargin: '600px 0px' }
    );
    observer.observe(el);
    // A jump past the map (End key, link to the page bottom) never makes it "visible", so it
    // stayed a grey box: also load once it is near or above the screen after any scroll.
    const onScroll = () => {
      if (el.getBoundingClientRect().top < window.innerHeight + 600) {
        setNear(true);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
    };
  }, [near]);

  if (near) return <MapView {...props} />;

  return (
    <div ref={ref}>
      <MapPlaceholder sx={sx} />
    </div>
  );
}

Map.propTypes = {
  sx: PropTypes.object,
};
