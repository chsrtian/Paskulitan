import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useReducedMotion } from 'react-native-reanimated';

import { useRepositories } from '@/db/open';
import { dictionaries, format, type Dictionary, type Language } from '@/i18n';
import { setSoundEnabled,setVolume } from '@/services/audio';
import { setHapticsEnabled } from '@/services/haptics';
import { defaultSettings, type Settings } from './repository';

interface SettingsContextValue {
  ready: boolean;
  settings: Settings;
  update(patch: Partial<Settings>): void;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const repos = useRepositories();
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let alive = true;
    repos.settings
      .load()
      .then((s) => alive && setSettings(s))
      .finally(() => alive && setReady(true));
    return () => {
      alive = false;
    };
  }, [repos]);

  useEffect(() => {
    setSoundEnabled(settings.soundEnabled);setVolume(settings.fxVolume);
    setHapticsEnabled(settings.hapticsEnabled);
  }, [settings.soundEnabled, settings.hapticsEnabled,settings.fxVolume]);

  const update = useCallback(
    (patch: Partial<Settings>) => {
      setSettings((prev) => {
        const next = { ...prev, ...patch };
        void repos.settings.save(next);
        return next;
      });
    },
    [repos],
  );

  const value = useMemo(() => ({ ready, settings, update }), [ready, settings, update]);
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings(): SettingsContextValue {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used inside SettingsProvider');
  return ctx;
}

export function useI18n(): { d: Dictionary; lang: Language; f: typeof format } {
  const { settings } = useSettings();
  return { d: dictionaries[settings.language], lang: settings.language, f: format };
}

/** True when the phone asks for reduced motion OR the in-app setting is on. */
export function useMotionReduced(): boolean {
  const system = useReducedMotion();
  const { settings } = useSettings();
  return system || settings.reduceMotion;
}
