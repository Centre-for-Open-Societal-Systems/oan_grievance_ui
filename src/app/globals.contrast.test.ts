import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

const css = readFileSync('src/app/globals.css', 'utf8');

function luminance(token: string) {
  const hex = token === 'white' ? 'ffffff' : css.match(new RegExp('--color-' + token + ':\\s*#([0-9a-f]{6});', 'i'))?.[1];
  if (!hex) throw new Error('Missing theme token ' + token);
  return [0.2126, 0.7152, 0.0722].reduce((sum, weight, i) => {
    const c = parseInt(hex.slice(i * 2, i * 2 + 2), 16) / 255;
    return sum + weight * (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  }, 0);
}

it.each([
  ['brand-green', 'white', 4.5],
  ['white', 'sidebar', 4.5],
  ['ink', 'sidebar-hover', 4.5],
  ['brand-green-dark', 'brand-tint', 4.5],
  ['ink', 'warning', 4.5],
  ['ink', 'info', 4.5],
  ['ink', 'gold', 4.5],
  ['danger', 'white', 4.5],
  ['danger-ink', 'danger-wash', 4.5],
  ['muted', 'page', 4.5],
  ['subtle', 'white', 4.5],
  ['success', 'brand-tint', 3],
  ['control', 'page', 3],
  ['sky', 'white', 3],
  ['success-ink', 'brand-tint', 4.5],
  ['urgent', 'warning-tint', 3],
  ['warning-deep', 'warning-cream', 3],
] as const)('checks %s against %s at %s:1', (first, second, minimum) => {
  const a = luminance(first);
  const b = luminance(second);
  expect((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)).toBeGreaterThanOrEqual(minimum);
});
