/**
 * Colors of an image that suit as source color of a theme, the best first. Without Lit, without
 * DOM: the binding reads the pixels. As the score of Material, simplified: a color scores by the
 * share of the image that has a hue close to its own, and by a chroma close to 48. Colors of nearly
 * the same hue are left out, so that the choice differs.
 */
import { lch } from './tones';

/** Bits per channel when similar pixels are counted together. */
const BITS = 4;
/** Below this chroma, a color counts as gray and does not suit as a source. */
const GRAY = 5;
/** Share of the image that a hue needs at least. */
const LEAST_SHARE = 0.01;
const TARGET_CHROMA = 48;

const hex = (r: number, g: number, b: number) =>
  `#${[r, g, b].map((c) => Math.round(c).toString(16).padStart(2, '0')).join('')}`;
const distance = (a: number, b: number) => 180 - Math.abs(Math.abs(a - b) - 180);

/**
 * pixels: RGBA, 4 values per pixel, as in ImageData. Transparent pixels do not count. A gray image
 * gives its most frequent gray.
 */
export function imageColors(pixels: ArrayLike<number>, count = 4): string[] {
  const shift = 8 - BITS, buckets = new Map<number, [n: number, r: number, g: number, b: number]>();
  let total = 0;
  for (let i = 0; i + 3 < pixels.length; i += 4) {
    if (pixels[i + 3]! < 255) continue;
    const r = pixels[i]!, g = pixels[i + 1]!, b = pixels[i + 2]!;
    const key = ((r >> shift) << (2 * BITS)) | ((g >> shift) << BITS) | (b >> shift);
    const bucket = buckets.get(key) ?? [0, 0, 0, 0];
    bucket[0]++; bucket[1] += r; bucket[2] += g; bucket[3] += b;
    buckets.set(key, bucket);
    total++;
  }
  if (!total) return [];
  const colors = [...buckets.values()].map(([n, r, g, b]) => {
    const color = hex(r / n, g / n, b / n);
    return { color, n, ...lch(color) };
  });
  // Share of every hue, in degrees.
  const hues = new Float64Array(360);
  for (const { n, c, h } of colors) if (c >= GRAY) hues[Math.floor(h) % 360]! += n;
  const scored = colors.filter(({ c }) => c >= GRAY).map((color) => {
    let near = 0;
    for (let d = -15; d <= 15; d++) near += hues[(Math.floor(color.h) + d + 360) % 360]!;
    const share = near / total;
    return { ...color, share, score: share * 70 + (color.c - TARGET_CHROMA) * (color.c < TARGET_CHROMA ? 0.1 : 0.3) };
  }).filter(({ share }) => share >= LEAST_SHARE).sort((a, b) => b.score - a.score);
  if (!scored.length) return [colors.reduce((a, b) => (b.n > a.n ? b : a)).color];
  // As different hues as possible: the least difference shrinks until there are enough colors.
  let chosen: typeof scored = [];
  for (let least = 90; least >= 15; least--) {
    chosen = [];
    for (const color of scored) {
      if (chosen.every((other) => distance(other.h, color.h) >= least)) chosen.push(color);
      if (chosen.length >= count) break;
    }
    if (chosen.length >= count) break;
  }
  return chosen.map(({ color }) => color);
}
