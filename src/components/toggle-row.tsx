import { Pressable, StyleSheet, Switch, View } from 'react-native';

import { colors, palette, space, touch } from '@/theme';
import { Txt } from './txt';

interface ToggleRowProps {
  label: string;
  hint?: string;
  value: boolean;
  onChange(value: boolean): void;
}

/** The whole row is the touch target, not just the small switch. */
export function ToggleRow({ label, hint, value, onChange }: ToggleRowProps) {
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      accessibilityLabel={label}
      accessibilityHint={hint}
      onPress={() => onChange(!value)}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <View style={styles.text}>
        <Txt variant="body" bold>
          {label}
        </Txt>
        {hint ? (
          <Txt variant="caption" tone="muted">
            {hint}
          </Txt>
        ) : null}
      </View>
      <Switch
        value={value}
        onValueChange={onChange}
        thumbColor={value ? palette.parol : palette.capizMuted}
        trackColor={{ true: palette.parolEdge, false: palette.gabiDeep }}
        importantForAccessibility="no-hide-descendants"
        accessibilityElementsHidden
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: touch.primary,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    paddingVertical: space.sm,
    paddingHorizontal: space.md,
    borderRadius: 14,
    backgroundColor: colors.surface,
  },
  pressed: { backgroundColor: colors.pressed },
  text: { flex: 1, gap: 2 },
});
