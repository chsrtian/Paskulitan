import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import type { CatalogEntry } from '@/catalog/games';

import { GameSign } from '@/components/game-sign';
import { Txt } from '@/components/txt';
import { useI18n } from '@/settings/settings-context';
import { palette, space } from '@/theme';

export function GameRow({ game }: { game: CatalogEntry }) {
  const { d } = useI18n();
  const copy = d.games[game.id];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${copy.name}. ${copy.tagline}`}
      accessibilityHint={d.home.rowHint}
      onPress={() =>
        game.route ? router.push(game.route) : router.push({ pathname: '/games/[id]', params: { id: game.id } })
      }
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <GameSign game={game} size={48} />
      <View style={styles.text}>
        <Txt variant="label" display>
          {copy.name}
        </Txt>
        <Txt variant="caption" tone="muted">
          {copy.tagline}
        </Txt>
      </View>
      <MaterialCommunityIcons name="chevron-right" size={26} color={palette.capizMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    paddingVertical: space.sm,
    paddingHorizontal: space.xs,
    minHeight: 74,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: palette.hairline,
    borderRadius: 4,
  },
  pressed: { backgroundColor: palette.gabiRaised },
  text: { flex: 1, gap: 3 },
});
