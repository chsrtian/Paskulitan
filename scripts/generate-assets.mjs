#!/usr/bin/env node
/**
 * Generates Paskulitan's original brand images and sound effects from code.
 * No downloads, no third-party assets: everything here is self-made (see assets/ATTRIBUTION.md).
 *
 *   node scripts/generate-assets.mjs
 */
import { Buffer } from 'node:buffer';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { deflateSync } from 'node:zlib';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = (rel, data) => {
  const p = join(root, rel);
  mkdirSync(dirname(p), { recursive: true });
  writeFileSync(p, data);
  console.log(`${rel}  ${(data.length / 1024).toFixed(1)} KB`);
};

const C = {
  gabi: [0x14, 0x21, 0x3d],
  parol: [0xff, 0xb6, 0x27],
  parolEdge: [0xb8, 0x7a, 0x00],
  capiz: [0xff, 0xf4, 0xde],
  sili: [0xb3, 0x26, 0x1e],
  dahon: [0x1b, 0x6b, 0x41],
};

// ---------------------------------------------------------------- shapes (unit space: -1..1)

const star = (cx, cy, rOut, rIn, rot = -Math.PI / 2) =>
  Array.from({ length: 10 }, (_, i) => {
    const r = i % 2 === 0 ? rOut : rIn;
    const a = rot + (i * Math.PI) / 5;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  });

function inPolygon(pts, x, y) {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i];
    const [xj, yj] = pts[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

function distToSegment(px, py, [ax, ay], [bx, by]) {
  const dx = bx - ax;
  const dy = by - ay;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

const poly = (pts, color) => ({ color, hit: (x, y) => inPolygon(pts, x, y) });
const circle = (cx, cy, r, color) => ({ color, hit: (x, y) => (x - cx) ** 2 + (y - cy) ** 2 <= r * r });
const ring = (cx, cy, r, w, color) => ({
  color,
  hit: (x, y) => Math.abs(Math.hypot(x - cx, y - cy) - r) <= w / 2,
});
const line = (a, b, w, color) => ({ color, hit: (x, y) => distToSegment(x, y, a, b) <= w / 2 });

/** The Paskulitan parol: star with capiz panes, a ring, rays and tassels. Centered on (0, -0.08). */
function parol(scale = 1) {
  const s = (v) => v * scale;
  const cy = s(-0.1);
  const shapes = [];
  // light rays in the four upper gaps between the star's points (the bottom gap holds the tassels)
  for (const deg of [-126, -54, 18, 162]) {
    const a = (deg * Math.PI) / 180;
    shapes.push(line([Math.cos(a) * s(0.68), cy + Math.sin(a) * s(0.68)], [Math.cos(a) * s(0.88), cy + Math.sin(a) * s(0.88)], s(0.05), C.parol));
  }
  // tassels
  for (const [dx, len] of [[-0.2, 0.42], [0, 0.56], [0.2, 0.42]]) {
    const top = [s(dx), cy + s(0.42)];
    const bottom = [s(dx * 1.15), cy + s(0.42 + len)];
    shapes.push(line(top, bottom, s(0.045), C.parol));
    shapes.push(circle(bottom[0], bottom[1], s(0.06), C.sili));
  }
  shapes.push(ring(0, cy, s(0.6), s(0.06), C.parol));
  shapes.push(poly(star(0, cy, s(0.66), s(0.3)), C.parolEdge));
  shapes.push(poly(star(0, cy - s(0.02), s(0.62), s(0.27)), C.parol));
  shapes.push(poly(star(0, cy - s(0.02), s(0.36), s(0.16)), C.capiz));
  shapes.push(circle(0, cy - s(0.02), s(0.1), C.sili));
  return shapes;
}

// ---------------------------------------------------------------- rasterizer + PNG

function render(size, shapes, background = null, ss = 4) {
  const px = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let r = 0, g = 0, b = 0, a = 0;
      if (background) [r, g, b, a] = [...background, 1];
      // accumulate per-shape coverage, painting in order
      for (const shape of shapes) {
        let cover = 0;
        for (let sy = 0; sy < ss; sy++) {
          for (let sx = 0; sx < ss; sx++) {
            const ux = ((x + (sx + 0.5) / ss) / size) * 2 - 1;
            const uy = ((y + (sy + 0.5) / ss) / size) * 2 - 1;
            if (shape.hit(ux, uy)) cover++;
          }
        }
        if (cover === 0) continue;
        const c = cover / (ss * ss);
        const na = c + a * (1 - c);
        r = (shape.color[0] * c + r * a * (1 - c)) / na;
        g = (shape.color[1] * c + g * a * (1 - c)) / na;
        b = (shape.color[2] * c + b * a * (1 - c)) / na;
        a = na;
      }
      const i = (y * size + x) * 4;
      px[i] = Math.round(r);
      px[i + 1] = Math.round(g);
      px[i + 2] = Math.round(b);
      px[i + 3] = Math.round(a * 255);
    }
  }
  return encodePng(size, size, px);
}

const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
function crc32(buf) {
  let c = 0xffffffff;
  for (const byte of buf) c = CRC_TABLE[(c ^ byte) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
function encodePng(w, h, rgba) {
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) {
    raw[y * (w * 4 + 1)] = 0;
    Buffer.from(rgba.buffer, y * w * 4, w * 4).copy(raw, y * (w * 4 + 1) + 1);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8;
  ihdr[9] = 6; // RGBA
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

// ---------------------------------------------------------------- write

out('assets/images/icon.png', render(1024, parol(0.92), C.gabi, 3));
out('assets/images/adaptive-foreground.png', render(1024, parol(0.6), null, 3));
out('assets/images/splash-parol.png', render(400, parol(0.95), null, 4));
out('assets/images/favicon.png', render(48, parol(0.95), C.gabi, 6));
