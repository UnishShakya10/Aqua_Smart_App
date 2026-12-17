
export function hexToRGB(hex) {
  if (typeof hex !== "string") return null;

  const clean = hex.replace("#", "");

  if (!/^[0-9A-Fa-f]{6}$/.test(clean)) {
    return null;
  }

  return {
    r: parseInt(clean.substring(0, 2), 16),
    g: parseInt(clean.substring(2, 4), 16),
    b: parseInt(clean.substring(4, 6), 16)
  };
}

export function rgbToHex(color) {
  const toHex = value =>
    Math.round(Math.max(0, Math.min(255, value)))
      .toString(16)
      .padStart(2, "0");

  return (
    "#" +
    toHex(color.r) +
    toHex(color.g) +
    toHex(color.b)
  ).toUpperCase();
}

export function hsToHex(hue, sat) {
  const f = n => {
    const k = (n + hue / 60) % 6;

    return 255 * (
      1 - sat * Math.max(0, Math.min(k, 4 - k, 1))
    );
  };

  return rgbToHex({
    r: f(5),
    g: f(3),
    b: f(1)
  });
}

export function hexToHS(hex) {
  const rgb = hexToRGB(hex);

  if (!rgb) return { h: 0, s: 1 };

  const { r, g, b } = rgb;

  const max = Math.max(r, g, b);
  const d = max - Math.min(r, g, b);

  let h = 0;

  if (d !== 0) {
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
  }

  return {
    h: (h * 60 + 360) % 360,
    s: max === 0 ? 0 : d / max
  };
}

