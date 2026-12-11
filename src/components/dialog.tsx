import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Modal, Pressable, StyleSheet, View } from 'react-native';

import { colors, palette, radius, space } from '@/theme';
import { Txt } from './txt';

interface DialogProps {
  visible: boolean;
  title: string;
  onClose(): void;
  children?: ReactNode;
  actions: ReactNode;
}

/** Branded dialog for short tasks (rename, confirm). Back button and tapping outside close it. */
export function Dialog({ visible, title, onClose, children, actions }: DialogProps) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent navigationBarTranslucent>
      <KeyboardAvoidingView behavior="padding" style={styles.fill}>
        <Pressable style={styles.scrim} onPress={onClose} accessibilityElementsHidden importantForAccessibility="no" />
        <View style={styles.card} accessibilityViewIsModal>
          <View style={styles.flagRow} importantForAccessibility="no-hide-descendants">
            {[palette.sili, palette.parol, palette.dahon, palette.capiz, palette.sili].map((c, i) => (
              <View key={i} style={[styles.flag, { borderTopColor: c }]} />
            ))}
          </View>
          <Txt variant="title" accessibilityRole="header">
            {title}
          </Txt>
          {children}
          <View style={styles.actions}>{actions}</View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, justifyContent: 'center', padding: space.lg },
  scrim: { ...StyleSheet.absoluteFill, backgroundColor: colors.scrim },
  card: {
    backgroundColor: palette.gabi,
    borderRadius: radius.lg,
    borderWidth: 2,
    borderColor: palette.parol,
    padding: space.lg,
    paddingTop: space.xl,
    gap: space.md,
    overflow: 'hidden',
  },
  flagRow: { position: 'absolute', top: 0, left: 0, right: 0, flexDirection: 'row', justifyContent: 'space-around' },
  flag: {
    width: 0,
    height: 0,
    borderLeftWidth: 12,
    borderRightWidth: 12,
    borderTopWidth: 16,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
  },
  actions: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'flex-end', gap: space.sm, marginTop: space.xs },
});
