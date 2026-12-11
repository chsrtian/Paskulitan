import { StyleSheet, Text, type TextProps } from 'react-native';

import { colors, fonts, type } from '@/theme';

type Variant = 'caption' | 'body' | 'label' | 'title' | 'display' | 'hero';
type Tone = 'default' | 'muted' | 'accent' | 'onAccent' | 'danger';

interface TxtProps extends TextProps {
  variant?: Variant;
  tone?: Tone;
  /** Display face for fixed copy. User-entered text (names, prizes) must stay `false`. */
  display?: boolean;
  bold?: boolean;
  center?: boolean;
}

const toneColor: Record<Tone, string> = {
  default: colors.text,
  muted: colors.textMuted,
  accent: colors.accent,
  onAccent: colors.onAccent,
  danger: colors.dangerText,
};

export function Txt({ variant = 'body', tone = 'default', display, bold, center, style, ...rest }: TxtProps) {
  const useDisplay = display ?? (variant === 'title' || variant === 'display' || variant === 'hero');
  return (
    <Text
      maxFontSizeMultiplier={variant === 'hero' || variant === 'display' ? 1.3 : 1.8}
      {...rest}
      style={[
        type[variant],
        { color: toneColor[tone] },
        useDisplay ? styles.display : bold ? styles.bold : styles.body,
        center && styles.center,
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  display: { fontFamily: fonts.display },
  body: { fontFamily: fonts.body },
  bold: { fontFamily: fonts.bodyBold, fontWeight: '900' },
  center: { textAlign: 'center' },
});
