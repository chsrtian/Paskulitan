import type { Language } from '@/i18n';
import { kulitan } from './kulitan';
import { words } from './words';
import { extra } from './extra';
import { quiz } from './quiz';
export type Local = Record<Language, string>;
export const local = (s: string): Local => {
  const parts = s.split('/');
  const [fil, en = parts.length === 1 ? parts[0] : '', ceb = parts.length === 1 ? parts[0] : ''] = parts;
  return { fil, en, ceb };
};
export type Card = {
  id: string;
  category: string;
  difficulty: number;
  text: Local;
  answers: Local[];
  points: number[];
  source: string;
  why: Local;
  version: 1;
  audience: 'family';
};
export const categories = {
  people: 'Tao/People/Tawo',
  animals: 'Hayop/Animals/Mananap',
  places: 'Lugar/Places/Dapit',
  objects: 'Bagay/Objects/Butang',
  food: 'Pagkain/Food/Pagkaon',
  christmas: 'Pasko/Christmas/Pasko',
  culture: 'Kultura/Culture/Kultura',
  daily: 'Araw-araw/Daily life/Adlaw-adlaw',
  magic: 'Kunwari/Imagine/Kunohay',
  school: 'Paaralan/School/Eskwelahan',
  wear: 'Suot/Clothing/Sul-ob',
  colors: 'Kulay/Colors/Kolor',
  kulitan: 'Kulitan/Party antics/Kulitan',
  combo: 'Tambalan/Combos/Pares',
  history: 'Kasaysayan/History/Kasaysayan',
  language: 'Wika/Language/Pinulongan',
  general: 'Kaalaman/General/Kahibalo',
  gift: 'Regalo/Gifts/Gasa',
  dance: 'Galaw/Moves/Lihok',
};
export type Deck = 'henyo' | 'charades' | 'bringme' | 'trivia' | 'gameshow' | 'monito' | 'stopdance';
export const banks: Record<Deck, Card[]> = {
  henyo: [],
  charades: [],
  bringme: [],
  trivia: [],
  gameshow: [],
  monito: [],
  stopdance: [],
};
// Category + level + append-only position. Never reorder a published group.
const indices = new Map<string, number>();
for (const line of (words + '\n' + quiz + '\n' + extra + '\n' + kulitan).trim().split('\n')) {
  if (!line.trim()) continue;
  const [header, ...items] = line.trim().split('|');
  const [key, category, level, source = ''] = header.split(' ');
  const game = key as Deck;
  for (const item of items) {
    const [prompt, choices = '', why = '', weights = ''] = item.split('~');
    const answers = choices ? choices.split(';').map(local) : [];
    const points = weights ? weights.split(',').map(Number) : game === 'gameshow' ? [40, 30, 20, 10] : [];
    const difficulty = Number(level);
    const prefix = [game, category, level].join('.');
    const index = indices.get(prefix) ?? 0;
    indices.set(prefix, index + 1);
    banks[game].push({
      id: [game, category, level, index].join('.'),
      category,
      difficulty,
      text: local(prompt),
      answers,
      points,
      why: local(why),
      source,
      version: 1,
      audience: 'family',
    });
  }
}
export function validate() {
  const errors: string[] = [];
  for (const [game, cards] of Object.entries(banks)) {
    for (const lang of ['en', 'fil', 'ceb'] as const) {
      const seen = new Set<string>();
      for (const c of cards) {
        const title = c.text[lang].trim().toLowerCase();
        const answers = c.answers.map((a) => a[lang].trim().toLowerCase());
        if (
          !title ||
          seen.has(title) ||
          !(c.category in categories) ||
          ![1, 2, 3].includes(c.difficulty) ||
          answers.includes('') ||
          new Set(answers).size !== answers.length ||
          (game === 'trivia' && (!c.source.startsWith('https://') || !c.why[lang] || answers.length !== 4)) ||
          (game === 'gameshow' &&
            (answers.length < 4 ||
              answers.length > 8 ||
              c.points.length !== answers.length ||
              c.points.some((x) => !Number.isInteger(x) || x < 1) ||
              c.points.reduce((a, b) => a + b, 0) !== 100))
        )
          errors.push(c.id + ' ' + lang + ' ' + title);
        seen.add(title);
      }
    }
  }
  return errors;
}
