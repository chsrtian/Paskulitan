import { StyleSheet, View } from 'react-native';

import { palette, radius, space } from '@/theme';
import { Txt } from './txt';

type Kind = 'playable' | 'preview' | 'soon';

const looks: Record<Kind, { bg: string; ink: string; border: string }> = {
  playable: { bg: palette.dahon, ink: palette.capiz, border: palette.dahon },
  preview: { bg: 'transparent', ink: palette.capizMuted, border: palette.capizMuted },
  soon: { bg: 'transparent', ink: palette.parol, border: palette.parol },
};

export function Badge({ kind, label }: { kind: Kind; label: string }) {
  const look = looks[kind];
  return (
    <View style={[styles.root, { backgroundColor: look.bg, borderColor: look.border }]}>
      <Txt variant="caption" bold style={{ color: look.ink, fontSize: 12, lineHeight: 16 }} numberOfLines={1}>
        {label.toUpperCase()}
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    alignSelf: 'flex-start',
    borderWidth: 1.5,
    borderRadius: radius.pill,
    paddingHorizontal: space.xs,
    paddingVertical: 2,
  },
});
