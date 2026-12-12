import { computeSpinTarget, segmentAtPointer } from './logic';
import { createRng } from '@/engine/rng';
import { starPoints } from '@/illustrations/shapes';
import { box, labelFor } from './geometry';
it.each([2, 3, 6, 9, 20])('lands at twelve for %i entrants', (n) => {
  for (const width of [248, 299, 360, 413]) {
    const [x, y, w, h] = box.split(' ').map(Number);
    expect([(-x / w) * width, (-y / h) * width]).toEqual([width / 2, width / 2]);
    for (let i = 0; i < n; i++) {
      const angle = computeSpinTarget(0, n, i, createRng(width));
      expect(segmentAtPointer(angle, n)).toBe(i);
      const star = starPoints(0, 0, 13, 5.5, (angle * Math.PI) / 180)
        .split(' ')
        .map((p) => p.split(',').map(Number));
      for (const axis of [0, 1]) expect(star.reduce((a, p) => a + p[axis], 0) / 10).toBeCloseTo(0, 2);
    }
  }
  expect(labelFor('Ñandú🎉🎉🎉🎉🎉🎉🎉🎉🎉', n)).toMatch(/…$/);
});
