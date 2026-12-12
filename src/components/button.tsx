import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Pressable, StyleSheet, View, type PressableProps } from 'react-native';

import type { IconName } from '@/catalog/games';
import { playSound } from '@/services/audio';
import { haptics } from '@/services/haptics';
import { colors, depth, palette, radius, space, touch } from '@/theme';
import { Txt } from './txt';

type Variant = 'primary' | 'secondary' | 'danger' | 'ghost';

interface ButtonProps extends Omit<PressableProps, 'children' | 'style'> {
  label: string;
  readable?: boolean;
  variant?: Variant;
  size?: 'md' | 'lg';
  icon?: IconName;
  fullWidth?: boolean;
}

const looks: Record<Variant, { face: string; edge: string; ink: string }> = {
  primary: { face: palette.parol, edge: palette.parolEdge, ink: palette.tinta },
  secondary: { face: palette.gabiRaised, edge: palette.gabiDeep, ink: palette.capiz },
  danger: { face: palette.sili, edge: palette.siliEdge, ink: palette.capiz },
  ghost: { face: 'transparent', edge: 'transparent', ink: palette.capiz },
};

/**
 * Tactile "signboard" button: a solid face sitting on an offset edge. Pressing pushes the
 * face down onto the edge, so feedback is instant and costs no animation frames.
 */
export function Button({
  label,
  readable,
  variant = 'primary',
  size = 'md',
  icon,
  fullWidth,
  disabled,
  onPressIn,
  ...rest
}: ButtonProps) {
  const look = disabled ? { face: palette.gabiRaised, edge: palette.gabiDeep, ink: colors.textMuted } : looks[variant];
  const height = size === 'lg' ? touch.primary : 56;
  const edge = variant === 'ghost' ? 0 : depth.edge;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      hitSlop={4}
      onPressIn={(e) => {
        if (variant === 'primary') haptics.tap();
        else playSound('touch');
        onPressIn?.(e);
      }}
      style={[styles.root, { paddingBottom: edge }, fullWidth && styles.full]}
      {...rest}
    >
      {({ pressed }) => (
        <>
          {edge > 0 && <View style={[styles.edge, { top: edge, backgroundColor: look.edge }]} />}
          <View
            style={[
              styles.face,
              {
                minHeight: height,
                backgroundColor: look.face,
                transform: [{ translateY: pressed && !disabled ? edge : 0 }],
              },
              variant === 'ghost' && pressed && styles.ghostPressed,
            ]}
          >
            {icon && <MaterialCommunityIcons name={icon} size={size === 'lg' ? 26 : 22} color={look.ink} />}
            <Txt
              variant="label"
              display={!readable}
              bold={readable}
              style={[styles.label, { color: look.ink, fontSize: size === 'lg' ? 24 : 20 }]}
            >
              {label}
            </Txt>
          </View>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { alignSelf: 'flex-start' },
  full: { alignSelf: 'stretch' },
  edge: { ...StyleSheet.absoluteFill, borderRadius: radius.md },
  face: {
    borderRadius: radius.md,
    paddingHorizontal: space.lg,
    paddingVertical: space.xs,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.xs,
  },
  ghostPressed: { backgroundColor: palette.hairline },
  label: { textAlign: 'center', flexShrink: 1 },
});
