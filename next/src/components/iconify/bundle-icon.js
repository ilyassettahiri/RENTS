import PropTypes from 'prop-types';

import iconsBundle from './icons-bundle.json';

// Draws a bundled icon as a plain <svg>, with no React component library and no network
// request. Used in repeated UI (listing cards) where the full <Iconify> component (MUI Box +
// @iconify/react) cost time on every card. Only icons in icons-bundle.json are available.
const ICONS = {};
iconsBundle.forEach(({ prefix, icons, width = 16, height = 16 }) => {
  Object.entries(icons).forEach(([name, data]) => {
    ICONS[`${prefix}:${name}`] = {
      body: data.body,
      width: data.width || width,
      height: data.height || height,
    };
  });
});

export default function BundleIcon({ icon, size = 20, className, style }) {
  const data = ICONS[icon];
  if (!data) return null;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${data.width} ${data.height}`}
      width={size}
      height={size}
      className={className}
      style={style}
      aria-hidden="true"
      focusable="false"
      // Icon markup comes from our own bundled icon file, not from user input.
      // eslint-disable-next-line react/no-danger
      dangerouslySetInnerHTML={{ __html: data.body }}
    />
  );
}

BundleIcon.propTypes = {
  icon: PropTypes.string.isRequired,
  size: PropTypes.number,
  className: PropTypes.string,
  style: PropTypes.object,
};
