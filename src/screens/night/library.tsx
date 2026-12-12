import { useEffect, useState } from 'react';
import { Alert, View } from 'react-native';
import { useI18n } from '@/settings/settings-context';
import { translate } from '@/i18n/night';
import { Button } from '@/components/button';
import { Txt } from '@/components/txt';
import { bundled, importMusic, listMusic, removeMusic, resolveSong } from '@/services/library';
import type { Config } from '@/games/night/logic';

export function Library({ c, patch }: { c: Config; patch: (p: Partial<Config>) => void }) {
  const { lang, d } = useI18n(),
    t = translate(lang);
  const [error, setError] = useState(''),
    [busy, setBusy] = useState(false),
    [open, show] = useState(false);
  const tracks = c.tracks.length ? c.tracks : bundled;
  const pick = (ids: string[], index: number) => patch({ tracks: ids, track: index });
  useEffect(() => {
    let alive = true;
    listMusic()
      .then((ids) => {
        if (alive) patch({ tracks: ids, track: 0 });
      })
      .catch(() => {
        if (alive) setError(t('badAudio'));
      });
    return () => {
      alive = false;
    };
    // Setup owns this initial directory snapshot.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const add = async () => {
    setBusy(true);
    setError('');
    try {
      const result = await importMusic();
      if (result) {
        pick(result.ids, result.ids.length > tracks.length ? result.ids.length - 1 : c.track);
        if (result.warning) setError(t(result.warning));
        show(true);
      }
    } catch {
      setError(t('badAudio'));
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <Button
        label={t('track') + ' · ' + resolveSong(tracks[c.track]).title + ' ▾'}
        variant="secondary"
        onPress={() => show(!open)}
      />
      <Button disabled={busy} label={t('importAudio')} variant="ghost" onPress={add} />
      {!!error && (
        <Txt accessibilityLiveRegion="polite" tone="danger">
          {error}
        </Txt>
      )}
      {open &&
        tracks.map((id, i) => (
          <View key={id} style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={{ flex: 1 }}>
              <Button
                variant={i === c.track ? 'primary' : 'ghost'}
                label={resolveSong(id).title}
                onPress={() => {
                  pick(tracks, i);
                  show(false);
                }}
              />
            </View>
            {i >= bundled.length && (
              <Button
                label="×"
                accessibilityLabel={d.common.remove + ' ' + resolveSong(id).title}
                variant="ghost"
                onPress={() =>
                  Alert.alert(t('removeAudio'), resolveSong(id).title, [
                    { text: d.common.cancel },
                    {
                      text: d.common.remove,
                      onPress: () =>
                        void removeMusic(id)
                          .then(() =>
                            pick(
                              tracks.filter((x) => x !== id),
                              0,
                            ),
                          )
                          .catch(() => setError(t('badAudio'))),
                    },
                  ])
                }
              />
            )}
          </View>
        ))}
    </>
  );
}
