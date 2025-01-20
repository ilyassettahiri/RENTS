// src/components/icons/SearchIcon.jsx
import PropTypes from 'prop-types';

const SearchIcon = ({ width = 24, height = 24, sx= {}, ...props }) => {

  const color = window.innerWidth < 600 ? sx?.color?.xs : sx?.color?.md;

  return (
      <svg
        width={width}
        height={height}
        viewBox="0 0 24 24"
        fill={color}
        xmlns="http://www.w3.org/2000/svg"
        {...props}
      >
        {/* Search (Magnifying Glass) Icon Path */}
        <path
          d="M10 2a8 8 0 105.293 14.293l4.707 4.707 1.414-1.414-4.707-4.707A8 8 0 0010 2zm0 2a6 6 0 110 12A6 6 0 0110 4z"
          fill={color}
        />
      </svg>

  );

};

SearchIcon.propTypes = {
  width: PropTypes.number,
  height: PropTypes.number,
  color: PropTypes.string,
  sx: PropTypes.shape({
      xs: PropTypes.string,    // Color for extra small screens
      md: PropTypes.string,    // Color for medium or larger screens
    }),
};

export default SearchIcon;
