// src/components/icons/ChatIcon.jsx
import PropTypes from 'prop-types';

const ChatIcon = ({ width = 24, height = 24, color = 'currentColor', ...props }) => (
  <svg
    width={width}
    height={height}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <path
      d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2v10z"
      fill={color}
    />
    <circle cx="9" cy="9" r="1" fill="#fff" />
    <circle cx="12" cy="9" r="1" fill="#fff" />
    <circle cx="15" cy="9" r="1" fill="#fff" />
  </svg>
);

ChatIcon.propTypes = {
  width: PropTypes.number,
  height: PropTypes.number,
  color: PropTypes.string,
};

export default ChatIcon;
