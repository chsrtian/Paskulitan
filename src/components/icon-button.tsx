import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Pressable, StyleSheet, type PressableProps } from 'react-native';

import type { IconName } from '@/catalog/games';
import { colors, palette, radius, touch } from '@/theme';

interface IconButtonProps extends Omit<PressableProps, 'children' | 'style'> {
  icon: IconName;
  /** Required: icon-only controls must say what they do. */
  accessibilityLabel: string;
  color?: string;
  size?: number;
  filled?: boolean;
}

export function IconButton({ icon, color = colors.text, size = 26, filled, ...rest }: IconButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      hitSlop={6}
      style={({ pressed }) => [
        styles.root,
        filled && styles.filled,
        pressed && styles.pressed,
      ]}
      {...rest}
    >
      <MaterialCommunityIcons name={icon} size={size} color={color} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: {
    width: touch.min,
    height: touch.min,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filled: { backgroundColor: palette.gabiRaised },
  pressed: { backgroundColor: palette.hairline },
});
