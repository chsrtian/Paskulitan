import {Live,usePublicPage} from '@/live/display';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { Alert, View } from 'react-native';
import { Button } from '@/components/button';
import { TextField } from '@/components/text-field';
import { Txt } from '@/components/txt';
import { Chip } from '@/components/chip';
import { catalog, signTones } from '@/catalog/games';
import { freshSeed, newId } from '@/engine/seed';
import { useRepositories } from '@/db/open';
import { useI18n } from '@/settings/settings-context';
import { translate } from '@/i18n/night';
import { newParty, table, assign, type Party, type Summary } from '@/party/night';
import type { PartyMember } from '@/party/repository';
import type { Draw } from '@/games/raffle/logic';
import { PickRow } from './setup';

const tones = ['parol', 'sili', 'dahon', 'capiz'] as const;
export function Host({ members, reload }: { members: PartyMember[]; reload: () => Promise<void> }) {
  const { night, raffle } = useRepositories(),
    { d, lang } = useI18n(),
    t = translate(lang);
  const [list, set] = useState<Party[]>([]),
    [results, history] = useState<Summary[]>([]),
    [draws, winners] = useState<Draw[]>([]);
  const [panel, tab] = useState(0),
    [prize, type] = useState(''),
    [error, fail] = useState(false);
  const [detail, expand] = useState(-1);
  const queue = useRef(Promise.resolve());
  useFocusEffect(
    useCallback(() => {
      let on = true;
      void queue.current
        .then(() => night.list())
        .then(async (items) => {
          if (!items.length) {
            items = [newParty('home')];
            await night.save(items);
          }
          const h = await night.history(items[0].id),
            r = await raffle.listDraws();
          if (on) {
            set(items);
            history(h);
            winners(r);
          }
        })
        .catch(() => fail(true));
      return () => {
        on = false;
      };
    }, [night, raffle]),
  );
  const p = list[0];
  usePublicPage({kind:'party',title:d.games.party.name,question:p?.title,
    scores:[...table(results,true),...table(results,false)].map(x=>({name:x.name,score:x.points})),
    lines:results.filter(x=>x.phase==='final'&&!x.archived && x.kind!=='monito'&&x.kind!=='bingo').slice(0,4).map(x=>d.games[x.kind].name+' · '+x.scores.join(' – '))});
  if (!p) return error ? <Txt>{t('error')}</Txt> : null;
  const save = (items: Party[]) => {
    set(items);
    queue.current = queue.current
      .then(() => night.save(items))
      .then(() => fail(false))
      .catch(() => fail(true));
  };
  const edit = (patch: Partial<Party>) => save([{ ...p, ...patch }, ...list.slice(1)]);
  const activate = async (items: Party[]) => {
    history(await night.history(items[0].id));
    save(items);
    await queue.current;
    await reload();
    winners(await raffle.listDraws());
    expand(-1);
    type('');
    tab(0);
  };
  const items = catalog.filter((g) => g.id !== 'party').map((g) => g.id);
  const toggled = (id: string) =>
    edit({ games: p.games.includes(id) ? p.games.filter((x) => x !== id) : [...p.games, id] });
  const choose = (id: string) => {
    const g = catalog.find((x) => x.id === id)!;
    router.push(g.route ?? { pathname: '/games/[id]', params: { id } });
  };
  const names = members.map((m) => m.id);
  const teams = p.teams,
    groups = p.groups;
  const tabs = [t('plan'), t('teams'), t('prizes'), t('results'), t('history')];
  return (
    <View style={{ gap: 12 }}>
      <Txt variant="title" tone="accent">
        {p.title}
      </Txt>
      <Live/>
      {error && <Txt tone="danger">{t('error')}</Txt>}
      <PickRow title={d.party.title} labels={tabs} at={panel} on={tab} />
      {panel === 0 && (
        <>
          <TextField label={d.party.title} value={p.title} onChangeText={(title) => edit({ title })} maxLength={60} />
          <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
            {items.map((id) => (
              <Chip key={id} label={d.games[id].name} selected={p.games.includes(id)} onPress={() => toggled(id)} />
            ))}
          </View>
          {items
            .filter(
              (id) => p.games.includes(id) || results.some((r) => !r.archived && r.kind === id && r.phase !== 'final'),
            )
            .map((id) => (
              <Button
                fullWidth
                key={id}
                label={
                  (results.some((r) => !r.archived && r.kind === id && r.phase !== 'final')
                    ? t('resume') + ' · '
                    : '') + d.games[id].name
                }
                onPress={() => choose(id)}
              />
            ))}
        </>
      )}
      {panel === 1 && (
        <>
          <Button label={t('random')} onPress={() => edit({ groups: assign(names, 2, freshSeed()) })} />
          {teams.map((team, i) => (
            <View
              key={i}
              style={{ borderLeftWidth: 6, borderColor: signTones[p.colors[i]].face, paddingLeft: 10, gap: 8 }}
            >
              <TextField
                label={t('teams') + ' ' + (i + 1)}
                value={team}
                maxLength={32}
                onChangeText={(v) => edit({ teams: teams.map((x, j) => (j === i ? v : x)) })}
              />
              <PickRow
                title={t('choose')}
                labels={['🟡', '🔴', '🟢', '⚪']}
                at={tones.indexOf(p.colors[i])}
                on={(v) => edit({ colors: p.colors.map((x, j) => (j === i ? tones[v] : x)) })}
              />
              <Txt>
                {members
                  .filter((m) => groups[m.id] === i)
                  .map((m) => m.name)
                  .join(' · ')}
              </Txt>
            </View>
          ))}
          {members.map((m) => (
            <PickRow
              key={m.id}
              title={m.name}
              labels={teams}
              at={groups[m.id] ?? -1}
              on={(v) => edit({ groups: { ...groups, [m.id]: v } })}
            />
          ))}
        </>
      )}
      {panel === 2 && (
        <>
          <TextField label={d.raffle.prizeLabel} value={prize} onChangeText={type} />
          <Button
            label={d.common.add}
            disabled={!prize.trim() || p.prizes.includes(prize.trim())}
            onPress={() => {
              edit({ prizes: [...p.prizes, prize.trim()] });
              type('');
            }}
          />
          {p.prizes.map((x) => {
            const draw = draws.find((v) => v.prize === x && !v.clearedAt);
            return (
              <View key={x}>
                <Txt>
                  {x} · {draw ? '★ ' + draw.entrantName : '○'}
                </Txt>
                <Button
                  variant="ghost"
                  label={d.common.remove}
                  onPress={() =>
                    Alert.alert(d.common.remove, x, [
                      { text: d.common.cancel },
                      { text: d.common.remove, onPress: () => edit({ prizes: p.prizes.filter((z) => z !== x) }) },
                    ])
                  }
                />
              </View>
            );
          })}
          <Button label={d.games.raffle.name} onPress={() => choose('raffle')} />
        </>
      )}
      {panel === 3 && (
        <>
          <Txt>{t('points')}</Txt>
          {[true, false].map((team) => (
            <View key={String(team)}>
              <Txt tone="accent" variant="title">
                {t(team ? 'teams' : 'people')}
              </Txt>
              {table(results, team).map((x, i) => (
                <Txt key={i} bold>
                  {x.name} · {x.points}
                </Txt>
              ))}
            </View>
          ))}
          <Txt tone="accent">
            {t('history')} · {t('summary')}
          </Txt>
          {results.map((x, i) => (
            <View key={i}>
              <Button
                variant="secondary"
                fullWidth
                label={d.games[x.kind].name + ' · ' + (x.roundsPlayed?.length ?? 0) + ' ' + t('turn')}
                onPress={() => expand(detail === i ? -1 : i)}
              />
              <Txt>
                {d.games[x.kind].name} · {x.archived ? t('archive') : x.phase === 'final' ? t('final') : t('resume')} ·{' '}
                {x.names.map((name, j) => name + ' ' + x.scores[j]).join(' / ')}
              </Txt>
              {x.outcomes?.map((o, j) => (
                <Txt key={j}>
                  {o.name} · {o.gift}
                </Txt>
              ))}
              {detail === i &&
                x.roundsPlayed?.map((round, j) => (
                  <Txt key={j} variant="caption" tone="muted">
                    {t('turn')} {round.turn + 1} ·{' '}
                    {round.scores.map((score, index) => x.names[index] + ' ' + score).join(' · ')}
                  </Txt>
                ))}
            </View>
          ))}
          {draws
            .filter((x) => p.prizes.includes(x.prize))
            .map((x) => (
              <Txt key={x.id}>
                ★ {x.prize} · {x.entrantName}
              </Txt>
            ))}
        </>
      )}
      {panel === 4 && (
        <>
          <Button label={t('addParty')} onPress={() => activate([newParty(newId('party')), ...list])} />
          {list.map((x, i) => (
            <Button
              key={x.id}
              label={x.title + ' · ' + new Date(x.since).toLocaleDateString()}
              variant={i ? 'secondary' : 'primary'}
              onPress={() => activate([x, ...list.filter((y) => x.id !== y.id)])}
            />
          ))}
        </>
      )}
    </View>
  );
}
