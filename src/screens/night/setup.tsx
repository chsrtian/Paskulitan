import { contestants } from '@/games/night/contestants';
import { Library } from './library';
import { useState } from 'react';
import { Alert, View } from 'react-native';
import { Button } from '@/components/button';
import { Chip } from '@/components/chip';
import { Screen } from '@/components/screen';
import { Txt } from '@/components/txt';
import { GameSign } from '@/components/game-sign';
import { TextField } from '@/components/text-field';
import { findGame } from '@/catalog/games';
import type { Party } from '@/party/night';
import type { PartyMember } from '@/party/repository';
import { parseNames } from '@/games/raffle/logic';
import { banks, categories, local } from '@/games/night/content';
import { options, isMusic, pool, type Config, type Kind } from '@/games/night/logic';
import { useI18n } from '@/settings/settings-context';
import { translate } from '@/i18n/night';

export function PickRow({
  title,
  labels,
  at,
  on,
}: {
  title: string;
  labels: readonly string[];
  at: number;
  on: (i: number) => void;
}) {
  return (
    <View style={{ gap: 6 }}>
      <Txt bold tone="muted" variant="caption">
        {title}
      </Txt>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        {labels.map((label, i) => (
          <Chip key={i} label={label} selected={i === at} onPress={() => on(i)} />
        ))}
      </View>
    </View>
  );
}
export function Setup({
  kind: k,
  guests,
  party,
  start,
  resume,
  previous,
}: {
  kind: Kind;
  guests: PartyMember[];
  party?: Party;
  start: (c: Config) => void;
  resume?: () => void;
  previous?: Config;
}) {
  const { lang, d } = useI18n(),
    t = translate(lang);
  const forced = k === 'gameshow' || k === 'charades',
    personal = ['trip', 'stopdance', 'bayong'].includes(k);
  const [c, set] = useState(() => ({ ...options(k), ...previous }));
  const [mode, select] = useState(
    isMusic(k)
      ? 0
      : forced || (!personal && party?.games.includes(k) && Object.keys(party.groups).length > 0)
        ? 1
        : personal || k === 'bringme'
          ? 2
          : 0,
  );
  const [names, write] = useState(() => guests.map((x) => x.name).join(', '));
  const [teams, rename] = useState(party?.teams.join(', ') ?? 'Parol, Capiz');
  const [count, setCount] = useState('8');
  const [advanced, show] = useState(false);
  const [error, fail] = useState(false);
  const patch = (p: Partial<Config>) => {
    set({ ...c, ...p });
    fail(false);
  };
  const nums = (key: 'rounds' | 'seconds' | 'target', label: string, choices: number[]) => (
    <PickRow
      title={label}
      labels={choices.map(String)}
      at={choices.indexOf(c[key])}
      on={(i) => patch({ [key]: choices[i] })}
    />
  );
  const toggle = (key: 'music' | 'rapid' | 'moves', label: string) => (
    <PickRow
      title={label}
      labels={key === 'rapid' ? [t('single'), t('rapid')] : [t('off'), t('on')]}
      at={Number(c[key])}
      on={(i) => patch({ [key]: !!i })}
    />
  );
  const cats = k === 'bayong' || k === 'trip' ? [] : [...new Set(banks[k].map((x) => x.category))];
  const themed = k === 'bayong',
    competitive = ['charades', 'henyo', 'trivia'].includes(k);
  const [first, choose]=useState(0);
  const roster=contestants(names,first);
  const short=c.prizes.filter(x=>x.trim()).length<c.rounds+2;
  const reason=roster.error?t(roster.error):short?t('needGift')+' '+(c.rounds+2):'';
  const go = () => {
    let players = mode === 0 ? ['★'] : parseNames(mode === 1 ? teams : names);
    if (k === 'trip' && mode === 0)
      players = Array.from({ length: Math.min(100, Number(count) || 0) }, (_, i) => t('player') + ' ' + (i + 1));
    if(themed){ if(reason){fail(true);return;} players=roster.players; }
    if (!isMusic(k) && !players.length && mode !== 1) players = ['A', 'B'];
    const ids = players.map((x) =>
      mode === 1
        ? !party || party.teams.indexOf(x) === -1
          ? ''
          : 'team' + party?.teams.indexOf(x)
        : (guests.find((g) => g.name === x)?.id ?? ''),
    );
    const settings = {
      ...c,
      prizes: themed ? c.prizes.map((x) => x.trim()).filter(Boolean) : [],
      free: k === 'stopdance' && mode === 0,
      names: players,
      colors: mode === 1 && party ? party.colors : c.colors,
      team: mode === 1,
      ids: mode !== 0 && ids.every(Boolean) ? ids : [],
      party: party?.id ?? 'home',
    };
    if (
      ((mode === 1 || k === 'trip' || (k === 'stopdance' && mode !== 0)) && players.length < 2) ||
      (k === 'gameshow' && players.length !== 2) ||
      (!themed && k !== 'trip' && !pool(c).length) ||
      players.length !== new Set(players.map((n) => n.toLowerCase())).size ||
      (themed && settings.prizes.length < c.rounds + 2)
    ) {
      fail(true);
      return;
    }
    const play = () => start(settings);
    if (resume)
      Alert.alert(t('reset'), t('replace'), [{ text: d.common.cancel }, { text: d.common.done, onPress: play }]);
    else play();
  };
  const allow = ['henyo', 'trivia', 'bringme'].includes(k);
  return (
    <Screen
      footer={
        <>
          {error && <Txt tone="danger">{themed?reason:t('invalid')}</Txt>}
          {resume && <Button fullWidth label={t('resume')} onPress={resume} />}
          <Button fullWidth size="lg" label={resume ? t('start') : d.detail.play} onPress={go} />
        </>
      }
    >
      <View style={{ flexDirection: 'row', gap: 14, alignItems: 'center' }}>
        <GameSign game={findGame(k)!} size={76} />
        <Txt style={{ flex: 1 }} variant="title" tone="accent">
          {d.games[k].tagline}
        </Txt>
      </View>
      <Txt>{t(k)}</Txt>
      {k === 'stopdance' && (
        <PickRow
          title={t('choose')}
          labels={[t('free'), t('elimination')]}
          at={mode === 0 ? 0 : 1}
          on={(i) => select(i * 2)}
        />
      )}
      {k === 'trip' && (
        <>
          <PickRow
            title={t('choose')}
            labels={[t('quick'), t('people')]}
            at={mode === 0 ? 0 : 1}
            on={(i) => select(i * 2)}
          />
          {mode === 0 && (
            <TextField
              label={t('people')}
              value={count}
              keyboardType="number-pad"
              maxLength={3}
              onChangeText={(v) => setCount(v.replace(/[^0-9]/g, ''))}
            />
          )}
          <Txt center variant="title" tone="accent">
            {t('chairs')} · {Math.max(0, (mode === 0 ? Math.min(100, Number(count)) : parseNames(names).length) - 1)}
          </Txt>
        </>
      )}
      {allow && <PickRow title={t('choose')} labels={[t('quick'), t('teams'), t('people')]} at={mode} on={select} />}
      {mode !== 0 && (
        <TextField
          label={(mode === 1 ? t('teams') : t('people')) + ' · ' + t('names')}
          multiline
          value={mode === 1 ? teams : names}
          placeholder={themed ? 'Ana, Ben, Cora' : 'A, B'}
          onChangeText={mode === 1 ? rename : v=>{write(v);choose(0);fail(false)}}
        />
      )}
      {mode === 1 &&
        party &&
        party.teams.join(', ') === teams &&
        party.teams.map((name, i) => (
          <Txt key={i} tone="muted" variant="caption">
            {name} ·{' '}
            {guests
              .filter((x) => party.groups[x.id] === i)
              .map((x) => x.name)
              .join(', ')}
          </Txt>
        ))}
      {themed ? (
        <>
          <Txt tone={roster.error && (names || error)?'danger':'accent'}>{roster.error && (names || error)?t(roster.error):t('people')+' · '+roster.players.length}</Txt>
          {!roster.error && roster.players.length>1 && <PickRow title={t('firstUp')} labels={parseNames(names)} at={first} on={choose}/>}
          {!c.prizes.some(x=>x.trim()) && <Button variant="secondary" label={t('exampleGifts')} onPress={()=>patch({prizes:t('sample').split(','),rounds:Math.min(3,Math.max(1,roster.players.length))})}/>}
          <TextField
            label={t('giftList')}
            multiline
            style={{ minHeight: 110 }}
            value={c.prizes.join('\n')}
            onChangeText={(v) => patch({ prizes: v.split('\n'), rounds: 1 })}
          />
          {short && <Txt tone={error?'danger':'muted'}>{t('needGift')} {c.rounds+2}</Txt>}
          {!!party?.prizes.length && (
            <Button
              variant="secondary"
              label={t('prizes')}
              onPress={() => patch({ prizes: party.prizes, rounds: 1 })}
            />
          )}
          {nums(
            'rounds',
            t('rounds'),
            Array.from({ length: Math.max(1, c.prizes.filter((x) => x.trim()).length - 2) }, (_, i) => i + 1),
          )}
          <PickRow
            title={t('bargain')}
            labels={[t('simple'), t('offer')]}
            at={Number(c.bargain)}
            on={(i) => patch({ bargain: !!i })}
          />
          {c.bargain && <TextField label={t('offer')} value={c.offer} onChangeText={(offer) => patch({ offer })} />}
        </>
      ) : (
        <>
          {k === 'henyo' && toggle('rapid', d.games.henyo.name)}
          {!isMusic(k) &&
            k !== 'gameshow' &&
            nums('rounds', t('rounds') + (competitive ? ' · ' + t('amount') : ''), [1, 2, 3, 5, 10])}
          {k === 'gameshow' && nums('target', t('target'), [50, 100, 150, 200])}
          {isMusic(k) && (
            <>
              <Library c={c} patch={patch} />
              {k === 'stopdance' && toggle('moves', t('moves'))}
            </>
          )}
          {(competitive || k === 'bringme') &&
            nums('seconds', t('seconds'), k === 'trivia' ? [0, 10, 20, 30, 60] : k==='henyo'?[10,15,30,60,90,120]:[15, 30, 60, 90, 120])}
          {k === 'trivia' && toggle('music', t('track'))}
          {cats.length > 1 && (
            <>
              <Button
                variant="secondary"
                label={t('category') + ' · ' + pool(c).length}
                onPress={() => show(!advanced)}
              />
              {advanced && (
                <>
                  <PickRow
                    title={t('category')}
                    labels={[t('mixed'), ...cats.map((x) => local(categories[x as keyof typeof categories])[lang])]}
                    at={cats.indexOf(c.category) + 1}
                    on={(i) => patch({ category: cats[i - 1] ?? '', level: 0 })}
                  />
                  {k !== 'gameshow' && (
                    <PickRow
                      title={t('level')}
                      labels={[t('mixed'), t('easy'), t('mid'), t('hard')]}
                      at={c.level}
                      on={(level) => patch({ level })}
                    />
                  )}
                </>
              )}
            </>
          )}
        </>
      )}
    </Screen>
  );
}
