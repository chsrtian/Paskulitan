import { catalog } from '@/catalog/games';
import { dictionaries, format, languageOptions } from './index';

type Leaf = { path: string; value: unknown };

function leaves(obj: unknown, prefix = ''): Leaf[] {
  if (typeof obj !== 'object' || obj === null || Array.isArray(obj)) return [{ path: prefix, value: obj }];
  return Object.entries(obj).flatMap(([k, v]) => leaves(v, prefix ? `${prefix}.${k}` : k));
}

const placeholders = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort();

describe('dictionaries', () => {
  const base = leaves(dictionaries.fil);

  it.each(Object.keys(dictionaries))('%s has every key, no empty strings, and the same placeholders', (lang) => {
    const dict = leaves(dictionaries[lang as keyof typeof dictionaries]);
    expect(dict.map((l) => l.path)).toEqual(base.map((l) => l.path));
    dict.forEach((leaf, i) => {
      const ref = base[i].value;
      if (Array.isArray(ref)) {
        expect(Array.isArray(leaf.value) && leaf.value.length).toBe(ref.length);
        (leaf.value as string[]).forEach((s) => expect(s.trim()).not.toBe(''));
      } else {
        expect(typeof leaf.value).toBe('string');
        expect((leaf.value as string).trim()).not.toBe('');
        expect(placeholders(leaf.value as string)).toEqual(placeholders(ref as string));
      }
    });
  });

  it('has copy for every catalog game in every language', () => {
    for (const dict of Object.values(dictionaries)) {
      for (const game of catalog) expect(dict.games[game.id].name).toBeTruthy();
    }
  });

  it('offers exactly the three approved languages, Filipino first', () => {
    expect(languageOptions.map((l) => l.id)).toEqual(['fil', 'en', 'ceb']);
  });
});

describe('format', () => {
  it('fills named placeholders and leaves unknown ones visible', () => {
    expect(format('Panalo si {name}! Premyo: {prize}', { name: 'Niño', prize: '₱500' })).toBe('Panalo si Niño! Premyo: ₱500');
    expect(format('{count} kalahok', { count: 3 })).toBe('3 kalahok');
    expect(format('Hi {who}')).toBe('Hi {who}');
  });
});
