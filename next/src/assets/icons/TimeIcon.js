
import PropTypes from 'prop-types';

const TimeIcon = ({ width = 24, height = 24, ...props }) => (
  <svg
    width={width}
    height={height}
    viewBox="0 0 32 32"
    fill="black"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    {/* Carbon:Time Icon Path */}
    <path d="M16 2C8.832 2 3 7.832 3 15c0 5.25 3.086 9.933 7.735 12.176l-.735 4.824 4.824-.735C14.067 28.914 18.75 32 24 32c7.168 0 13-5.832 13-13S31.168 2 24 2H16zM16 4h8c5.523 0 10 4.477 10 10s-4.477 10-10 10H16V4zM16 16V8h2v8h-2zm0 4a1.5 1.5 0 100-3 1.5 1.5 0 000 3z" />
  </svg>
);

TimeIcon.propTypes = {
  width: PropTypes.number,
  height: PropTypes.number,
};

export default TimeIcon;
