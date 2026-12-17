export interface Rgb {
  r: number;
  g: number;
  b: number;
}

export const clampChannel = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

export const hexToRgb = (input: string): Rgb | null => {
  let value = input.trim().replace(/^#/, '');
  if (value.length === 3)
    value = value
      .split('')
      .map((char) => char + char)
      .join('');
  if (!/^[0-9a-f]{6}$/i.test(value)) return null;
  return {
    r: Number.parseInt(value.slice(0, 2), 16),
    g: Number.parseInt(value.slice(2, 4), 16),
    b: Number.parseInt(value.slice(4, 6), 16),
  };
};

export const normalizeHex = (input: string): string => {
  const rgb = hexToRgb(input);
  if (!rgb) return input.trim();
  return rgbToHex(rgb);
};

export const rgbToHex = ({ r, g, b }: Rgb): string =>
  `#${[r, g, b]
    .map((channel) => clampChannel(Math.round(channel), 0, 255).toString(16).padStart(2, '0'))
    .join('')}`;
