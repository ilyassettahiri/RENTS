import { memo } from 'react';
import PropTypes from 'prop-types';

/**
 * Custom filter icon (three horizontal lines with rounded ends)
 */
const FilterIcon = ({ width = 24, color = 'white', sx = {}, ...props }) => (
  <svg
    width={width}
    height={width}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
    style={sx}
  >
    <path
      d="M6 12h12M4 8h16M8 16h8"
      stroke={color}
      strokeWidth="2"
      strokeMiterlimit="10"
      strokeLinecap="round"
    />
  </svg>
);

FilterIcon.propTypes = {
  width: PropTypes.number,
  color: PropTypes.string,
  sx: PropTypes.object,
};

export default memo(FilterIcon);
