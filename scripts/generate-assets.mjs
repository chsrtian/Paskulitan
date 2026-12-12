#!/usr/bin/env node
/**
 * Generates Paskulitan's original brand images from code.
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

// Original folded capiz lantern. One set of polygons for Android, React Native and the LAN receiver.
const panes = [];
const add = (fill, vertices) => panes.push({
  fill, points: vertices.map(v => v.map(n => +n.toFixed(2)).join(',')).join(' '),
});
const gold = '#ffb525', sun = '#ffe374', cream = '#fff7cf', ruby = '#d72535', coral = '#ff5942';
const center = [100, 88];
const polar = (deg, r) => [100 + r * Math.sin(deg * Math.PI / 180), 88 - r * Math.cos(deg * Math.PI / 180)];
const star = (outer, inner) => Array.from({ length: 10 }, (_, i) => polar(36*i, i%2 ? inner : outer));

// Paired, pleated paper tails. The split ends flare away from the center.
for (const sign of [-1,1]) {
  const tail = (fill, pts) => add(fill, pts.map(([x,y]) => [100+sign*x, y]));
  tail(ruby, [[25,115],[47,122],[76,180],[50,171],[42,196],[18,151]]);
  tail(coral, [[34,132],[56,148],[76,180],[50,171]]);
  tail(gold, [[28,129],[41,130],[51,171],[42,196]]);
  tail('#ff7924', [[28,129],[35,147],[42,196],[18,151]]);
}
// The five emerald fans sit behind the star, like the rim of a giant parol.
for(let i=0;i<5;i++) {
  const a=72*i+36;
  add('#ffc64c',[center,polar(a-26,58),polar(a-14,67),polar(a,71),polar(a+14,67),polar(a+26,58)]);
  add('#078073',[center,polar(a-23,55),polar(a-12,62),polar(a,66),polar(a+12,62),polar(a+23,55)]);
  add('#32e2b8',[polar(a,40),polar(a-12,62),polar(a,66),polar(a+12,62)]);
}
add(cream, star(87,41));
add('#f4821d',star(79,37));
for(let i=0;i<5;i++) {
  const a=i*72;
  add(sun,[center,polar(a-36,37),polar(a,79)]);
  add(gold,[center,polar(a,79),polar(a+36,37)]);
  add(cream,[polar(a-36,37),polar(a,79),polar(a,54)]);
  add('#ff8720',[polar(a,54),polar(a,79),polar(a+36,37)]);
}
add(ruby,star(48,25));
for(let i=0;i<5;i++)add(coral,[center,polar(72*i-36,25),polar(72*i,48)]);
add(cream,star(25,12));
out('assets/images/mark.json', JSON.stringify(panes)+'\n');

// Supersample horizontal polygon spans rather than testing every shape at every pixel.
function render(size, scale, solid) {
  const ss = 4, w = size*ss;
  const pixels = new Uint8Array(size*size*4);
  const row = new Uint32Array(w);
  const shapes = panes.map(({fill,points}) => ({
    color:parseInt(fill.slice(1),16),
    pts:points.split(' ').map(p=>p.split(',').map(n=>w*(.5+(Number(n)-100)*scale/200))),
  }));
  const sums = new Uint16Array(size*4);
  for(let y=0;y<w;y++){
    row.fill(solid ? 0x14213d : 0);
    for(const {color,pts} of shapes){
      const xs=[];
      for(let i=0,j=pts.length-1;i<pts.length;j=i++){
        const [ax,ay]=pts[i], [bx,by]=pts[j];
        if((ay>y+.5)!==(by>y+.5))xs.push(Math.round(ax+(y+.5-ay)*(bx-ax)/(by-ay)));
      }
      xs.sort((a,b)=>a-b);
      for(let i=0;i<xs.length;i+=2)row.fill(color,xs[i],xs[i+1]);
    }
    for(let x=0;x<w;x++){
      const c=row[x], idx=Math.floor(x/ss)*4;
      if(!c)continue;
      sums[idx]+=c>>16; sums[idx+1]+=(c>>8)&255; sums[idx+2]+=c&255; sums[idx+3]++;
    }
    if((y+1)%ss===0){
      for(let i=0;i<sums.length;i+=4){
        const a=sums[i+3], o=Math.floor(y/ss)*size*4+i;
        if(a)for(let k=0;k<3;k++)pixels[o+k]=Math.round(sums[i+k]/a);
        pixels[o+3]=Math.round(255*a/(ss*ss));
      }
      sums.fill(0);
    }
  }
  return encodePng(size,size,pixels);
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

out('assets/images/icon.png', render(1024, 0.95, true));
out('assets/images/adaptive-foreground.png', render(1024, 0.55, false));
out('assets/images/splash-parol.png', render(512, 0.96, false));
out('assets/images/favicon.png', render(48, 0.96, true));
