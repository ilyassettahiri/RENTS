
import PropTypes from 'prop-types';

const FavoriteFilledIcon = ({ width = 24, height = 24, ...props }) => (
  <svg
    width={width}
    height={height}
    viewBox="0 0 32 32"
    fill="black"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    {/* Carbon:Favorite Filled (Heart) Icon Path */}
    <path d="M16 28s-12-7.73-12-16a8 8 0 0116 0c0 8.27-12 16-12 16z" />
  </svg>
);

FavoriteFilledIcon.propTypes = {
  width: PropTypes.number,
  height: PropTypes.number,
};

export default FavoriteFilledIcon;
