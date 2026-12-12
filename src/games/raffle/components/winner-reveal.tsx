import { useCallback, useEffect, useState } from 'react';
import { AccessibilityInfo, BackHandler, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { Confetti } from '@/components/confetti';
import { Txt } from '@/components/txt';
import { Banderitas } from '@/illustrations/banderitas';
import { Parol } from '@/illustrations/parol';
import { useSettings, useI18n, useMotionReduced } from '@/settings/settings-context';
import { colors, fonts, palette, space } from '@/theme';

interface WinnerRevealProps {
  name: string;
  prize: string;
  seed: number;
  canSpinAgain: boolean;
  onSpinAgain(): void;
  onFinish(): void;
}

export function WinnerReveal({ name, prize, seed, canSpinAgain, onSpinAgain, onFinish }: WinnerRevealProps) {
  const { d, f } = useI18n();
  const reduced = useMotionReduced();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { settings } = useSettings();
  const [confetti, setConfetti] = useState(!reduced && settings.festive);
  const hideConfetti = useCallback(() => setConfetti(false), []);

  useEffect(() => {
    AccessibilityInfo.announceForAccessibility(f(d.spin.winnerA11y, { name, prize }));
  }, [d, f, name, prize]);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      onFinish();
      return true;
    });
    return () => sub.remove();
  }, [onFinish]);

  return (
    <Animated.View
      entering={FadeIn.duration(reduced ? 150 : 250)}
      style={[styles.root, { paddingTop: insets.top, paddingBottom: insets.bottom + space.md }]}
      accessibilityViewIsModal
    >
      <Pressable
        style={StyleSheet.absoluteFill}
        onPress={hideConfetti}
        accessibilityElementsHidden
        importantForAccessibility="no"
      />
      <View pointerEvents="none">
        <Banderitas width={width} height={64} sag={18} />
      </View>
      <View style={styles.center} pointerEvents="box-none">
        <Animated.View entering={reduced ? undefined : ZoomIn.springify().duration(450).dampingRatio(0.7)}>
          <Parol size={Math.min(140, height * 0.17)} />
        </Animated.View>
        <Txt variant="display" tone="accent" center accessibilityRole="header">
          {d.spin.winnerTitle}
        </Txt>
        <Txt
          variant="hero"
          display={false}
          bold
          center
          numberOfLines={2}
          adjustsFontSizeToFit
          minimumFontScale={0.5}
          style={styles.name}
        >
          {name}
        </Txt>
        <View style={styles.prize}>
          <Txt variant="label" bold center style={styles.prizeText} numberOfLines={3}>
            {f(d.spin.winnerPrize, { prize })}
          </Txt>
        </View>
      </View>
      <View style={styles.actions}>
        {canSpinAgain && <Button label={d.spin.spinAgain} icon="refresh" size="lg" fullWidth onPress={onSpinAgain} />}
        <Button
          label={d.spin.finish}
          variant={canSpinAgain ? 'secondary' : 'primary'}
          size="lg"
          fullWidth
          onPress={onFinish}
        />
      </View>
      {confetti && <Confetti width={width} height={height} seed={seed} onDone={hideConfetti} />}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: { ...StyleSheet.absoluteFill, backgroundColor: colors.scrim, zIndex: 10 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: space.lg, gap: space.sm },
  name: { fontFamily: fonts.bodyBold, color: palette.capiz },
  prize: {
    backgroundColor: palette.parol,
    paddingHorizontal: space.lg,
    paddingVertical: space.sm,
    borderRadius: 999,
    maxWidth: '100%',
  },
  prizeText: { color: palette.tinta },
  actions: { paddingHorizontal: space.md, gap: space.sm },
});
