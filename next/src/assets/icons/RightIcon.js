// src/components/icons/RightIcon.jsx
import { memo } from 'react';


import PropTypes from 'prop-types';

const RightIcon = ({ width = 24, height = "auto", isRTL = false, ...props }) => {
  // If RTL is true, render the Left Arrow instead
  const pathData = isRTL
    ? "M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z" // Left Arrow
    : "M8.59 16.59L13.17 12 8.59 7.41 10 6l6 6-6 6z"; // Right Arrow

  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path d={pathData} fill="white" />
    </svg>
  );
};

RightIcon.propTypes = {
  width: PropTypes.number,
  height: PropTypes.number,
  isRTL: PropTypes.bool,
};

export default memo(RightIcon);
