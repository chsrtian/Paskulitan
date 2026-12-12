import {Live} from '@/live/display';
import {trace} from '@/services/trace';
import {useExclusiveMusic} from '@/services/ambience';
import { router, Stack, usePreventRemove, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, AppState, View } from 'react-native';
import { useKeepAwake } from 'expo-keep-awake';
import { usePreventScreenCapture } from 'expo-screen-capture';

import { useRepositories } from '@/db/open';
import { useI18n, useSettings } from '@/settings/settings-context';
import { translate } from '@/i18n/night';
import { freshSeed, newId } from '@/engine/seed';
import { banks } from '@/games/night/content';
import { begin, step, isMusic, current, type Config, type Run, type Kind, type Action } from '@/games/night/logic';
import type { GameSession } from '@/engine/session';
import type { Party } from '@/party/night';
import type { PartyMember } from '@/party/repository';
import { bundled } from '@/services/library';
import { playTrack, silence } from '@/services/transport';
import { countCue } from '@/services/countdown';
import { feedback, music } from '@/services/feedback';
import { preloadSounds, stopAllSounds } from '@/services/audio';
import { Screen } from '@/components/screen';
import { Button } from '@/components/button';
import { Txt } from '@/components/txt';
import { Setup } from './setup';
import { Stage } from './stage';
type Save = GameSession<Run>;
function Awake() {
  useKeepAwake();
  return null;
}
function Private() {
  usePreventScreenCapture();
  return null;
}
export function valid(value: unknown): value is Run {
  const s = value as Run;
  return (
    !!s &&
    Array.isArray(s.names) &&
    s.names.length > 0 &&
    s.names.length === s.scores?.length &&
    (s.kind === 'bayong' || s.kind === 'trip' || Object.hasOwn(banks, s.kind)) &&
    Array.isArray(s.order) &&
    Array.isArray(s.colors) &&
    Array.isArray(s.revealed) &&
    s.names.every((x) => typeof x === 'string' && !!x.trim()) &&
    s.scores.every(Number.isFinite) &&
    Array.isArray(s.deck) &&
    Array.isArray(s.roundsPlayed) &&
    Array.isArray(s.log) &&
    ['ready', 'count', 'playing', 'freeze', 'private', 'review', 'final'].includes(s.phase) &&
    (s.kind === 'bayong'
      ? Array.isArray(s.slots) && Array.isArray(s.outcomes) && s.chosen < s.slots.length
      : s.kind === 'trip' || !!current(s))
  );
}
export function Night({ kind }: { kind: Kind }) {
  const { d, lang } = useI18n(),
    t = translate(lang);
  const { settings, update } = useSettings();
  const { sessions, party, night } = useRepositories();
  const [data, load] = useState<{ party?: Party; guests: PartyMember[]; saved: Save | null }>();
  const [save, setSave] = useState<Save | null>(null);
  const displayOpen = useRef(false);
  const modalVisible = useCallback((open: boolean) => { displayOpen.current = open }, []);
  const live = useRef<Save | null>(null);
  const [error, fail] = useState(false);
  const [now, setTime] = useState(0);
  const s = save?.state;
  const dance = isMusic(kind);
  useExclusiveMusic(!!s && s.phase!=='final');
  const [musicError, warn] = useState(false);
  const second = useRef<number | undefined>(undefined);
  const queue = useRef(Promise.resolve());
  const write = useCallback(
    (game: Save) => {
      const safe = { ...game, state: step(game.state, { type: 'pause' }, game.updatedAt) };
      // Persist concealed, frozen snapshots. Keep live gameplay separate.
      queue.current = queue.current
        .then(() => sessions.save(safe))
        .then(() => fail(false))
        .catch(() => fail(true));
    },
    [sessions],
  );
  const apply = useCallback(
    (game: Save) => {
      if (dance && game.state.phase !== 'playing') silence(game.state.phase === 'final');
      live.current = game;
      setSave(game);
      setTime(game.updatedAt);
      write(game);
      const g = game.state;
      if (g.event === 'game.resume' && g.end > 0) second.current = Math.ceil((g.end - game.updatedAt) / 1000);
      if (g.paused || AppState.currentState !== 'active') {
        stopAllSounds();
        return;
      }
      const initial = g.phase === 'playing' && g.event === 'game.start' && g.end > 0;
      if (g.phase === 'count' || initial) second.current = Math.ceil((g.end - game.updatedAt) / 1000);
      if (dance && g.phase === 'playing'){
        warn(false);
        return;
      }
      if(kind==='henyo' && g.phase==='playing' && (initial || g.event==='game.resume')){
        const sec=Math.ceil((g.end-game.updatedAt)/1000);
        const cue=countCue(sec,undefined,false);
        if(cue){trace('PKtimer',Date.now(),sec,cue);feedback(cue)}
      }else feedback(g.event, kind === 'gameshow');
    },
    [write, kind, dance],
  );
  const send = useCallback(
    (type: Action['type'], i?: number, revision?: number, text?: string) => {
      const g = live.current;
      if (!g || (revision !== undefined && g.state.revision !== revision)) return;
      const at = Date.now(),
        state = step(g.state, { type, i, text }, at);
      if (state !== g.state) apply({ ...g, state, seq: g.seq + 1, updatedAt: at });
    },
    [apply],
  );
  useEffect(() => {
    let alive = true;
    Promise.all([night.list(), party.list(), sessions.loadLatest(kind, 2, valid)])
      .then(([parties, guests, saved]) => {
        if (alive)
          load({
            party: parties[0],
            guests,
            saved:
              saved?.state.kind === kind &&
              (!dance || !!saved.state.tracks?.length) &&
              (kind !== 'gameshow' || Array.isArray(saved.state.awards)) &&
              saved.state.phase !== 'final'
                ? saved
                : null,
          });
      })
      .catch(() => fail(true));
    preloadSounds(
      kind === 'bayong'
        ? ['envelope', 'podium', 'start']
        : dance
          ? ['freeze', 'pop', 'podium']
          : kind === 'gameshow'
            ? ['show', 'strike', 'score', 'pop', 'podium']
            : ['right', 'clock', 'urgent', 'rush', 'pass', 'end', 'start', 'ready'],
    );
    return () => {
      alive = false;
    };
  }, [kind, sessions, party, night, dance]);
  const running = !error && !!s && !s.paused && s.phase !== 'final';
  usePreventRemove(running, () => send('pause'));
  useFocusEffect(
    useCallback(() => {
      const freeze = () => {
        if (dance) silence(true);
        send('pause');
        stopAllSounds();
      };
      const sub = AppState.addEventListener('change', (v) => {
        if (v !== 'active') freeze();
      });
      // Android sends blur for our own Live Display window too. A real
      // background transition still freezes the game even with the panel open.
      const blur = AppState.addEventListener('blur', () => {
        if (!displayOpen.current) freeze();
      });
      return () => {
        sub.remove();
        blur.remove();
        freeze();
      };
    }, [send, dance]),
  );
  useEffect(() => {
    if (!running || !s?.end || s.paused) return;
    const tick = () => {
      if (live.current?.state !== s || AppState.currentState !== 'active') return;
      const at = Date.now(),
        sec = Math.ceil((s.end - at) / 1000);
      if (sec <= 0) {
        trace('PKtimer',at,0,s.phase);
        send('time', undefined, s.revision);
        return;
      }
      const cue = countCue(sec, second.current, s.paused);
      if (!cue) return;
      second.current = sec;
      setTime(at);
      if (s.phase === 'count') feedback('countdown.tick');
      else if (kind === 'henyo' || (kind !== 'stopdance' && sec <= 5)){ trace('PKtimer',Date.now(),sec,cue);feedback(cue); }
    };
    tick();
    const timer = setInterval(tick, 80);
    return () => clearInterval(timer);
  }, [s, kind, send, running]);
  const audible = running && s?.phase === 'playing' && s.music && settings.soundEnabled && settings.musicVolume > 0;
  const track = audible && dance ? s.tracks[s.track] : undefined;
  useEffect(() => {
    if (!track) return;
    void playTrack(track, settings.musicVolume, (bad) => {
      warn(bad);
      send('pause');
    });
    return () => silence();
  }, [track, settings.musicVolume, send]);
  useEffect(() => {
    if (audible && kind === 'trivia') return music(settings.musicVolume);
  }, [audible, kind, settings.musicVolume]);
  const beginGame = (c: Config) => {
    if (live.current) return;
    const at = Date.now();
    apply({
      id: newId(kind),
      gameId: kind,
      createdAt: at,
      updatedAt: at,
      seq: 0,
      schemaVersion: 2,
      state: begin(dance && !c.tracks.length ? { ...c, tracks: bundled } : c, freshSeed()),
    });
  };
  const exit = () => (router.canGoBack() ? router.back() : router.replace('/'));
  const reset = () => {
    stopAllSounds();
    live.current = null;
    setSave(null);
    if (data) load({ ...data, saved: null });
  };
  const resume = data?.saved
    ? () => {
        const g = data.saved!;
        live.current = g;
        setSave(g);
        setTime(Date.now());
      }
    : undefined;
  const dispatch = (type: Action['type'], i?: number, text?: string) => send(type, i, s?.revision, text);
  return (
    <>
      <Stack.Screen options={{ title: d.games[kind].name, headerShown: !s, headerRight:()=> <Live compact/> }} />
      {running && <Awake />}
      {(kind === 'bayong' || (!!s && ['charades', 'henyo', 'gameshow'].includes(kind))) && <Private />}
      {error && (
        <Screen topInset>
          <Button label={t('error')} onPress={() => (save ? write(save) : exit())} />
        </Screen>
      )}
      {!error &&
        data &&
        (!s ? (
          <Setup kind={kind} guests={data.guests} party={data.party} start={beginGame} resume={resume} />
        ) : s.paused ? (
          <Screen topInset>
            <Txt variant="display" tone="accent">
              {t('pause')}
            </Txt>
            <Txt>{t(kind)}</Txt><Live/>
            {musicError && <Txt tone="danger">{t('badAudio')}</Txt>}
            <Button label={t('resume')} fullWidth size="lg" onPress={() => dispatch('resume')} />
            <Button
              label={d.settings.sound + ' · ' + (settings.soundEnabled ? t('on') : t('off'))}
              variant="secondary"
              onPress={() => update({ soundEnabled: !settings.soundEnabled })}
            />
            <Button variant="secondary" fullWidth label={t('leave')} onPress={exit} />
            {
              <Button
                variant="ghost"
                label={t('finish')}
                onPress={() =>
                  Alert.alert(t('cancelMatch'), '', [
                    { text: d.common.cancel },
                    { text: d.common.done, onPress: () => dispatch('finish') },
                  ])
                }
              />
            }
          </Screen>
        ) : (
          <View style={{ flex: 1 }}>
            <Stage
              modalVisible={modalVisible}
              festive={settings.festive}
              muted={!settings.soundEnabled || !settings.musicVolume}
              s={s}
              now={now}
              send={dispatch}
              exit={exit}
              reset={reset}
            />
          </View>
        ))}
    </>
  );
}
