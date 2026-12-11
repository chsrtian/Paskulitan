import { StyleSheet, View } from 'react-native';

import { colors, fonts, palette, radius, space } from '@/theme';
import { Txt } from './txt';

interface ScoreDisplayProps {
  label: string;
  value: number;
  tone?: 'default' | 'accent';
  size?: 'md' | 'lg';
}

/** Big tabular number with a label, legible from across a room. */
export function ScoreDisplay({ label, value, tone = 'default', size = 'md' }: ScoreDisplayProps) {
  return (
    <View
      style={[styles.root, tone === 'accent' && styles.accent]}
      accessible
      accessibilityLabel={`${label}: ${value}`}
    >
      <Txt
        variant={size === 'lg' ? 'display' : 'title'}
        style={[styles.value, { color: tone === 'accent' ? palette.tinta : palette.parol }]}
      >
        {value}
      </Txt>
      <Txt variant="caption" bold style={{ color: tone === 'accent' ? palette.tinta : colors.textMuted }} numberOfLines={1}>
        {label}
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    minWidth: 96,
    paddingVertical: space.sm,
    paddingHorizontal: space.md,
    borderRadius: radius.md,
    backgroundColor: palette.gabiRaised,
    alignItems: 'flex-start',
  },
  accent: { backgroundColor: palette.parol },
  value: { fontFamily: fonts.display, fontVariant: ['tabular-nums'] },
});
