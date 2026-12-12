import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import type { CatalogEntry } from '@/catalog/games';
import { Badge } from '@/components/badge';
import { GameSign } from '@/components/game-sign';
import { Txt } from '@/components/txt';
import { useI18n } from '@/settings/settings-context';
import { palette, space } from '@/theme';

export function GameRow({ game }: { game: CatalogEntry }) {
  const { d } = useI18n();
  const copy = d.games[game.id];
  const badge =
    game.status === 'playable'
      ? { kind: 'playable' as const, label: d.common.playable }
      : game.status === 'foundation'
        ? { kind: 'soon' as const, label: d.common.foundation }
        : { kind: 'preview' as const, label: d.common.preview };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${copy.name}. ${copy.tagline}. ${badge.label}`}
      accessibilityHint={d.home.rowHint}
      onPress={() => game.route ? router.push(game.route) : router.push({ pathname: '/games/[id]', params: { id: game.id } })}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <GameSign game={game} size={56} />
      <View style={styles.text}>
        <Txt variant="label" display numberOfLines={1}>
          {copy.name}
        </Txt>
        <Txt variant="caption" tone="muted" numberOfLines={2}>
          {copy.tagline}
        </Txt>
        <Badge kind={badge.kind} label={badge.label} />
      </View>
      <MaterialCommunityIcons name="chevron-right" size={26} color={palette.capizMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    paddingVertical: space.sm,
    paddingHorizontal: space.xs,
    minHeight: 88,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: palette.hairline,
    borderRadius: 4,
  },
  pressed: { backgroundColor: palette.gabiRaised },
  text: { flex: 1, gap: 3 },
});
