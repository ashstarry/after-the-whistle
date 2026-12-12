import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';

// This FFmpeg build lacks drawtext. Slice a pre-rendered Atkinson Next 28 px
// strip instead. It contains the rounded ends ("sped up" and "x") and 19 px
// cells for 0123456789.e+, including the symbols for exponential notation.
const strip = new URL('./speed-badge.pam.gz', import.meta.url);
const height = 56;
const stride = 410 * 4;

export function writeSpeedBadge(file, factor) {
  if (!Number.isFinite(factor) || factor <= 1) throw new RangeError('Expected a speed above 1x');
  const source = gunzipSync(readFileSync(strip)).subarray(-height * stride);
  const slices = [[0, 127]];
  for (const char of String(factor)) {
    const cell = 126 + 19 * '0123456789.e+'.indexOf(char);
    const advance = char === '.' ? 8 : char === '1' ? 14 : 18;
    slices.push([cell + Math.round((19 - advance) / 2), advance]);
  }
  slices.push([373, 37]);

  const width = slices.reduce((sum, [, advance]) => sum + advance, 0);
  const header = Buffer.from(`P7\nWIDTH ${width}\nHEIGHT ${height}\nDEPTH 4\nMAXVAL 255\nTUPLTYPE RGB_ALPHA\nENDHDR\n`);
  const pixels = Buffer.alloc(width * height * 4);
  let offset = 0;
  for (let y = 0; y < height; y++) {
    for (const [x, advance] of slices) {
      const start = y * stride + 4 * x;
      offset += source.copy(pixels, offset, start, start + 4 * advance);
    }
  }
  writeFileSync(file, Buffer.concat([header, pixels]));
}
