import { ceb } from './ceb';
import { en } from './en';
import { fil, type Dictionary } from './fil';

export type Language = 'fil' | 'en' | 'ceb';
export type { Dictionary };

export const DEFAULT_LANGUAGE: Language = 'fil';

export const dictionaries: Record<Language, Dictionary> = { fil, en, ceb };

/** Each language is listed in its own name so anyone can find theirs. */
export const languageOptions: { id: Language; label: string }[] = [
  { id: 'fil', label: 'Filipino' },
  { id: 'en', label: 'English' },
  { id: 'ceb', label: 'Bisaya' },
];

export function isLanguage(value: unknown): value is Language {
  return value === 'fil' || value === 'en' || value === 'ceb';
}

/** Fills `{name}` placeholders. Unknown placeholders are left visible so they get noticed. */
export function format(template: string, params: Record<string, string | number> = {}): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    Object.prototype.hasOwnProperty.call(params, key) ? String(params[key]) : match,
  );
}
