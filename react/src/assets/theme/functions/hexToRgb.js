/**
=========================================================
* Soft UI Dashboard PRO React - v4.0.2
=========================================================

* Product Page: https://www.creative-tim.com/product/soft-ui-dashboard-pro-react
* Copyright 2023 Creative Tim (https://www.creative-tim.com)

Coded by www.creative-tim.com

 =========================================================

* The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.
*/

/**
  The hexToRgb() function changes a hex color code to "r, g, b".

  It used chroma-js, a whole color library (about 110 KB of code loaded on every page of the
  portal) for this one conversion. Hex colors ("#17c1e8", "#fff", with or without alpha) are
  parsed here; any other CSS color (a name, "rgb(...)") is read by the browser.
 */

function fromHex(color) {
  let hex = String(color).trim().replace(/^#/, "");
  if (hex.length === 3 || hex.length === 4) hex = hex.split("").map((c) => c + c).join("");
  if (!/^[0-9a-f]{6}([0-9a-f]{2})?$/i.test(hex)) return null;
  return [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
}

let canvasCtx = null;
function fromBrowser(color) {
  if (typeof document === "undefined") return null;
  if (!canvasCtx) canvasCtx = document.createElement("canvas").getContext("2d");
  if (!canvasCtx) return null;
  canvasCtx.fillStyle = "#000";
  canvasCtx.fillStyle = color;
  const value = canvasCtx.fillStyle; // "#rrggbb" or "rgba(r, g, b, a)"
  if (value.startsWith("#")) return fromHex(value);
  const m = value.match(/rgba?\(([^)]+)\)/);
  return m ? m[1].split(",").slice(0, 3).map((n) => Math.round(parseFloat(n))) : null;
}

function hexToRgb(color) {
  const rgb = fromHex(color) || fromBrowser(color) || [0, 0, 0];
  return rgb.join(", ");
}

export default hexToRgb;
