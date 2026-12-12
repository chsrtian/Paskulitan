// Original mono PCM. Frequencies are MIDI pitches. No samples.
import { Buffer } from 'node:buffer';
import { writeFileSync } from 'node:fs';
const rate = 16000,
  tau = 2 * Math.PI;
let data;
function note(at, p, d, g = 1, kind = 0) {
  const f = 440 * 2 ** ((p - 69) / 12);
  for (let i = 0; i < d * rate; i++) {
    const t = i / rate,
      x = t * tau * f,
      k = Math.floor(rate * at) + i;
    if (k >= data.length) break;
    const hit =
      kind === 1
        ? Math.sin(340 * (1 - Math.exp(-10 * t)))
        : kind === 2
          ? Math.sin(i * i * 1.182)
          : Math.sin(x) + 0.35 * Math.sin(x * 2.01) + 0.17 * Math.sin(x * (kind === 3 ? 3.9 : 3));
    data[k] += g * hit * Math.min(1, t * 450) * Math.exp((-5 * t) / d) * Math.min(1, (d - t) * 80);
  }
}
function save(name) {
  const b = Buffer.alloc(44 + data.length * 2);
  b.write('RIFF');
  b.writeUInt32LE(b.length - 8, 4);
  b.write('WAVEfmt ', 8);
  b.writeUInt32LE(16, 16);
  b.writeUInt16LE(1, 20);
  b.writeUInt16LE(1, 22);
  b.writeUInt32LE(rate, 24);
  b.writeUInt32LE(rate * 2, 28);
  b.writeUInt16LE(2, 32);
  b.writeUInt16LE(16, 34);
  b.write('data', 36);
  b.writeUInt32LE(data.length * 2, 40);
  const scale = 23400 / data.reduce((a, v) => Math.max(a, Math.abs(v)), 0.01);
  data.forEach((v, i) => b.writeInt16LE(Math.round(v * scale), 44 + 2 * i));
  writeFileSync('assets/sounds/' + name + '.wav', b);
}
for (const [name, pitches] of Object.entries({
  touch: [81],
  start: [60, 64, 67, 76],
  ready: [67, 72],
  urgent: [86, 86],
  right: [76, 79, 84],
  miss: [51, 45],
  pass: [74, 67],
  score: [72, 76, 79, 84, 88],
  strike: [41, 40, 38],
  freeze: [88, 76, 64, 52],
  envelope: [72, 76, 83],
  ball: [57, 69, 81],
  end: [67, 64, 60],
  show: [48, 55, 60, 64, 67, 72, 79],
  podium: [60, 64, 67, 76, 72, 79, 76, 84, 88],
})) {
  const long = ['show', 'podium'].includes(name),
    beat = long ? 0.145 : 0.075;
  data = new Float32Array(rate * (pitches.length * beat + (long ? 0.8 : 0.22)));
  pitches.forEach((p, i) => note(beat * i, p, long ? 0.75 : name === 'touch' ? 0.07 : 0.29, 1, 3));
  if (name === 'strike') note(0, 42, 0.43);
  if (name === 'envelope' || name === 'ball') note(0, 0, 0.19, 0.6, 2);
  if (long) note(0.01, 48, 1.55);
  save(name);
}
for (const [idx, name] of ['kanto', 'plaza', 'focus'].entries()) {
  const beat = [0.5, 0.45, 0.625][idx];
  data = new Float32Array(rate * beat * 32);
  const motif = [
    [0, 4, 7, 9, 7, 4, 2, 7],
    [7, 4, 2, 0, 4, 7, 12, 9],
    [0, 7, 12, 7, 4, 7, 2, 7],
  ][idx];
  for (let bar = 0; bar < 8; bar++) {
    const root = 48 + [0, 5, 0, 7, 9, 5, 7, 0][bar];
    for (let i = 0; i < 8; i++) {
      const t = (bar * 4 + i / 2) * beat;
      if (idx !== 2) {
        if (i % 2 === 0) note(t, 0, 0.26, 0.85, 1);
        note(t, 0, i % 4 === 2 ? 0.15 : 0.06, i % 4 === 2 ? 0.65 : 0.28, 2);
        if (i % 2) note(t, root + 7, 0.18, 0.35);
      }
      if (i % 4 === 0) note(t, root - 12, 0.75, 0.72);
      if (i !== 3 && i !== 7 && !(idx === 2 && i % 2))
        note(t, root + 12 + motif[(i + bar * 2) % 8] - (bar === 4 && i === 0 ? 1 : 0), beat * 0.88, 0.45, 3);
    }
  }
  save(name);
}
