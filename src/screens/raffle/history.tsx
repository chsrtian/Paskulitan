import { Stack } from 'expo-router';
import { FlatList, StyleSheet, View } from 'react-native';

import { Button } from '@/components/button';
import { EmptyState } from '@/components/empty-state';
import { FooterBar } from '@/components/screen';
import { useToast } from '@/components/toast';
import { Txt } from '@/components/txt';
import type { Draw } from '@/games/raffle/logic';
import { useRaffle } from '@/games/raffle/raffle-store';
import { useI18n } from '@/settings/settings-context';
import { colors, palette, radius, space } from '@/theme';

type Row = { kind: 'header'; key: string; title: string } | { kind: 'draw'; key: string; draw: Draw; n: number };

function timeOf(ms: number): string {
  const dt = new Date(ms);
  return `${String(dt.getHours()).padStart(2, '0')}:${String(dt.getMinutes()).padStart(2, '0')}`;
}

export function RaffleHistory() {
  const { d, f } = useI18n();
  const store = useRaffle();
  const toast = useToast();

  const current = store.draws.filter((x) => x.clearedAt === null);
  const past = store.draws.filter((x) => x.clearedAt !== null);
  const rows: Row[] = [];
  if (current.length) {
    rows.push({ kind: 'header', key: 'h-current', title: d.history.currentRound });
    current.forEach((draw, i) => rows.push({ kind: 'draw', key: draw.id, draw, n: current.length - i }));
  }
  if (past.length) {
    rows.push({ kind: 'header', key: 'h-past', title: d.history.pastRounds });
    past.forEach((draw, i) => rows.push({ kind: 'draw', key: draw.id, draw, n: past.length - i }));
  }

  const newRound = async () => {
    const undo = await store.startNewRound();
    toast({ message: d.history.newRoundDone, actionLabel: d.common.undo, onAction: () => void undo() });
  };

  return (
    <View style={styles.root}>
      <Stack.Screen options={{ title: d.history.title }} />
      <FlatList
        data={rows}
        keyExtractor={(r) => r.key}
        contentContainerStyle={styles.list}
        ListEmptyComponent={store.ready ? <EmptyState title={d.history.title} body={d.history.empty} /> : undefined}
        renderItem={({ item }) =>
          item.kind === 'header' ? (
            <Txt variant="label" display tone="accent" style={styles.header} accessibilityRole="header">
              {item.title}
            </Txt>
          ) : (
            <View style={[styles.row, item.draw.clearedAt !== null && styles.past]}>
              <View style={styles.num}>
                <Txt variant="caption" bold style={{ color: palette.tinta }}>
                  {f(d.history.drawNumber, { n: item.n })}
                </Txt>
              </View>
              <View style={styles.flex}>
                <Txt variant="label" bold numberOfLines={2}>
                  {item.draw.entrantName}
                </Txt>
                <Txt variant="caption" tone="muted" numberOfLines={2}>
                  {item.draw.prize}
                </Txt>
              </View>
              <Txt variant="caption" tone="muted" style={styles.time}>
                {timeOf(item.draw.drawnAt)}
              </Txt>
            </View>
          )
        }
      />
      {current.length > 0 && (
        <FooterBar>
          <Button label={d.history.newRound} icon="refresh" variant="secondary" size="lg" fullWidth onPress={newRound} />
        </FooterBar>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  list: { padding: space.md, gap: space.xs },
  header: { marginTop: space.md, marginBottom: space.xxs },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    padding: space.sm,
    borderRadius: radius.md,
    backgroundColor: palette.gabiRaised,
  },
  past: { opacity: 0.7 },
  num: {
    minWidth: 44,
    height: 32,
    borderRadius: radius.pill,
    backgroundColor: palette.parol,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.xs,
  },
  flex: { flex: 1 },
  time: { fontVariant: ['tabular-nums'] },
});
