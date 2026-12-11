import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { Easing, FadeIn, FadeOut, ZoomIn } from 'react-native-reanimated';

import { Txt } from '@/components/txt';
import { Banderitas } from '@/illustrations/banderitas';
import { Parol } from '@/illustrations/parol';
import { useI18n, useMotionReduced, useSettings } from '@/settings/settings-context';
import { colors, space } from '@/theme';

const HOLD_MS = 900;

/**
 * Picks up exactly where the native splash (parol on midnight navy) leaves off, adds the
 * wordmark and banderitas, then fades away. Plays once per app launch.
 */
export function BrandSplash({ ready }: { ready: boolean }) {
  const { ready: settingsReady } = useSettings();
  const { d } = useI18n();
  const reduced = useMotionReduced();
  const { width } = useWindowDimensions();
  const [visible, setVisible] = useState(true);
  const allReady = ready && settingsReady;

  useEffect(() => {
    if (!allReady) return;
    void SplashScreen.hideAsync();
    const t = setTimeout(() => setVisible(false), reduced ? 200 : HOLD_MS);
    return () => clearTimeout(t);
  }, [allReady, reduced]);

  if (!visible || !allReady) return null;

  return (
    <Animated.View
      exiting={FadeOut.duration(reduced ? 120 : 350)}
      style={styles.root}
      accessibilityLabel={`Paskulitan. ${d.app.loading}`}
    >
      <View style={styles.top} pointerEvents="none">
        <Banderitas width={width} height={70} sag={26} />
      </View>
      <Parol size={150} />
      <Animated.View
        entering={reduced ? undefined : FadeIn.duration(300).delay(120).easing(Easing.out(Easing.cubic))}
        style={styles.words}
      >
        <Animated.View entering={reduced ? undefined : ZoomIn.duration(320).delay(80)}>
          <Txt variant="hero" tone="accent" center>
            Paskulitan
          </Txt>
        </Animated.View>
        <Txt variant="body" tone="muted" center>
          {d.app.tagline}
        </Txt>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.lg,
    zIndex: 100,
  },
  top: { position: 'absolute', top: 36, left: 0 },
  words: { alignItems: 'center', gap: space.xs, marginTop: space.md },
});
