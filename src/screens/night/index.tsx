import { router, Stack, usePreventRemove, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, AppState, View } from 'react-native';
import { useKeepAwake } from 'expo-keep-awake';
import { usePreventScreenCapture } from 'expo-screen-capture';
import * as Speech from 'expo-speech';
import { useRepositories } from '@/db/open';
import { useI18n, useSettings } from '@/settings/settings-context';
import { translate } from '@/i18n/night';
import { freshSeed, newId } from '@/engine/seed';
import { banks } from '@/games/night/content';
import { begin, step, ball, current, type Config, type Run, type Kind, type Action } from '@/games/night/logic';
import type { GameSession } from '@/engine/session';
import type { Party } from '@/party/night';
import type { PartyMember } from '@/party/repository';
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
    (s.kind === 'bingo' || Object.hasOwn(banks, s.kind)) &&
    Array.isArray(s.order) &&
    Array.isArray(s.colors) &&
    Array.isArray(s.pairs) &&
    Array.isArray(s.revealed) &&
    s.names.every((x) => typeof x === 'string' && !!x.trim()) &&
    s.scores.every(Number.isFinite) &&
    Array.isArray(s.deck) &&
    Array.isArray(s.roundsPlayed) &&
    Array.isArray(s.log) &&
    ['ready', 'count', 'playing', 'freeze', 'private', 'review', 'final'].includes(s.phase) &&
    (s.kind === 'bingo' ? s.cards?.length === s.names.length && Array.isArray(s.called) : !!current(s))
  );
}
export function Night({ kind }: { kind: Kind }) {
  const { d, lang } = useI18n(),
    t = translate(lang);
  const { settings, update } = useSettings();
  const { sessions, party, night } = useRepositories();
  const [data, load] = useState<{ party?: Party; guests: PartyMember[]; saved: Save | null }>();
  const [save, setSave] = useState<Save | null>(null);
  const live = useRef<Save | null>(null);
  const [error, fail] = useState(false);
  const [now, setTime] = useState(0);
  const s = save?.state;
  const second=useRef<number|undefined>(undefined);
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
      live.current = game;
      setSave(game);
      setTime(game.updatedAt);
      write(game);
      const g=game.state;
      if(g.paused||AppState.currentState!=='active'){stopAllSounds();return;}
      const initial=g.phase==='playing'&&g.event==='game.start'&&g.end>0;
      if(g.phase==='count'||initial)second.current=Math.ceil((g.end-game.updatedAt)/1000);
      feedback(initial && kind==='henyo' && g.seconds<=10?'countdown.urgent':g.event,kind==='gameshow');
    },
    [write, kind],
  );
  const send = useCallback(
    (type: Action['type'], i?: number, revision?: number) => {
      const g = live.current;
      if (!g || (revision !== undefined && g.state.revision !== revision)) return;
      const at = Date.now(),
        state = step(g.state, { type, i }, at);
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
            saved: saved?.state.kind === kind && (kind!=='gameshow'||Array.isArray(saved.state.awards)) && saved.state.phase !== 'final' ? saved : null,
          });
      })
      .catch(() => fail(true));
    preloadSounds(kind==='gameshow'?['show','strike','score','pop','podium']:['right','clock','urgent','pass','end','start','ready']);
    return () => {
      alive = false;
    };
  }, [kind, sessions, party, night]);
  const running = !error && !!s && !s.paused && s.phase !== 'final';
  usePreventRemove(running, () => send('pause'));
  useFocusEffect(
    useCallback(() => {
      const freeze = () => {
        send('pause');
        stopAllSounds();
      };
      const sub = AppState.addEventListener('change', (v) => {
        if (v !== 'active') freeze();
      });
      const blur = AppState.addEventListener('blur', freeze);
      return () => {
        sub.remove();
        blur.remove();
        freeze();
      };
    }, [send]),
  );
  useEffect(() => {
    if (!running || !s?.end || s.paused) return;
    const tick=()=>{
      if(live.current?.state!==s||AppState.currentState!=='active')return;
      const at=Date.now(),sec=Math.ceil((s.end-at)/1000);
      if(sec<=0){send('time',undefined,s.revision);return;}
      const cue=countCue(sec,second.current,s.paused);
      if(!cue)return;
      second.current=sec;
      setTime(at);
      if(s.phase==='count')feedback('countdown.tick');
      else if(kind==='henyo'||(kind!=='stopdance'&&sec<=5))feedback(cue);
    };
    tick();
    const timer=setInterval(tick,80);
    return ()=>clearInterval(timer);
  }, [s,kind,send,running]);
  const track =
    running && s?.phase === 'playing' && s.music && settings.soundEnabled && settings.musicVolume
      ? kind === 'trivia'
        ? 2
        : s.track
      : -1;
  useEffect(() => {
    if (track >= 0) return music(track, settings.musicVolume);
  }, [track, settings.musicVolume]);
  const number = running && s?.voice && settings.soundEnabled ? s.called.at(-1) : undefined;
  useEffect(() => {
    if (!number) return;
    let alive = true;
    void Speech.getAvailableVoicesAsync()
      .then((voices) => {
        const local = voices.filter((v) => /local/i.test(v.identifier) && !/network/i.test(v.identifier));
        const voice = local.find((v) => v.language.startsWith(lang)) ?? local.find((v) => v.language.startsWith('en'));
        if (alive && voice) Speech.speak(ball(number), { voice: voice.identifier, language: voice.language });
      })
      .catch(() => {});
    return () => {
      alive = false;
      void Speech.stop().catch(() => {});
    };
  }, [number, lang]);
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
      state: begin(c, freshSeed()),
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
  const dispatch = (type: Action['type'], i?: number) => send(type, i, s?.revision);
  return (
    <>
      <Stack.Screen options={{ title: d.games[kind].name, headerShown: !s }} />
      {running && <Awake />}
      {s && ['monito', 'charades', 'henyo', 'gameshow'].includes(kind) && <Private />}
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
            <Txt>{t(kind)}</Txt>
            <Button label={t('resume')} fullWidth size="lg" onPress={() => dispatch('resume')} />
            <Button
              label={d.settings.sound + ' · ' + (settings.soundEnabled ? 'ON' : 'OFF')}
              variant="secondary"
              onPress={() => update({ soundEnabled: !settings.soundEnabled })}
            />
            <Button variant="secondary" fullWidth label={t('leave')} onPress={exit} />
            {kind !== 'monito' && (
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
            )}
          </Screen>
        ) : (
          <View style={{ flex: 1 }}>
            <Stage s={s} now={now} send={dispatch} exit={exit} reset={reset} />
          </View>
        ))}
    </>
  );
}
