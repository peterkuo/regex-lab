// Custom minimalist "/.*" app icon generator for Regex Lab (zero dependencies).
// Uses 4x4 supersampling for crisp anti-aliased edges on iOS/Android/desktop.
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function u32(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n >>> 0);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([u32(data.length), input, u32(crc32(input))]);
}

function distToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len2 = dx * dx + dy * dy;
  const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / len2));
  const cx = x1 + t * dx;
  const cy = y1 + t * dy;
  return Math.hypot(px - cx, py - cy);
}

// Evaluate icon SDF in normalized [0, 1] x [0, 1] space.
// Motif: subtle rounded paper card inset + crisp "/.*" slash, dot, asterisk glyph.
function sample(nx, ny) {
  // Deep pine backdrop: #345747 (52, 87, 71)
  const bg = [52, 87, 71];
  // Warm alabaster ink: #f5f3ec (245, 243, 236)
  const ink = [245, 243, 236];
  // Muted sage secondary ink for subtle frame: #6b917f
  const accent = [122, 161, 141];

  // Subtle rounded inner border frame (minimal instrument feel)
  const bx = Math.abs(nx - 0.5) - 0.34;
  const by = Math.abs(ny - 0.5) - 0.34;
  const frameDist = Math.abs(Math.hypot(Math.max(bx, 0), Math.max(by, 0)) + Math.min(Math.max(bx, by), 0) - 0.08);
  const frameHit = frameDist < 0.014;

  // Forward slash "/" slightly left of center
  const slashD = distToSegment(nx, ny, 0.245, 0.675, 0.385, 0.325);
  const slashHit = slashD < 0.036;

  // Dot "." center bottom
  const dotD = Math.hypot(nx - 0.495, ny - 0.628);
  const dotHit = dotD < 0.045;

  // Asterisk "*" upper right (3 intersecting strokes)
  const ax = 0.685;
  const ay = 0.415;
  const ar = 0.115;
  const d1 = distToSegment(nx, ny, ax, ay - ar, ax, ay + ar);
  const dx = ar * Math.cos(Math.PI / 6);
  const dy = ar * Math.sin(Math.PI / 6);
  const d2 = distToSegment(nx, ny, ax - dx, ay - dy, ax + dx, ay + dy);
  const d3 = distToSegment(nx, ny, ax - dx, ay + dy, ax + dx, ay - dy);
  const starHit = Math.min(d1, d2, d3) < 0.030;

  if (slashHit || dotHit || starHit) return ink;
  if (frameHit) return accent;
  return bg;
}

mkdirSync('icons', { recursive: true });
const overwrite = process.argv.includes('--force');

for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const ss = 4;
  for (let y = 0; y < n; y++) {
    const rowOff = y * (n * 3 + 1);
    data[rowOff] = 0;
    for (let x = 0; x < n; x++) {
      let r = 0, g = 0, b = 0;
      for (let sy = 0; sy < ss; sy++) {
        for (let sx = 0; sx < ss; sx++) {
          const c = sample((x + (sx + 0.5) / ss) / n, (y + (sy + 0.5) / ss) / n);
          r += c[0];
          g += c[1];
          b += c[2];
        }
      }
      const div = ss * ss;
      const off = rowOff + 1 + x * 3;
      data[off] = Math.round(r / div);
      data[off + 1] = Math.round(g / div);
      data[off + 2] = Math.round(b / div);
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([u32(n), u32(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data, { level: 9 })),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png, overwrite ? undefined : { flag: 'wx' });
}
