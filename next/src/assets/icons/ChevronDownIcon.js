import { memo } from 'react';


import PropTypes from 'prop-types';

const ChevronDownIcon = ({ width = 20, height = "auto", color = 'currentColor', ...props }) => (
  <svg
    fill={color}
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    width={width}
    height={height}
    {...props}
  >
    <path d="M12 16.5c-.27 0-.52-.11-.71-.29l-7.5-7.5a1.003 1.003 0 011.42-1.42L12 14.09l6.79-6.79a1.003 1.003 0 011.42 1.42l-7.5 7.5c-.19.18-.44.29-.71.29z" />
  </svg>
);

ChevronDownIcon.propTypes = {
  width: PropTypes.number,
  height: PropTypes.number,
  color: PropTypes.string,
};

export default memo(ChevronDownIcon);
