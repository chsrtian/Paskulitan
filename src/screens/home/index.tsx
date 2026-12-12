import { Lights } from '@/illustrations/lights';
import Constants from 'expo-constants';
import {Live} from '@/live/display';
import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { categories, gamesIn, type Category } from '@/catalog/games';
import { Chip } from '@/components/chip';
import { IconButton } from '@/components/icon-button';
import { Txt } from '@/components/txt';
import { Banderitas } from '@/illustrations/banderitas';
import { Season } from '@/illustrations/season';
import { Kanto } from '@/illustrations/kanto';
import { Parol } from '@/illustrations/parol';
import { useI18n } from '@/settings/settings-context';
import { colors, space } from '@/theme';
import { FeaturedRaffle } from './featured-raffle';
import { GameRow } from './game-row';

export function Home() {
  const { d } = useI18n();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [category, setCategory] = useState<Category | 'all'>('all');
  const games = gamesIn(category);
  const compact = width < 380;

  return (
    <View
      style={[
        styles.root,
        { paddingTop: insets.top, paddingBottom: insets.bottom, paddingLeft: insets.left, paddingRight: insets.right },
      ]}
    >
      <Season />
      <ScrollView>
        {/* Hero: the street at night, flags overhead, a parol in the window. */}
        <View style={styles.hero}>
          <View style={styles.flags} pointerEvents="none">
            <Banderitas width={width} height={60} sag={20} />
            <Lights overhead />
          </View>
          <View style={styles.topActions}>
            <Live compact/>
            <IconButton
              icon="account-group"
              accessibilityLabel={d.home.openParty}
              onPress={() => router.push('/party')}
              filled
            />
            <IconButton
              icon="cog"
              accessibilityLabel={d.home.openSettings}
              onPress={() => router.push('/settings')}
              filled
            />
          </View>
          <View style={styles.heroBody}>
            <View style={styles.heroText}>
              <Txt variant="label" display tone="accent">
                {d.home.greeting}
              </Txt>
              <Txt
                variant={compact ? 'display' : 'hero'}
                accessibilityRole="header"
                numberOfLines={1}
                adjustsFontSizeToFit
              >
                Paskulitan
              </Txt>
              <Txt variant="body" tone="muted">
                {d.app.tagline}
              </Txt>
            </View>
            <View style={styles.heroParol} pointerEvents="none">
              <Season glow />
              <Parol size={compact ? 84 : 104} />
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <FeaturedRaffle />
        </View>

        <View style={styles.gamesHeader}>
          <Txt variant="title" accessibilityRole="header">
            {d.home.gamesTitle}
          </Txt>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chips}
          accessibilityRole="tablist"
        >
          <Chip label={d.categories.all} selected={category === 'all'} onPress={() => setCategory('all')} />
          {categories.map((c) => (
            <Chip key={c} label={d.categories[c]} selected={category === c} onPress={() => setCategory(c)} />
          ))}
        </ScrollView>

        <View style={styles.list}>
          {games
            .filter((g) => g.id !== 'raffle')
            .map((g) => (
              <GameRow key={g.id} game={g} />
            ))}
        </View>

        <View style={styles.footer}>
          <Kanto width={width} height={150} />
          <Txt variant="caption" tone="muted" center style={styles.footerText}>
            Christian Roble · v{Constants.expoConfig?.version}
          </Txt>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  hero: { paddingBottom: space.md },
  flags: { position: 'absolute', top: 0, left: 0, right: 0 },
  topActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: space.xs,
    paddingHorizontal: space.md,
    paddingTop: space.xl,
  },
  heroBody: { flexDirection: 'row', alignItems: 'flex-end', paddingHorizontal: space.md, gap: space.xs },
  heroText: { flex: 1, gap: 2 },
  heroParol: { marginBottom: -space.xs },
  section: { paddingHorizontal: space.md, paddingTop: space.sm },
  gamesHeader: { paddingHorizontal: space.md, paddingTop: space.md, paddingBottom: space.sm },
  chips: { paddingHorizontal: space.md, gap: space.xs, paddingBottom: space.sm },
  list: { paddingHorizontal: space.md, paddingTop: space.xs },
  footer: { marginTop: space.xl },
  footerText: { paddingHorizontal: space.lg, paddingVertical: space.md, backgroundColor: colors.backgroundDeep },
});
