import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { router, Stack } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Night } from './night';
import { findGame } from '@/catalog/games';
import { Badge } from '@/components/badge';
import { Button } from '@/components/button';
import { GameSign } from '@/components/game-sign';
import { Screen } from '@/components/screen';
import { Txt } from '@/components/txt';
import { useI18n } from '@/settings/settings-context';
import { palette, radius, space } from '@/theme';

export function GameDetail({ id }: { id: string }) {
  const { d, f } = useI18n();
  const game = findGame(id);
  if (!game) {
    return (
      <Screen>
        <Txt variant="title">{d.detail.backToGames}</Txt>
        <Button label={d.common.back} onPress={() => router.back()} />
      </Screen>
    );
  }
  if (game.id !== 'party' && game.id !== 'raffle') return <Night key={game.id} kind={game.id} />;
  const copy = d.games[game.id];
  const players = game.maxPlayers
    ? f(d.common.playersRange, { min: game.minPlayers, max: game.maxPlayers })
    : f(d.common.playersMin, { min: game.minPlayers });
  const isPreview = game.status === 'preview';

  const footer = isPreview ? (
    <Button label={d.detail.backToGames} variant="secondary" size="lg" fullWidth onPress={() => router.back()} />
  ) : (
    <Button
      label={game.id === 'party' ? d.detail.openParty : d.detail.play}
      icon={game.icon}
      size="lg"
      fullWidth
      onPress={() => game.route && router.replace(game.route)}
    />
  );

  return (
    <Screen footer={footer}>
      <Stack.Screen options={{ title: copy.name }} />
      <View style={styles.head}>
        <GameSign game={game} size={88} />
        <View style={styles.headText}>
          <Txt variant="caption" tone="accent" bold>
            {d.categories[game.category].toUpperCase()}
          </Txt>
          <Txt variant="title" accessibilityRole="header">
            {copy.name}
          </Txt>
          <View style={styles.meta}>
            <MaterialCommunityIcons name="account-group-outline" size={18} color={palette.capizMuted} />
            <Txt variant="caption" tone="muted">
              {players}
            </Txt>
          </View>
        </View>
      </View>

      <Txt variant="label" display tone="accent">
        {copy.tagline}
      </Txt>
      <Txt variant="body">{copy.about}</Txt>

      {isPreview && (
        <View style={styles.preview} accessible accessibilityRole="text">
          <Badge kind="preview" label={d.common.preview} />
          <Txt variant="label" display>
            {d.detail.previewTitle}
          </Txt>
          <Txt variant="body" tone="muted">
            {d.detail.previewBody}
          </Txt>
        </View>
      )}

      <View style={styles.steps}>
        <Txt variant="label" display accessibilityRole="header">
          {d.detail.howToPlay}
        </Txt>
        {copy.steps.map((step, i) => (
          <View key={i} style={styles.step}>
            <View style={styles.stepNum}>
              <Txt variant="label" display style={{ color: palette.tinta }}>
                {i + 1}
              </Txt>
            </View>
            <Txt variant="body" style={styles.stepText}>
              {step}
            </Txt>
          </View>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  headText: { flex: 1, gap: 2 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: space.xxs },
  preview: {
    gap: space.xs,
    padding: space.md,
    borderRadius: radius.md,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: palette.capizMuted,
  },
  steps: { gap: space.sm },
  step: { flexDirection: 'row', gap: space.sm, alignItems: 'flex-start' },
  stepNum: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: palette.parol,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepText: { flex: 1, paddingTop: 4 },
});
