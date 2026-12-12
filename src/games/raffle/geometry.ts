export const box = '-120 -120 240 240';
export function labelFor(name: string, count: number) {
  const chars = Array.from(name.normalize('NFC'));
  const limit = count <= 8 ? 6 : count <= 16 ? 8 : 9;
  return chars.length <= limit ? name : chars.slice(0, limit - 1).join('') + '…';
}
