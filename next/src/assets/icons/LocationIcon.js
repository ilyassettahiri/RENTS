
import PropTypes from 'prop-types';

const LocationIcon = ({ width = 24, height = 24, ...props }) => (
  <svg
    width={width}
    height={height}
    viewBox="0 0 32 32"
    fill="black"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    {/* Carbon:Location Icon Path */}
    <path d="M16 2C10.486 2 6 6.486 6 12c0 7.125 10 18 10 18s10-10.875 10-18c0-5.514-4.486-10-10-10zm0 14a4 4 0 110-8 4 4 0 010 8z" />
  </svg>
);

LocationIcon.propTypes = {
  width: PropTypes.number,
  height: PropTypes.number,
};

export default LocationIcon;
