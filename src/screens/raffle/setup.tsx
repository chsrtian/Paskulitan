import { router, Stack, useFocusEffect } from 'expo-router';
import { useCallback, useState, useEffect } from 'react';
import { Alert, FlatList, KeyboardAvoidingView, StyleSheet, View } from 'react-native';

import { Button } from '@/components/button';
import { EmptyState } from '@/components/empty-state';
import { NameAdder, NameRow, RenameDialog } from '@/components/name-list-editor';
import { FooterBar } from '@/components/screen';
import { TextField } from '@/components/text-field';
import { useToast } from '@/components/toast';
import { ToggleRow } from '@/components/toggle-row';
import { Txt } from '@/components/txt';
import { useRepositories } from '@/db/open';
import { activeWinnerIds, MIN_ENTRANTS, partitionNewNames, type Entrant } from '@/games/raffle/logic';
import { useRaffle } from '@/games/raffle/raffle-store';
import { playSound } from '@/services/audio';
import { useI18n } from '@/settings/settings-context';
import { colors, space } from '@/theme';

export function RaffleSetup() {
  const { d, f } = useI18n();
  const store = useRaffle();
  const repos = useRepositories();
  const toast = useToast();
  const [prizeDraft, setPrizeDraft] = useState<string | null>(null);
  const [editing, setEditing] = useState<Entrant | null>(null);
  const [prizes, setPrizes] = useState<string[]>([]);
  const [partyNames, setPartyNames] = useState<string[]>([]);

  useFocusEffect(
    useCallback(() => {
      void repos.night.list().then(([p]) => setPrizes(p?.prizes ?? []));
      void repos.party.list().then((m) => setPartyNames(m.map((x) => x.name)));
    }, [repos]),
  );

  const importable = partitionNewNames(
    store.entrants.map((e) => e.name),
    partyNames,
  ).added;
  const winners = activeWinnerIds(store.draws);
  const prize = prizeDraft ?? store.prize;
  const canStart = store.entrants.length >= MIN_ENTRANTS;

  const [notice, notify] = useState<{ text: string }>();
  useEffect(() => {
    if (!notice) return;
    const id = setTimeout(() => notify(undefined), 3200);
    return () => clearTimeout(id);
  }, [notice]);
  const reportAdd = ({ added, duplicates }: { added: string[]; duplicates: string[] }) => {
    if (added.length) playSound('pop');
    const parts = [];
    if (added.length) parts.push(f(d.raffle.added, { count: added.length }));
    if (duplicates.length)
      parts.push(
        f(d.raffle.duplicates, {
          names: duplicates[0] + (duplicates.length > 1 ? ' +' + (duplicates.length - 1) : ''),
        }),
      );
    if (parts.length) notify({ text: parts.join(' ') });
  };

  const commitPrize = () => {
    if (prizeDraft !== null) void store.setPrize(prizeDraft.trim());
  };

  const remove = async (e: Entrant) => {
    const undo = await store.removeEntrant(e.id);
    toast({ message: f(d.raffle.removed, { name: e.name }), actionLabel: d.common.undo, onAction: () => void undo() });
  };

  const header = (
    <View style={styles.header}>
      {prizes.map((x) => (
        <Button
          key={x}
          variant="secondary"
          label={(store.draws.some((r) => !r.clearedAt && r.prize === x) ? '★ ' : '') + x}
          onPress={() => {
            setPrizeDraft(x);
            void store.setPrize(x);
          }}
        />
      ))}
      <TextField
        label={d.raffle.prizeLabel}
        placeholder={d.raffle.prizePlaceholder}
        value={prize}
        onChangeText={setPrizeDraft}
        onEndEditing={commitPrize}
        onBlur={commitPrize}
        returnKeyType="done"
        maxLength={80}
      />
      <NameAdder
        label={d.raffle.addLabel}
        placeholder={d.raffle.addPlaceholder}
        onAdd={async (text) => reportAdd(await store.addNames(text))}
      />
      <Txt variant="caption" bold tone="accent" numberOfLines={1} accessibilityLiveRegion="polite">
        {notice?.text ?? ' '}
      </Txt>
      <View style={styles.entrantsHead}>
        <Txt variant="body" bold accessibilityRole="header">
          {d.raffle.entrantsTitle}
        </Txt>
        <Txt variant="body" tone="accent" bold>
          {f(d.raffle.entrantsCount, { count: store.entrants.length })}
        </Txt>
      </View>
      {importable.length > 0 && (
        <Button
          label={f(d.raffle.importParty, { count: importable.length })}
          icon="account-multiple-plus-outline"
          variant="secondary"
          fullWidth
          onPress={async () => reportAdd(await store.addNames(importable))}
        />
      )}
    </View>
  );

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.root}>
      <Stack.Screen options={{ title: d.games.raffle.name }} />
      <FlatList
        data={store.entrants}
        keyExtractor={(e) => e.id}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={header}
        ListFooterComponent={
          <>
            <ToggleRow
              label={d.raffle.excludeLabel}
              hint={d.raffle.excludeHint}
              value={store.excludePreviousWinners}
              onChange={(v) => void store.setExcludePreviousWinners(v)}
            />
            {!!store.entrants.length && (
              <Button
                label={d.raffle.clearAll}
                variant="ghost"
                onPress={() =>
                  Alert.alert(d.raffle.clearAll, d.raffle.keepHistory, [
                    { text: d.common.cancel },
                    { text: d.common.remove, style: 'destructive', onPress: () => void store.clearAll() },
                  ])
                }
              />
            )}
          </>
        }
        ListEmptyComponent={
          store.ready ? <EmptyState title={d.raffle.emptyTitle} body={d.raffle.emptyBody} /> : undefined
        }
        contentContainerStyle={styles.list}
        renderItem={({ item, index }) => (
          <NameRow
            index={index + 1}
            name={item.name}
            trailingNote={winners.has(item.id) ? `★ ${d.spin.winners}` : undefined}
            editLabel={f(d.raffle.editA11y, { name: item.name })}
            removeLabel={f(d.raffle.removeA11y, { name: item.name })}
            onEdit={() => setEditing(item)}
            onRemove={() => void remove(item)}
          />
        )}
      />
      <FooterBar>
        {!canStart && (
          <Txt variant="caption" tone="muted" center>
            {d.raffle.needMore}
          </Txt>
        )}
        <View style={styles.footerRow}>
          <View style={styles.flex}>
            <Button
              label={f(d.raffle.winnersLink, { count: store.activeWinnerCount })}
              variant="secondary"
              fullWidth
              icon="history"
              onPress={() => router.push('/raffle/history')}
            />
          </View>
        </View>
        <Button
          label={d.raffle.start}
          icon="ferris-wheel"
          size="lg"
          fullWidth
          disabled={!canStart}
          onPress={() => {
            commitPrize();
            router.push('/raffle/spin');
          }}
        />
      </FooterBar>
      <RenameDialog
        initial={editing?.name ?? null}
        title={d.raffle.editTitle}
        onCancel={() => setEditing(null)}
        onSave={async (name) => {
          if (!editing) return null;
          const result = await store.renameEntrant(editing.id, name);
          if (result === 'duplicate') return f(d.raffle.duplicates, { names: name });
          setEditing(null);
          return null;
        }}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  list: { paddingHorizontal: space.md, paddingBottom: space.xl },
  header: { gap: space.xs, paddingTop: space.md, paddingBottom: space.sm },
  entrantsHead: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginTop: space.xs,
  },
  footerRow: { flexDirection: 'row', gap: space.xs },
  flex: { flex: 1 },
});
