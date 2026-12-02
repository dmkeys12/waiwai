/** Small colour helpers for Learn (all colours are #RRGGBB). */

const channel = (hex: string, i: number) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);

/** Solid colour `amount` of the way from `base` to `color`: 0.1 is a faint wash of `color` */
export function mix(color: string, base: string, amount: number): string {
  return `#${[0, 1, 2].map((i) => Math.round(channel(base, i) + (channel(color, i) - channel(base, i)) * amount).toString(16).padStart(2, '0')).join('')}`;
}

function luminance(hex: string): number {
  const [r, g, b] = [0, 1, 2].map((i) => {
    const c = channel(hex, i) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
}

/** `color` as a solid background for white text, darkened only as far as it needs to be readable (4.5:1) */
export function solid(color: string): string {
  for (let dark = 0; dark < 1; dark += 0.04) {
    const c = mix('#0D252C', color, dark);
    if (contrast(c, '#FFFFFF') >= 4.5) return c;
  }
  return '#0D252C';
}

/** `color` for text on `paper`, lightened (or darkened, on a pale one) only as far as it needs to be readable (4.5:1) */
export function textOn(color: string, paper: string): string {
  const towards = luminance(paper) < 0.2 ? '#FFFFFF' : '#0D252C';
  for (let amount = 0; amount < 1; amount += 0.05) {
    const c = mix(towards, color, amount);
    if (contrast(c, paper) >= 4.5) return c;
  }
  return towards;
}
