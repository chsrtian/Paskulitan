import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Stack } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { FlatList, KeyboardAvoidingView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { IconName } from '@/catalog/games';
import { Badge } from '@/components/badge';
import { EmptyState } from '@/components/empty-state';
import { NameAdder, NameRow, RenameDialog } from '@/components/name-list-editor';
import { ScoreDisplay } from '@/components/score-display';
import { useToast } from '@/components/toast';
import { Txt } from '@/components/txt';
import { useRepositories } from '@/db/open';
import { newId } from '@/engine/seed';
import { parseNames, partitionNewNames } from '@/games/raffle/logic';
import type { PartyMember } from '@/party/repository';
import { playSound } from '@/services/audio';
import { useI18n } from '@/settings/settings-context';
import { colors, palette, radius, space } from '@/theme';

export function PartyManager() {
  const { d, f } = useI18n();
  const { party } = useRepositories();
  const toast = useToast();
  const insets = useSafeAreaInsets();
  const [members, setMembers] = useState<PartyMember[]>([]);
  const [ready, setReady] = useState(false);
  const [editing, setEditing] = useState<PartyMember | null>(null);

  const reload = useCallback(async () => {
    setMembers(await party.list());
    setReady(true);
  }, [party]);

  useEffect(() => {
    let alive = true;
    party.list().then((list) => {
      if (!alive) return;
      setMembers(list);
      setReady(true);
    });
    return () => {
      alive = false;
    };
  }, [party]);

  const add = async (input: string) => {
    const { added, duplicates } = partitionNewNames(
      members.map((m) => m.name),
      parseNames(input),
    );
    const now = Date.now();
    await party.add(added.map((name, i) => ({ id: newId('m'), name, createdAt: now + i })));
    await reload();
    if (added.length) playSound('pop');
    if (duplicates.length) toast({ message: f(d.raffle.duplicates, { names: duplicates.join(', ') }), tone: 'warning' });
  };

  const remove = async (m: PartyMember) => {
    await party.remove(m.id);
    await reload();
    toast({
      message: f(d.party.removed, { name: m.name }),
      actionLabel: d.common.undo,
      onAction: async () => {
        await party.add([m]);
        await reload();
      },
    });
  };

  const header = (
    <View style={styles.header}>
      <View style={styles.stats}>
        <ScoreDisplay label={d.party.guestCount} value={members.length} size="lg" />
      </View>
      <Txt variant="title" accessibilityRole="header">
        {d.party.guests}
      </Txt>
      <NameAdder label={d.party.addLabel} placeholder={d.party.addPlaceholder} onAdd={add} />
    </View>
  );

  const coming: { icon: IconName; label: string }[] = [
    { icon: 'account-switch-outline', label: d.party.comingTeams },
    { icon: 'trophy-outline', label: d.party.comingScores },
    { icon: 'gift-outline', label: d.party.comingPrizes },
  ];

  const footer = (
    <View style={styles.coming}>
      <Badge kind="soon" label={d.common.comingSoon} />
      <Txt variant="label" display>
        {d.party.comingTitle}
      </Txt>
      {coming.map((c) => (
        <View key={c.label} style={styles.comingRow}>
          <MaterialCommunityIcons name={c.icon} size={24} color={palette.capizMuted} />
          <Txt variant="body" tone="muted">
            {c.label}
          </Txt>
        </View>
      ))}
      <Txt variant="caption" tone="muted">
        {d.party.comingBody}
      </Txt>
    </View>
  );

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.root}>
      <Stack.Screen options={{ title: d.party.title }} />
      <FlatList
        data={members}
        keyExtractor={(m) => m.id}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={header}
        ListEmptyComponent={ready ? <EmptyState title={d.party.emptyTitle} body={d.party.emptyBody} /> : undefined}
        ListFooterComponent={footer}
        contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + space.xl }]}
        renderItem={({ item, index }) => (
          <NameRow
            index={index + 1}
            name={item.name}
            editLabel={f(d.raffle.editA11y, { name: item.name })}
            removeLabel={f(d.raffle.removeA11y, { name: item.name })}
            onEdit={() => setEditing(item)}
            onRemove={() => void remove(item)}
          />
        )}
      />
      <RenameDialog
        initial={editing?.name ?? null}
        title={d.raffle.editTitle}
        onCancel={() => setEditing(null)}
        onSave={async (name) => {
          if (!editing) return null;
          const others = members.filter((m) => m.id !== editing.id).map((m) => m.name);
          if (partitionNewNames(others, [name]).duplicates.length) return f(d.raffle.duplicates, { names: name });
          await party.rename(editing.id, name);
          await reload();
          setEditing(null);
          return null;
        }}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  list: { paddingHorizontal: space.md },
  header: { gap: space.lg, paddingTop: space.md, paddingBottom: space.sm },
  stats: { flexDirection: 'row' },
  coming: {
    marginTop: space.xl,
    gap: space.sm,
    padding: space.md,
    borderRadius: radius.md,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: palette.parolEdge,
  },
  comingRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
});
