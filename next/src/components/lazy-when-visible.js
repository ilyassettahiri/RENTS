'use client';

import PropTypes from 'prop-types';
import { useRef, useState, useEffect } from 'react';

// Renders its children only when the visitor scrolls near them (600px before they appear).
// Until then it keeps the space with an empty block, so the page doesn't jump.
// Use it for heavy, below-the-fold sections (Google Map, reviews, recommendations): their
// code and third-party scripts are then only downloaded by visitors who actually scroll there.
export default function LazyWhenVisible({ minHeight = 200, rootMargin = '600px', children }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (visible) return undefined;
    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return undefined;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [visible, rootMargin]);

  if (visible) return children;
  return <div ref={ref} style={{ minHeight }} aria-hidden="true" />;
}

LazyWhenVisible.propTypes = {
  minHeight: PropTypes.number,
  rootMargin: PropTypes.string,
  children: PropTypes.node,
};
