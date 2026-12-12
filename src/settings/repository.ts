import { kvGetJson, kvSetJson } from '@/db/kv';
import type { SqlDatabase } from '@/db/types';
import { DEFAULT_LANGUAGE, isLanguage, type Language } from '@/i18n';

export const lightModes = ['auto', 'steady', 'parol', 'chase', 'twinkle'] as const;
export type LightMode = (typeof lightModes)[number];

export interface Settings {
  language: Language;
  backgroundTrack:string;
  backgroundEnabled:boolean;
  backgroundVolume:number;
  musicVolume: number;
  fxVolume: number;
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  /** On top of the phone's own reduce-motion setting, which is always respected. */
  lightMode: LightMode;
  festive: boolean;
  reduceMotion: boolean;
}

export const defaultSettings: Settings = {
  language: DEFAULT_LANGUAGE,
  backgroundEnabled:true,backgroundTrack:'Silent Night',backgroundVolume:.2,
  musicVolume: 0.6,
  fxVolume: 0.8,
  soundEnabled: true,
  hapticsEnabled: true,
  lightMode: 'auto',
  festive: true,
  reduceMotion: false,
};

const KEY = 'settings.v1';

/** Accepts any stored value and returns valid settings, field by field. */
export function sanitizeSettings(raw: unknown): Settings {
  const r = (typeof raw === 'object' && raw !== null ? raw : {}) as Record<string, unknown>;
  const bool = (v: unknown, d: boolean) => (typeof v === 'boolean' ? v : d);
  return {
    backgroundEnabled:bool(r.backgroundEnabled,r.musicVolume!==0),
    backgroundTrack:typeof r.backgroundTrack==='string'?r.backgroundTrack:'Silent Night',
    backgroundVolume:typeof r.backgroundVolume==='number' && r.backgroundVolume>=0 && r.backgroundVolume<=1?r.backgroundVolume:.2,
    musicVolume: typeof r.musicVolume === 'number' && r.musicVolume >= 0 && r.musicVolume <= 1 ? r.musicVolume : 0.6,
    fxVolume: typeof r.fxVolume === 'number' && r.fxVolume >= 0 && r.fxVolume <= 1 ? r.fxVolume : 0.8,
    language: isLanguage(r.language) ? r.language : defaultSettings.language,
    soundEnabled: bool(r.soundEnabled, defaultSettings.soundEnabled),
    hapticsEnabled: bool(r.hapticsEnabled, defaultSettings.hapticsEnabled),
    lightMode: lightModes.find(mode => mode === r.lightMode) ?? defaultSettings.lightMode,
    festive: bool(r.festive, true),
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
