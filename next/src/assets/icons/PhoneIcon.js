
import PropTypes from 'prop-types';

const PhoneIcon = ({ width = 24, height = 24, ...props }) => (
  <svg
    width={width}
    height={height}
    viewBox="0 0 32 32"
    fill="black"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    {/* Carbon:Phone Icon Path */}
    <path d="M28 24v-4a2 2 0 00-2-2h-4a2 2 0 00-2 2v4a2 2 0 002 2h4a2 2 0 002-2zM20 16v-4a2 2 0 00-2-2h-4a2 2 0 00-2 2v4a2 2 0 002 2h4a2 2 0 002-2zM12 8V4a2 2 0 00-2-2H6a2 2 0 00-2 2v4a2 2 0 002 2h4a2 2 0 002-2z" />
  </svg>
);

PhoneIcon.propTypes = {
  width: PropTypes.number,
  height: PropTypes.number,
};

export default PhoneIcon;
