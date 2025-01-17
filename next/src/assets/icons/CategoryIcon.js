// src/components/icons/CategoryIcon.jsx
import PropTypes from 'prop-types';

const CategoryIcon = ({ width = 24, height = 24, color = 'currentColor', ...props }) => (
  <svg
    width={width}
    height={height}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    {/* Category (Grid) Icon Path */}
    <path
      d="M3 6h6v6H3V6z M15 6h6v6h-6V6z M3 18h6v6H3v-6z M15 18h6v6h-6v-6z"
      fill={color}
    />
  </svg>
);

CategoryIcon.propTypes = {
  width: PropTypes.number,
  height: PropTypes.number,
  color: PropTypes.string,
};

export default CategoryIcon;
