
import PropTypes from 'prop-types';

const FavoriteIcon = ({ width = 24, height = 24, ...props }) => (
  <svg
    width={width}
    height={height}
    viewBox="0 0 32 32"
    fill="none"
    stroke="black"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    {/* Carbon:Favorite (Heart Outline) Icon Path */}
    <path d="M16 28s-12-7.73-12-16a8 8 0 0116 0c0 8.27-12 16-12 16z" />
  </svg>
);

FavoriteIcon.propTypes = {
  width: PropTypes.number,
  height: PropTypes.number,
};

export default FavoriteIcon;
