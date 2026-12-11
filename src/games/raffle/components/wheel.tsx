import { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import Svg, { Circle, G, Path, Polygon, Text as SvgText } from 'react-native-svg';

import type { Entrant } from '@/games/raffle/logic';
import { starPoints } from '@/illustrations/shapes';
import { fonts, palette } from '@/theme';

const TONES = [
  { face: palette.sili, ink: palette.capiz },
  { face: palette.parol, ink: palette.tinta },
  { face: palette.dahon, ink: palette.capiz },
  { face: palette.capiz, ink: palette.tinta },
];

/** Tone index per segment, never giving two neighbours (including last/first) the same color. */
export function segmentTones(count: number): number[] {
  const tones = Array.from({ length: count }, (_, i) => i % TONES.length);
  if (count > 1 && tones[count - 1] === tones[0]) tones[count - 1] = tones[count - 2] === 1 ? 2 : 1;
  return tones;
}

function labelFor(name: string, count: number): string {
  const max = count <= 8 ? 14 : count <= 16 ? 11 : 8;
  return name.length > max ? `${name.slice(0, max - 1)}…` : name;
}

const R = 100; // drawing radius in viewBox units

/** Static drawing of the segments. Memoized: spinning never re-renders it, only the transform moves. */
const Segments = memo(function Segments({ entrants }: { entrants: readonly Entrant[] }) {
  const n = entrants.length;
  const tones = segmentTones(n);
  const step = (2 * Math.PI) / n;
  const fontSize = n <= 8 ? 11 : n <= 16 ? 8.5 : n <= 30 ? 6.5 : 0;

  return (
    <G>
      {entrants.map((e, i) => {
        // Segment i spans clockwise from 12 o'clock: see logic.ts.
        const a0 = -Math.PI / 2 + i * step;
        const a1 = a0 + step;
        const large = step > Math.PI ? 1 : 0;
        const d =
          n === 1
            ? `M0,${-R} A${R},${R} 0 1 1 -0.01,${-R} Z`
            : `M0,0 L${R * Math.cos(a0)},${R * Math.sin(a0)} A${R},${R} 0 ${large} 1 ${R * Math.cos(a1)},${R * Math.sin(a1)} Z`;
        const tone = TONES[tones[i]];
        const mid = ((a0 + step / 2) * 180) / Math.PI;
        return (
          <G key={e.id}>
            <Path d={d} fill={tone.face} stroke={palette.gabiDeep} strokeWidth={0.8} />
            {fontSize > 0 && (
              <SvgText
                x={R - 10}
                y={fontSize * 0.35}
                fontSize={fontSize}
                fontWeight="bold"
                fontFamily={fonts.bodyBold}
                fill={tone.ink}
                textAnchor="end"
                transform={`rotate(${mid})`}
              >
                {labelFor(e.name, n)}
              </SvgText>
            )}
          </G>
        );
      })}
    </G>
  );
});

interface WheelProps {
  entrants: readonly Entrant[];
  rotation: SharedValue<number>;
  size: number;
  accessibilityLabel: string;
}

export function Wheel({ entrants, rotation, size, accessibilityLabel }: WheelProps) {
  const spinStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${rotation.get()}deg` }] }));
  const bulbs = 20;
  const inner = size * 0.86;

  return (
    <View style={{ width: size, height: size + 18 }} accessible accessibilityRole="image" accessibilityLabel={accessibilityLabel}>
      {/* Marquee rim: static, so only the segment disc moves. */}
      <Svg width={size} height={size} viewBox="-120 -120 240 240" style={styles.abs}>
        <Circle r={116} fill={palette.parolEdge} />
        <Circle r={110} fill={palette.gabiDeep} />
        {Array.from({ length: bulbs }, (_, i) => {
          const a = (i / bulbs) * 2 * Math.PI;
          return <Circle key={i} cx={113 * Math.cos(a)} cy={113 * Math.sin(a)} r={3.6} fill={i % 2 ? palette.capiz : palette.parol} />;
        })}
      </Svg>
      <Animated.View style={[styles.disc, { width: inner, height: inner, top: (size - inner) / 2, left: (size - inner) / 2 }, spinStyle]}>
        <Svg width={inner} height={inner} viewBox="-102 -102 204 204">
          <Segments entrants={entrants} />
        </Svg>
      </Animated.View>
      {/* Hub and pointer stay still. */}
      <Svg width={size} height={size + 18} viewBox="-120 -138 240 258" style={styles.abs} pointerEvents="none">
        <Circle r={18} fill={palette.gabi} stroke={palette.parol} strokeWidth={4} />
        <Polygon points={starPoints(0, 0, 13, 5.5)} fill={palette.parol} />
        <Polygon points="-17,-136 17,-136 0,-96" fill={palette.capiz} />
        <Polygon points="-12,-132 12,-132 0,-102" fill={palette.sili} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  abs: { position: 'absolute', top: 0, left: 0 },
  disc: { position: 'absolute' },
});
