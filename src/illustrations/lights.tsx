import { useEffect, useState } from 'react';
import { useIsFocused } from 'expo-router';
import { AppState, StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming, type SharedValue } from 'react-native-reanimated';

import type { LightMode } from '@/settings/repository';
import { useMotionReduced, useSettings } from '@/settings/settings-context';
import { palette as p } from '@/theme';

const colors = [p.parol, p.siliLight, p.capiz, '#55e3b0'];

// A single UI-thread phase drives the entire string. No JS frames or per-lamp timers.
function Lamp({ index, count, mode, phase }: {
  index: number; count: number; mode: LightMode; phase: SharedValue<number>;
}) {
  const color = colors[index % colors.length];
  const light = useAnimatedStyle(() => {
    const t = phase.get();
    const pattern = mode === 'auto' ? (t < 8 ? 'parol' : t < 16 ? 'chase' : 'twinkle') : mode;
    const distance = Math.abs(index - (count - 1) / 2);
    const cycles = pattern === 'parol' ? t / 2 - distance / 5
      : pattern === 'chase' ? t / 2 - index / 8
      : t * (3 + index % 3) / 8 + index * 0.618;
    const wave = (1 + Math.cos(cycles * Math.PI * 2)) * 0.5;
    const strength = pattern === 'steady' ? 0.78 : pattern === 'parol' ? wave : wave * wave * wave;
    return { opacity: 0.28 + strength * 0.72, transform: [{ scale: 0.78 + strength * 0.45 }] };
  });
  return (
    <Animated.View style={[styles.halo, light]}>
      <View style={[styles.glass, { backgroundColor: color }]} />
      <View style={[styles.bulb, { backgroundColor: color }]}><View style={styles.spark} /></View>
    </Animated.View>
  );
}

export function Lights({ overhead = false }: { overhead?: boolean }) {
  const { settings } = useSettings();
  const reduced = useMotionReduced();
  const focused = useIsFocused();
  const { width } = useWindowDimensions();
  const count = overhead ? Math.min(18, Math.max(4, Math.floor(width / 34)) - 1) : 10;
  const phase = useSharedValue(0);
  const [active, setActive] = useState(AppState.currentState === 'active');
  const mode = reduced ? 'steady' : settings.lightMode;
  const run = focused && active && settings.festive && mode !== 'steady';
  useEffect(() => {
    const sub = AppState.addEventListener('change', state => setActive(state === 'active'));
    return () => sub.remove();
  }, []);
  useEffect(() => {
    if (!run) return;
    phase.set(0);
    phase.set(withRepeat(withTiming(24, { duration: 24000, easing: Easing.linear }), -1, false));
    return () => cancelAnimation(phase);
  }, [run, phase]);
  if (!settings.festive) return null;
  return (
    <View pointerEvents="none" importantForAccessibility="no-hide-descendants" style={overhead ? StyleSheet.absoluteFill : styles.row}>
      {Array.from({ length: count }, (_, index) => {
        const u = (index + 1) / (count + 1);
        return (
          <View key={index} style={overhead ? { position: 'absolute', left: u * (width + 8) - 14, top: 4 + 80 * u * (1-u) } : undefined}>
            <Lamp {...{ index, count, mode, phase }} />
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { width: '100%', maxWidth: 440, alignSelf: 'center', flexDirection: 'row', justifyContent: 'space-evenly', paddingVertical: 3 },
  halo: { width: 20, height: 20, alignItems: 'center', justifyContent: 'center' },
  glass: { ...StyleSheet.absoluteFill, borderRadius: 10, opacity: 0.22 },
  bulb: { width: 9, height: 11, borderRadius: 6, alignItems: 'center', paddingTop: 2 },
  spark: { width: 4, height: 4, backgroundColor: '#fff', borderRadius: 2 },
});
