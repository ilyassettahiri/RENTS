'use client';

import { useMemo, useState, useEffect, useCallback } from 'react';

// ----------------------------------------------------------------------

export function useOffSetTop(top = 0) {
  const [value, setValue] = useState(false);

  const handleScroll = useCallback(() => {
    const scrollHeight = window.scrollY || document.documentElement.scrollTop;
    setValue(scrollHeight > top);
  }, [top]);

  useEffect(() => {
    window.addEventListener('scroll', handleScroll);
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, [handleScroll]);

  const memoizedValue = useMemo(() => value, [value]);

  return memoizedValue;
}

// Usage
// const offset = useOffSetTop(100);
