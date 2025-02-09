import { memo } from 'react';

import PropTypes from 'prop-types';

const StarFilledIcon = ({ width = 20, height = "auto", color = 'black', ...props }) => (
  <svg
    width={width}
    height={height}
    viewBox="0 0 32 32"
    fill={color}
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    {/* Carbon:Star Filled Icon Path */}
    <path d="M16 2.75l4.571 9.288 10.178 1.48-7.354 7.168 1.736 10.128L16 24.875l-9.082 4.774 1.736-10.128-7.354-7.168 10.178-1.48L16 2.75z" />
  </svg>
);

StarFilledIcon.propTypes = {
  width: PropTypes.number,
  height: PropTypes.number,
  color: PropTypes.string,
};

export default memo(StarFilledIcon);
