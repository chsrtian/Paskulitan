import type { ReactNode, Ref } from 'react';
import { StyleSheet, TextInput, View, type TextInputInstance, type TextInputProps } from 'react-native';

import { colors, fonts, palette, radius, space, type } from '@/theme';
import { Txt } from './txt';

interface TextFieldProps extends TextInputProps {
  label: string;
  error?: string | null;
  /** Rendered to the right of the input, e.g. an Add button. */
  trailing?: ReactNode;
  ref?: Ref<TextInputInstance>;
}

export function TextField({ label, error, trailing, style, ref, ...rest }: TextFieldProps) {
  return (
    <View style={styles.root}>
      <Txt variant="caption" tone="muted" bold>
        {label}
      </Txt>
      <View style={styles.row}>
        <TextInput
          ref={ref}
          accessibilityLabel={label}
          placeholderTextColor={colors.placeholder}
          selectionColor={palette.parol}
          cursorColor={palette.parol}
          maxFontSizeMultiplier={1.6}
          style={[styles.input, error ? styles.inputError : null, style]}
          {...rest}
        />
        {trailing}
      </View>
      {error ? (
        <Txt variant="caption" tone="danger" accessibilityLiveRegion="polite">
          {error}
        </Txt>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: space.xs },
  row: { flexDirection: 'row', alignItems: 'stretch', gap: space.xs },
  input: {
    flex: 1,
    minHeight: 56,
    borderRadius: radius.md,
    backgroundColor: palette.gabiRaised,
    color: colors.text,
    paddingHorizontal: space.md,
    ...type.body,
    fontFamily: fonts.body,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  inputError: { borderColor: palette.sili },
});
