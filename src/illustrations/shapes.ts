/** Five-point star polygon as an SVG points string. */
export function starPoints(cx: number, cy: number, rOut: number, rIn: number, rotation = -Math.PI / 2): string {
  return Array.from({ length: 10 }, (_, i) => {
    const r = i % 2 === 0 ? rOut : rIn;
    const a = rotation + (i * Math.PI) / 5;
    return `${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`;
  }).join(' ');
}

/** Point on a quadratic Bézier curve. */
export function quadPoint(
  t: number,
  p0: [number, number],
  c: [number, number],
  p1: [number, number],
): [number, number] {
  const u = 1 - t;
  return [u * u * p0[0] + 2 * u * t * c[0] + t * t * p1[0], u * u * p0[1] + 2 * u * t * c[1] + t * t * p1[1]];
}
