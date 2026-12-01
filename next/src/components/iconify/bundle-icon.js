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

const spriteId = (icon) => `bi-${icon.replace(/[^a-z0-9]+/gi, '-')}`;

// Icons repeated on every listing card. MainLayout draws them once per page in <IconSprite>,
// and the cards reference them (<use>), instead of repeating ~6 KB of drawing data per card.
export const CARD_ICONS = [
  'solar:heart-linear',
  'solar:heart-bold',
  'solar:star-bold',
  'solar:map-point-wave-bold-duotone',
  'solar:phone-calling-bold-duotone',
  'logos:whatsapp-icon',
  'solar:verified-check-bold-duotone',
  'solar:user-bold-duotone',
];

export function IconSprite({ icons = CARD_ICONS }) {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
      {icons
        .filter((icon) => ICONS[icon])
        .map((icon) => (
          <symbol
            key={icon}
            id={spriteId(icon)}
            viewBox={`0 0 ${ICONS[icon].width} ${ICONS[icon].height}`}
            // Icon markup comes from our own bundled icon file, not from user input.
            // eslint-disable-next-line react/no-danger
            dangerouslySetInnerHTML={{ __html: ICONS[icon].body }}
          />
        ))}
    </svg>
  );
}

IconSprite.propTypes = {
  icons: PropTypes.arrayOf(PropTypes.string),
};

// sprite: reference the copy drawn by <IconSprite> (the icon must be in CARD_ICONS).
export default function BundleIcon({ icon, size = 20, className, style, sprite = false }) {
  const data = ICONS[icon];
  if (!data) return null;

  if (sprite) {
    return (
      <svg
        viewBox={`0 0 ${data.width} ${data.height}`}
        width={size}
        height={size}
        className={className}
        style={style}
        aria-hidden="true"
        focusable="false"
      >
        <use href={`#${spriteId(icon)}`} />
      </svg>
    );
  }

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
  sprite: PropTypes.bool,
};
