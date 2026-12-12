import { Pressable, StyleSheet } from 'react-native';

import { colors, palette, radius, space, touch } from '@/theme';
import { Txt } from './txt';

interface ChipProps {
  label: string;
  selected: boolean;
  onPress(): void;
}

/** Banderitas-cut filter tab: the selected one hangs lower, like a flag catching the light. */
export function Chip({ label, selected, onPress }: ChipProps) {
  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.root,
        selected ? styles.selected : styles.idle,
        pressed && !selected && styles.pressed,
      ]}
    >
      <Txt variant="label" display style={[styles.label, { color: selected ? palette.tinta : palette.capiz }]}>
        {label}
      </Txt>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: {
    minHeight: touch.min,
    minWidth: touch.min,
    maxWidth: '100%',
    paddingHorizontal: space.md,
    justifyContent: 'center',
    borderTopLeftRadius: radius.sm,
    borderTopRightRadius: radius.sm,
    borderBottomLeftRadius: radius.lg,
    borderBottomRightRadius: radius.lg,
  },
  idle: { backgroundColor: palette.gabiRaised },
  selected: { backgroundColor: palette.parol, transform: [{ translateY: 4 }] },
  pressed: { backgroundColor: colors.pressed },
  label: { fontSize: 18, lineHeight: 22 },
});
