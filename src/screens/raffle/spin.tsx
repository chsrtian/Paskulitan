import {Live,usePublicPage} from '@/live/display';
import {useExclusiveMusic} from '@/services/ambience';
import { router, Stack, usePreventRemove } from 'expo-router';
import { useCallback, useState, useRef, useEffect } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { Easing, useAnimatedReaction, useSharedValue, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { Button } from '@/components/button';
import { FooterBar } from '@/components/screen';
import { ScoreDisplay } from '@/components/score-display';
import { useToast } from '@/components/toast';
import { Txt } from '@/components/txt';
import { freshSeed } from '@/engine/seed';
import { Wheel } from '@/games/raffle/components/wheel';
import { WinnerReveal } from '@/games/raffle/components/winner-reveal';
import { MIN_ENTRANTS, raffleGame, reduceRaffle, type RaffleState } from '@/games/raffle/logic';
import { useRaffle } from '@/games/raffle/raffle-store';
import { playSound, preloadSounds, stopAllSounds } from '@/services/audio';
import { haptics } from '@/services/haptics';
import { useI18n, useMotionReduced } from '@/settings/settings-context';
import { colors, motion, palette, radius, space } from '@/theme';

/** Strong ease-out: fast start, long gentle deceleration so the last pegs tick by slowly. */
const SPIN_EASING = Easing.bezier(0.24, 0.02, 0.16, 1);
const TICK_MIN_GAP_MS = 60;

export function RaffleSpin() {
  const { d, f } = useI18n();
  const store = useRaffle();
  const toast = useToast();
  const reduced = useMotionReduced();
  const { width, height } = useWindowDimensions();

  const [state, setState] = useState<RaffleState>(() => raffleGame.createInitialState({}, 0));
  useEffect(() => {
    preloadSounds(['tick', 'pop', 'fanfare']);
    return stopAllSounds;
  }, []);
  const [saving, setSaving] = useState(false);
  const [animation,timing]=useState({start:0,from:0});
  const pending = useRef(false);
  const rotation = useSharedValue(0);
  const spinning = useSharedValue(false);
  const lastTick = useSharedValue(0);

  // While spinning, show the frozen list the winner was drawn from; otherwise the live eligible list.
  const wheelEntrants = state.phase === 'idle' ? store.eligible : state.result.wheel;
  const segmentCount = Math.max(1, wheelEntrants.length);
  const prize = store.prize.trim() || d.raffle.prizeFallback;
  const wheelSize = Math.min(width - space.md * 2, height * 0.46, 440);

  usePreventRemove(saving || state.phase === 'spinning', () => undefined);

  const tick = useCallback(() => playSound('tick'), []);
  useAnimatedReaction(
    () => Math.floor((((-rotation.get() % 360) + 360) % 360) / (360 / segmentCount)),
    (current, previous) => {
      if (!spinning.get() || previous === null || current === previous) return;
      const now = Date.now();
      if (now - lastTick.get() < TICK_MIN_GAP_MS) return;
      lastTick.set(now);
      scheduleOnRN(tick);
    },
    [segmentCount],
  );

  const onSettled = useCallback(() => {
    pending.current = false;
    spinning.set(false);
    setState((s) => reduceRaffle(s, { type: 'settled' }));
    playSound('fanfare');
    haptics.success();
  }, [spinning]);

  const spin = useCallback(
    async (from: RaffleState) => {
      if (pending.current) return;
      const next = reduceRaffle(from, {
        type: 'spin',
        eligible: store.eligible,
        prize,
        seed: freshSeed(),
        now: Date.now(),
      });
      if (next.phase !== 'spinning') return;
      pending.current = true;
      setSaving(true);
      // The winner is committed before the wheel moves: leaving mid-spin cannot re-roll it.
      try {
        await store.recordDraw(next.result.draw);
      } catch {
        pending.current = false;
        toast({ message: d.errors.startupTitle, tone: 'warning' });
        return;
      } finally {
        setSaving(false);
      }
      timing({start:Date.now(),from:from.rotation});
      setState(next);
      playSound('pop');
      haptics.heavy();
      if (reduced) {
        rotation.set(next.rotation);
        setTimeout(onSettled, 350);
        return;
      }
      spinning.set(true);
      rotation.set(
        withTiming(next.rotation, { duration: motion.spinMs, easing: SPIN_EASING }, (finished) => {
          if (finished) scheduleOnRN(onSettled);
        }),
      );
    },
    [store, prize, toast, d, reduced, rotation, spinning, onSettled],
  );

  const dismiss = useCallback(() => {
    const idle = reduceRaffle(state, { type: 'dismiss' });
    rotation.set(idle.rotation); // same angle, normalized
    setState(idle);
    return idle;
  }, [state, rotation]);

  const startNewRound = async () => {
    const undo = await store.startNewRound();
    toast({ message: d.history.newRoundDone, actionLabel: d.common.undo, onAction: () => void undo() });
  };

  useExclusiveMusic(state.phase!=='idle');
  usePublicPage({kind:'raffle',title:d.games.raffle.name,phase:state.phase,question:prize,caption:d.spin.eligible+' · '+wheelEntrants.length,
    wheel:wheelEntrants.length?{names:wheelEntrants.map(x=>x.name),...animation,to:state.rotation,duration:state.phase==='spinning'&&!reduced?motion.spinMs:0}:undefined,
    winner:state.phase==='revealed'?state.result.draw.entrantName:undefined});
  const canSpin = state.phase === 'idle' && store.eligible.length >= MIN_ENTRANTS;
  const result = state.phase === 'idle' ? null : state.result;

  return (
    <View style={styles.root}>
      <Stack.Screen
        options={{
          title: d.spin.title,headerRight:()=> <Live compact/>,
          headerBackVisible: state.phase !== 'spinning',
          gestureEnabled: state.phase !== 'spinning',
        }}
      />
      <View style={styles.body}>
        <View style={styles.prizeBanner} accessible accessibilityLabel={`${d.spin.prizeNow}: ${prize}`}>
          <Txt variant="caption" bold style={styles.prizeLabel}>
            {d.spin.prizeNow.toUpperCase()}
          </Txt>
          <Txt variant="label" bold center numberOfLines={2} style={styles.prizeText}>
            {prize}
          </Txt>
        </View>

        <View style={styles.wheelArea}>
          {wheelEntrants.length >= 1 ? (
            <Wheel
              entrants={wheelEntrants}
              rotation={rotation}
              size={wheelSize}
              accessibilityLabel={f(d.spin.wheelA11y, { count: wheelEntrants.length })}
            />
          ) : null}
        </View>

        <View style={styles.stats}>
          <ScoreDisplay label={d.spin.eligible} value={store.eligible.length} />
          <ScoreDisplay label={d.spin.winners} value={store.activeWinnerCount} tone="accent" />
        </View>
      </View>

      <FooterBar>
        {state.phase === 'idle' && !canSpin ? (
          <>
            <Txt variant="body" tone="muted" center>
              {d.spin.notEnough}
            </Txt>
            {store.activeWinnerCount > 0 && store.excludePreviousWinners && (
              <Button label={d.spin.newRound} icon="refresh" size="lg" fullWidth onPress={startNewRound} />
            )}
            <Button label={d.spin.editEntrants} variant="secondary" fullWidth onPress={() => router.back()} />
          </>
        ) : (
          <Button
            label={state.phase === 'spinning' ? d.spin.spinning : d.spin.spin}
            icon="ferris-wheel"
            size="lg"
            fullWidth
            disabled={!canSpin}
            onPress={() => void spin(state)}
          />
        )}
      </FooterBar>

      {state.phase === 'revealed' && result && (
        <WinnerReveal
          name={result.draw.entrantName}
          prize={result.draw.prize}
          seed={result.draw.seed}
          canSpinAgain={store.eligible.length >= MIN_ENTRANTS}
          onSpinAgain={() => void spin(dismiss())}
          onFinish={() => {
            dismiss();
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  body: { flex: 1, paddingHorizontal: space.md, paddingTop: space.xs, gap: space.md },
  prizeBanner: {
    alignSelf: 'center',
    alignItems: 'center',
    maxWidth: '100%',
    paddingHorizontal: space.lg,
    paddingVertical: space.xs,
    borderRadius: radius.md,
    backgroundColor: palette.gabiRaised,
    borderWidth: 2,
    borderColor: palette.parol,
  },
  prizeLabel: { color: palette.parol, fontSize: 12, lineHeight: 16 },
  prizeText: { color: palette.capiz },
  wheelArea: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  stats: { flexDirection: 'row', gap: space.sm },
});
