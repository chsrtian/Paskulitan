/**
 * The only place that touches ambient randomness. Call it at the UI edge
 * and pass the result into pure logic.
 */
export function freshSeed(): number {
  return (Math.floor(Math.random() * 0x1_0000_0000) ^ Date.now()) >>> 0;
}

export function newId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}${Math.floor(Math.random() * 0x1_0000_0000).toString(36)}`;
}
