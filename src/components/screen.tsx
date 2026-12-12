import type { ReactNode } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, View, type ScrollViewProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, palette, space } from '@/theme';

interface ScreenProps extends ScrollViewProps {
  children: ReactNode;
  /** Pinned action area at the bottom (stays above the navigation bar and keyboard). */
  footer?: ReactNode;
  /** Set when the screen has no native header and must clear the status bar itself. */
  topInset?: boolean;
  padded?: boolean;
}

export function Screen({ children, footer, topInset, padded = true, contentContainerStyle, ...rest }: ScreenProps) {
  const insets = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView
      behavior="padding"
      style={[
        styles.root,
        { paddingLeft: insets.left, paddingRight: insets.right, paddingTop: topInset ? insets.top : 0 },
      ]}
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          padded && styles.padded,
          { paddingTop: padded ? space.md : 0 },
          { paddingBottom: footer ? space.lg : insets.bottom + space.xl },
          contentContainerStyle,
        ]}
        {...rest}
      >
        {children}
      </ScrollView>
      {footer ? <View style={[styles.footer, { paddingBottom: insets.bottom + space.sm }]}>{footer}</View> : null}
    </KeyboardAvoidingView>
  );
}

export function FooterBar({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();
  return <View style={[styles.footer, { paddingBottom: insets.bottom + space.sm }]}>{children}</View>;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  padded: { paddingHorizontal: space.md, gap: space.lg },
  footer: {
    paddingHorizontal: space.md,
    paddingTop: space.sm,
    gap: space.xs,
    backgroundColor: colors.background,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: palette.hairline,
  },
});
