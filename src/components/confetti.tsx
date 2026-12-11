import { memo, useEffect, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated';

import { createRng } from '@/engine/rng';
import { motion, palette } from '@/theme';

const COLORS = [palette.sili, palette.parol, palette.dahon, palette.capiz];
const PIECES = 36; // budget: see paskulitan-motion-audio

interface Piece {
  x0: number;
  vx: number;
  vy: number;
  spin: number;
  color: string;
  w: number;
  h: number;
  delay: number;
}

const PieceView = memo(function PieceView({ p, progress, gravity }: { p: Piece; progress: SharedValue<number>; gravity: number }) {
  const style = useAnimatedStyle(() => {
    const t = Math.max(0, progress.get() * 1.25 - p.delay);
    return {
      opacity: t <= 0 ? 0 : t > 0.8 ? Math.max(0, (1 - t) / 0.2) : 1,
      transform: [
        { translateX: p.x0 + p.vx * t },
        { translateY: p.vy * t + gravity * t * t },
        { rotate: `${p.spin * t}deg` },
      ],
    };
  });
  return <Animated.View style={[styles.piece, { width: p.w, height: p.h, backgroundColor: p.color }, style]} />;
});

/** One burst of flag-colored confetti from the top centre. Transform/opacity only, then unmounts itself via onDone. */
export function Confetti({ width, height, seed, onDone }: { width: number; height: number; seed: number; onDone?: () => void }) {
  const progress = useSharedValue(0);
  const pieces = useMemo<Piece[]>(() => {
    const rng = createRng(seed);
    return Array.from({ length: PIECES }, (_, i) => ({
      x0: width / 2 + (rng.float() - 0.5) * 40,
      vx: (rng.float() - 0.5) * width * 1.2,
      vy: -height * (0.25 + rng.float() * 0.3),
      spin: (rng.float() - 0.5) * 900,
      color: COLORS[i % COLORS.length],
      w: 8 + rng.int(6),
      h: 12 + rng.int(8),
      delay: rng.float() * 0.15,
    }));
  }, [seed, width, height]);

  useEffect(() => {
    progress.set(withTiming(1, { duration: motion.celebrationMs, easing: Easing.linear }));
    const t = setTimeout(() => onDone?.(), motion.celebrationMs + 50);
    return () => clearTimeout(t);
  }, [progress, onDone]);

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none" importantForAccessibility="no-hide-descendants">
      {pieces.map((p, i) => (
        <PieceView key={i} p={p} progress={progress} gravity={height * 1.1} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  piece: { position: 'absolute', top: '22%', left: 0, borderRadius: 2 },
});
