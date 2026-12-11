import { kvGetJson, kvSetJson } from '@/db/kv';
import type { SqlDatabase } from '@/db/types';
import { DEFAULT_LANGUAGE, isLanguage, type Language } from '@/i18n';

export interface Settings {
  language: Language;
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  /** On top of the phone's own reduce-motion setting, which is always respected. */
  reduceMotion: boolean;
}

export const defaultSettings: Settings = {
  language: DEFAULT_LANGUAGE,
  soundEnabled: true,
  hapticsEnabled: true,
  reduceMotion: false,
};

const KEY = 'settings.v1';

/** Accepts any stored value and returns valid settings, field by field. */
export function sanitizeSettings(raw: unknown): Settings {
  const r = (typeof raw === 'object' && raw !== null ? raw : {}) as Record<string, unknown>;
  const bool = (v: unknown, d: boolean) => (typeof v === 'boolean' ? v : d);
  return {
    language: isLanguage(r.language) ? r.language : defaultSettings.language,
    soundEnabled: bool(r.soundEnabled, defaultSettings.soundEnabled),
    hapticsEnabled: bool(r.hapticsEnabled, defaultSettings.hapticsEnabled),
    reduceMotion: bool(r.reduceMotion, defaultSettings.reduceMotion),
  };
}

export function createSettingsRepository(db: SqlDatabase) {
  return {
    async load(): Promise<Settings> {
      return sanitizeSettings(await kvGetJson<unknown>(db, KEY, null));
    },
    async save(settings: Settings): Promise<void> {
      await kvSetJson(db, KEY, settings);
    },
  };
}
