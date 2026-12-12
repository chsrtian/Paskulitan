import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/button';
import { Txt } from '@/components/txt';
import { Emblem } from '@/illustrations/emblem';
import { useI18n } from '@/settings/settings-context';
import { depth, palette, radius, space } from '@/theme';

/** The one playable game, presented as a big painted signboard: straight to play in one tap. */
export function FeaturedRaffle() {
  const { d } = useI18n();
  return (
    <View style={styles.wrap}>
      <View style={styles.edge} />
      <View style={styles.board}>
        <View style={styles.top}>
          <View style={styles.text}>
            <Txt variant="label" display style={{ color: palette.parol }}>
              {d.home.featuredLabel}
            </Txt>
            <Txt variant="title" accessibilityRole="header">
              {d.games.raffle.name}
            </Txt>
            <Txt variant="body" style={{ color: palette.capiz }}>
              {d.games.raffle.tagline}
            </Txt>
          </View>
          <Emblem id="raffle" size={96} />
        </View>
        <Button label={d.home.featuredCta} icon="ferris-wheel" size="lg" fullWidth onPress={() => router.push('/raffle')} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingBottom: depth.edge },
  edge: { ...StyleSheet.absoluteFill, top: depth.edge, borderRadius: radius.lg, backgroundColor: palette.siliEdge },
  board: {
    backgroundColor: palette.sili,
    borderRadius: radius.lg,
    padding: space.md,
    gap: space.md,
  },
  top: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  text: { flex: 1, gap: space.xxs },
});
