import PropTypes from "prop-types";

// Round avatar with a person's initials, coloured from their name (the same name always gets
// the same colour). Used for customers, who have no photo: the lists used to load one generic
// "admin.jpg" that did not exist, so every row showed a broken image.

const COLORS = ["#0ea5e9", "#8b5cf6", "#f59e0b", "#10b981", "#ef4444", "#ec4899", "#14b8a6", "#6366f1", "#84cc16", "#f97316"];

export function initials(name) {
  const parts = String(name || "").trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "?";
  const first = parts[0][0] || "";
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return (first + last).toUpperCase();
}

function colorFor(name) {
  const s = String(name || "");
  let h = 0;
  for (let i = 0; i < s.length; i += 1) h = (h * 31 + s.charCodeAt(i)) % 997;
  return COLORS[h % COLORS.length];
}

export default function InitialsAvatar({ name, size = 40, sx = {} }) {
  const color = colorFor(name);
  return (
    <span
      aria-hidden="true"
      style={{
        width: size,
        height: size,
        minWidth: size,
        borderRadius: "50%",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        background: `${color}1f`,
        color,
        fontWeight: 700,
        fontSize: Math.round(size * 0.38),
        letterSpacing: "0.02em",
        lineHeight: 1,
        ...sx,
      }}
    >
      {initials(name)}
    </span>
  );
}

InitialsAvatar.propTypes = {
  name: PropTypes.string,
  size: PropTypes.number,
  sx: PropTypes.object,
};
