import {project} from '@/live/project';
import {Live,usePublicPage,useLiveSession} from '@/live/display';
import { bundled, resolveSong } from '@/services/library';
import { useEffect, useState, type ReactNode } from 'react';
import { AccessibilityInfo, View, useWindowDimensions, StyleSheet, Pressable } from 'react-native';
import Animated, {
  FadeIn,
  ZoomIn,
  withRepeat,
  withTiming,
  useSharedValue,
  useAnimatedStyle,
  cancelAnimation,
} from 'react-native-reanimated';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';
import { palette as p, radius, space } from '@/theme';
import { Button } from '@/components/button';
import { Confetti } from '@/components/confetti';
import { Screen } from '@/components/screen';
import { Txt } from '@/components/txt';
import { NightStage } from '@/illustrations/night-stage';
import { Parol } from '@/illustrations/parol';
import { GameSign } from '@/components/game-sign';
import { findGame, signTones } from '@/catalog/games';
import { useI18n, useMotionReduced } from '@/settings/settings-context';
import { translate } from '@/i18n/night';
import { banks } from '@/games/night/content';
import { isMusic, current, type Action, type Run } from '@/games/night/logic';
import { Chairs } from '@/illustrations/party';
import { PrizeStage } from './bayong';

type Props = {
  modalVisible?: (open: boolean) => void;
  muted?: boolean;
  festive?: boolean;
  s: Run;
  now: number;
  send: (type: Action['type'], i?: number, text?: string) => void;
  exit: () => void;
  reset: () => void;
};
const css = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  center: { alignItems: 'center', justifyContent: 'center', gap: space.sm },
  face: {
    borderRadius: radius.lg,
    padding: space.md,
    gap: space.sm,
    borderBottomWidth: 6,
    borderColor: p.gabiDeep,
    justifyContent: 'center',
  },
  bulb: { width: 9, height: 9, borderRadius: 5, backgroundColor: p.parol },
  line: { flexDirection: 'row', justifyContent: 'space-evenly', paddingVertical: space.xs },
});
function Entrance({ children, delay = 0, zoom = true }: { children: ReactNode; delay?: number; zoom?: boolean }) {
  const reduced = useMotionReduced();
  return (
    <Animated.View
      entering={
        reduced
          ? undefined
          : zoom
            ? ZoomIn.duration(340).delay(delay).springify().damping(15)
            : FadeIn.duration(180).delay(delay)
      }
    >
      {children}
    </Animated.View>
  );
}
function Bulbs() {
  return (
    <View style={css.line}>
      {Array.from({ length: 12 }, (_, i) => (
        <View key={i} style={[css.bulb, { backgroundColor: [p.parol, p.capiz, p.siliLight][i % 3] }]} />
      ))}
    </View>
  );
}
function Pulse({ track }: { track: number }) {
  const a = useSharedValue(1),
    reduced = useMotionReduced();
  useEffect(() => {
    if (!reduced) a.set(withRepeat(withTiming(1.16, { duration: 30000 / (track || 120) }), -1, true));
    return () => cancelAnimation(a);
  }, [a, track, reduced]);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: a.get() }] }));
  return (
    <Animated.View style={[css.center, style]}>
      <Parol size={100} />
    </Animated.View>
  );
}
function Secret({ word, compact = false }: { word: string; compact?: boolean }) {
  const { lang } = useI18n(),
    t = translate(lang);
  return (
    <>
      <View importantForAccessibility="no-hide-descendants">
        <Txt
          variant="hero"
          numberOfLines={compact ? 2 : 4}
          adjustsFontSizeToFit
          center
          style={{ color: p.tinta, ...(compact ? { fontSize: 56, lineHeight: 60 } : {}) }}
        >
          {word}
        </Txt>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('read')}
        style={{ minHeight: 48, justifyContent: 'center', alignSelf: 'center', minWidth: 48, alignItems: 'center' }}
        onPress={() => AccessibilityInfo.announceForAccessibility(word)}
      >
        <Icon name="ear-hearing" color={p.tinta} size={24} />
      </Pressable>
    </>
  );
}
function Scores({ s, active, send }: { s: Run; active: number; send?: Props['send'] }) {
  const { lang } = useI18n(),
    t = translate(lang);
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      {s.names.map((name, i) => {
        const tone = signTones[s.colors[i] ?? (i % 2 ? 'dahon' : 'sili')],
          selected = active === i;
        const plus = s.event === 'score.increase' ? s.awards.at(-1)?.points : s.event === 'answer.correct' ? 1 : 0;
        return (
          <Pressable
            key={i}
            accessibilityRole={send ? 'button' : 'text'}
            accessibilityState={{ selected }}
            disabled={!send || s.phase !== 'playing'}
            onPress={() => send?.('select', i)}
            style={({ pressed }) => ({
              flexGrow: 1,
              flexBasis: '46%',
              padding: 6,
              opacity: pressed ? 0.75 : 1,
              borderRadius: 12,
              backgroundColor: tone.face,
              borderWidth: 3,
              borderColor: selected ? p.parol : p.gabiDeep,
            })}
          >
            <Txt center bold style={{ color: tone.ink }}>
              {name}
            </Txt>
            <Entrance key={s.scores[i]} zoom>
              <Txt center variant="display" style={{ color: tone.ink, fontVariant: ['tabular-nums'] }}>
                {s.scores[i]}
              </Txt>
            </Entrance>
            {active >= 0 && (
              <Txt center bold variant="caption" style={{ color: tone.ink }}>
                {selected ? '▶ ' + t('answering') + (plus ? ' +' + plus : '') : ' '}
              </Txt>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}
function Board({ s, send }: Pick<Props, 's' | 'send'>) {
  const [host, show] = useState(false);
  const { lang } = useI18n(),
    t = translate(lang),
    card = current(s)!,
    review = s.phase === 'review';
  return (
    <View style={{ gap: 6 }}>
      <Txt variant="label" bold center>
        {card.text[lang]}
      </Txt>
      {s.chosen < 0 && (
        <Txt center bold tone="accent">
          {t('buzz')}
        </Txt>
      )}
      {!review && (
        <Button
          fullWidth
          disabled={s.chosen < 0}
          label={host ? t('hide') : t('host')}
          variant="secondary"
          onPress={() => show(!host)}
        />
      )}
      {card.answers.map((a, i) => {
        const on = s.revealed.includes(i),
          visible = on || host;
        return (
          <Entrance key={i + String(on)} zoom={on}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={host && !on ? t('host') + ' ' + (i + 1) : undefined}
              onAccessibilityAction={(e) => {
                if (host && e.nativeEvent.actionName === 'read') AccessibilityInfo.announceForAccessibility(a[lang]);
              }}
              accessibilityActions={host && !on ? [{ name: 'read', label: t('read') }] : []}
              disabled={!host || on || review}
              onPress={() => {
                show(false);
                send('hit', i);
              }}
              style={[
                css.row,
                {
                  minHeight: 54,
                  backgroundColor: on ? p.dahon : p.gabiRaised,
                  padding: 10,
                  borderWidth: 1,
                  borderColor: on ? p.capiz : p.parolEdge,
                  borderRadius: 12,
                },
              ]}
            >
              <Txt tone={on ? 'default' : 'accent'} bold>
                {i + 1}
              </Txt>
              <Txt center style={{ flex: 1 }} bold>
                {visible ? a[lang] : '◆ ◆ ◆'}
              </Txt>
              <Txt bold>{visible ? card.points[i] : '?'}</Txt>
            </Pressable>
          </Entrance>
        );
      })}
    </View>
  );
}
export function Stage({ s, send, now, exit, reset, muted, modalVisible, festive = true }: Props) {
  const { d, lang } = useI18n(),
    t = translate(lang),
    k = s.kind;
  const { width, height } = useWindowDimensions(),
    reduced = useMotionReduced();
  const side = s.turn % s.names.length,
    active = k === 'gameshow' ? s.chosen : side;
  const card = current(s),
    word = card?.text[lang] ?? '',
    seconds = Math.max(0, Math.ceil((s.end - now) / 1000));
  const ready = s.phase === 'ready',
    count = s.phase === 'count',
    review = s.phase === 'review',
    final = s.phase === 'final',
    gift = k === 'bayong',
    trip = k === 'trip',
    dance = isMusic(k),
    freeze = s.phase === 'freeze',
    acting = k === 'charades' || k === 'henyo';
  const [finishRevision, askFinish] = useState<number>();
  const session=useLiveSession();
  const [reveal,expose]=useState('');
  const token=session?session.secret+'-'+s.revision:'';
  const shown=!!token && reveal===token;
  usePublicPage({...project(s,lang,shown),title:d.games[k].name});
  const top = Math.max(...s.scores),
    winners = s.names.filter((_, i) => s.scores[i] === top);
  const scores = s.names.map((name, i) => ({ name, score: s.scores[i] })).sort((a, b) => b.score - a.score);
  const status =
    s.event === 'answer.incorrect'
      ? t('miss')
      : s.event === 'answer.correct'
        ? t('hit')
        : s.event === 'answer.pass'
          ? t('pass')
          : s.event === 'round.complete'
            ? t('time')
            : s.event === 'show.strike'
              ? '✕'
              : s.event === 'score.increase'
                ? s.names[s.chosen] + ' +' + s.awards.at(-1)?.points
                : '';
  const wide = width > height && acting && s.phase === 'playing';
  const title = d.games[k].name;
  const header = (
    <View style={css.row}>
      <View style={{ flex: 1 }}>
        <Txt tone="accent" bold variant="caption">
          {title}{' '}
          {dance && !final
            ? ' · ' + t('turn') + ' ' + (s.turn + 1)
            : k === 'gameshow' && !final
              ? ' · ' + t('target') + ' ' + s.target + ' · #' + (s.turn + 1)
              : !final
                ? ' · ' + (s.turn + 1) + ' / ' + s.total
                : ''}
        </Txt>
        {!final && acting && (
          <Txt bold>
            {s.names[active]} · {s.scores[active]}
          </Txt>
        )}
      </View>
      {s.end > 0 && !count && (!dance || freeze) && (
        <Entrance key={seconds <= 10 ? seconds : 'normal'} zoom={seconds <= 10}>
          <Txt variant="display" tone={seconds <= 10 ? 'danger' : 'accent'}>
            {seconds <= 10 ? '! ' : ''}
            {seconds}
          </Txt>
        </Entrance>
      )}
      <Live compact onVisibility={modalVisible} shown={shown} reveal={acting&&s.phase==='playing'?()=>expose(shown?'':token):undefined}/>
      {!final && <Button variant="ghost" label="Ⅱ" accessibilityLabel={t('pause')} onPress={() => send('pause')} />}
    </View>
  );
  const correction = (
    <Button
      fullWidth
      variant="secondary"
      disabled={!s.awards?.length}
      label={t('undoAward')}
      onPress={() => send('undo')}
    />
  );
  const footer =
    k === 'gameshow' && !count && !ready && !final ? (
      <View style={css.row}>
        <View style={{ flex: 1 }}>{correction}</View>
        <View style={{ flex: 1 }}>
          {review ? (
            <Button fullWidth label={top >= s.target ? t('confirmWin') : t('next')} onPress={() => send('next')} />
          ) : (
            <Button
              fullWidth
              variant="danger"
              disabled={s.chosen < 0}
              label={'✕ ' + t('miss')}
              onPress={() => send('strike')}
            />
          )}
        </View>
      </View>
    ) : ready ? (
      <Button fullWidth size="lg" label={t('ready')} onPress={() => send('start')} />
    ) : review ? (
      <Button
        fullWidth
        size="lg"
        label={s.turn + 1 === s.total ? t('final') : t('next')}
        onPress={() => send('next')}
      />
    ) : final ? (
      <>
        <Button fullWidth label={t('replay')} onPress={reset} />
        <Button fullWidth variant="ghost" label={d.common.done} onPress={exit} />
      </>
    ) : acting && !count ? (
      <View style={css.row}>
        <View style={{ flex: 1 }}>
          <Button fullWidth size="lg" label={t('pass')} onPress={() => send('pass')} variant="secondary" />
        </View>
        <View style={{ flex: 1 }}>
          <Button fullWidth size="lg" label={t('hit')} onPress={() => send('hit')} />
        </View>
      </View>
    ) : undefined;
  if (dance && !final) {
    const songs = s.tracks.length ? s.tracks : bundled,
      track = resolveSong(songs[s.track]),
      playing = s.phase === 'playing';
    const left = s.scores.filter(Boolean).length,
      won = !s.free && left === 1;
    const controls = (
      <Button
        disabled={trip && freeze && !s.eliminated.length}
        fullWidth
        size="lg"
        variant={playing ? 'danger' : 'primary'}
        label={won ? t('confirmWin') : playing ? 'Ⅱ  ' + t('stopSong') : '▶  ' + t('playSong')}
        onPress={() => send(won ? 'finish' : playing ? 'freeze' : 'start')}
      />
    );
    return (
      <Screen topInset footer={height > 430 ? controls : undefined} contentContainerStyle={{ gap: 10 }}>
        {header}
        {muted && (
          <Txt tone="danger" center bold>
            {t('silent')}
          </Txt>
        )}
        <View
          style={[
            css.face,
            { backgroundColor: freeze ? p.sili : p.dahon, minHeight: freeze ? 104 : 185, overflow: 'hidden' },
          ]}
        >
          {trip && !freeze ? (
            <Chairs />
          ) : (
            playing && (
              <>
                <NightStage kind={k} />
                <Pulse track={track.bpm} />
              </>
            )
          )}
          <Txt variant="hero" numberOfLines={1} adjustsFontSizeToFit center>
            {won
              ? winners[0]
              : freeze
                ? trip
                  ? t('sit')
                  : t('freeze')
                : playing
                  ? trip
                    ? t('walk')
                    : t('dance')
                  : t('ready')}
          </Txt>
          <Bulbs />
        </View>
        {height <= 430 && controls}
        {!freeze ? (
          <View style={css.row}>
            <Button
              accessibilityLabel={t('beforeTrack')}
              variant="ghost"
              label="◀"
              onPress={() => send('track', (s.track + songs.length - 1) % songs.length)}
            />
            <Txt bold center style={{ flex: 1 }}>
              {track.title}
            </Txt>
            <Button
              accessibilityLabel={t('afterTrack')}
              variant="ghost"
              label="▶"
              onPress={() => send('track', (s.track + 1) % songs.length)}
            />
          </View>
        ) : (
          <Txt center tone="muted" variant="caption">
            {track.title}
          </Txt>
        )}
        {trip && (
          <Txt variant="title" center tone="accent">
            {t('chairs')} · {Math.max(0, left - 1)}
          </Txt>
        )}
        {!trip && s.moves && playing && <Txt center>{word}</Txt>}
        {!s.free && (
          <Txt center bold tone="accent">
            {t('left')} · {left}
          </Txt>
        )}
        {freeze && !s.free && (
          <>
            {!won && (!trip || !s.eliminated.length) && (
              <>
                <Txt center>{t('outPlayer')}</Txt>
                <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
                  {s.names.map((n, i) =>
                    s.scores[i] ? (
                      <Button key={i} variant="secondary" readable label={n} onPress={() => send('out', i)} />
                    ) : null,
                  )}
                </View>
              </>
            )}
            {s.eliminated.length > 0 && (
              <Button
                variant="ghost"
                label={d.common.undo + ' · ' + s.names[s.eliminated.at(-1)!]}
                onPress={() => send('undo')}
              />
            )}
          </>
        )}
        {!trip && !won && (
          finishRevision === s.revision ? (
            <>
              <Txt center bold accessibilityLiveRegion="polite">{t('finish')}</Txt>
              <Button fullWidth variant="secondary" label={d.common.cancel} onPress={() => askFinish(undefined)} />
              <Button fullWidth label={d.common.done} onPress={() => send('finish')} />
            </>
          ) : (
            <Button variant="ghost" label={t('finish')} onPress={() => askFinish(s.revision)} />
          )
        )}
      </Screen>
    );
  }
  if (wide)
    return (
      <Screen topInset contentContainerStyle={{ flexGrow: 1, gap: 6, paddingTop: 4 }}>
        {header}
        <View style={[css.row, { flexGrow: 1 }]}>
          <View style={{ flex: 1 }}>
            <Entrance key={s.card}>
              <View
                style={[
                  css.face,
                  {
                    padding: 6,
                    backgroundColor: k === 'henyo' ? p.parol : p.capiz,
                    borderColor: k === 'henyo' ? p.parolEdge : p.sili,
                  },
                ]}
              >
                <Secret compact word={word} />
              </View>
            </Entrance>
          </View>
          <View style={{ width: 155, gap: 5 }}>
            <Txt bold center tone="accent">
              {status}
            </Txt>
            <Button fullWidth label={t('hit')} onPress={() => send('hit')} />
            <Button fullWidth label={t('pass')} variant="secondary" onPress={() => send('pass')} />
            {k === 'henyo' && <Button fullWidth variant="ghost" label="−5 s" onPress={() => send('penalty')} />}
          </View>
        </View>
      </Screen>
    );
  return (
    <Screen
      topInset
      key={s.phase + s.turn}
      footer={height > 430 ? footer : undefined}
      contentContainerStyle={{ flexGrow: 1, gap: 10 }}
    >
      {header}
      {k === 'trivia' && !final && !ready && !count && s.names.length > 1 && <Scores s={s} active={side} />}
      {k === 'gameshow' && !final && !ready && !count && <Scores s={s} active={active} send={send} />}
      {gift ? (
        <>
          <Bulbs />
          {final ? (
            <>
              <Txt variant="title" tone="accent" center>
                {t('results')}
              </Txt>
              {s.outcomes.map((o, i) => (
                <Txt key={i} bold center>
                  {o.name} · {o.gift}
                </Txt>
              ))}
            </>
          ) : (
            <Entrance key={s.turn + ':' + s.phase + ':' + s.chosen}>
              <View style={{ gap: 10 }}>
                <PrizeStage s={s} send={send} />
              </View>
            </Entrance>
          )}
          {review && !reduced && festive && <Confetti seed={s.seed + s.turn} width={width} height={height} />}
        </>
      ) : ready ? (
        <View style={[css.center, { flexGrow: 1 }]}>
          <View style={[css.center, { alignSelf: 'stretch', height: 188, overflow: 'hidden', borderRadius: 22 }]}>
            <NightStage kind={k} />

            <Entrance>
              <GameSign game={findGame(k)!} size={94} />
            </Entrance>
          </View>
          <Txt center variant="title">
            {acting ? t('passTo') + ' ' + s.names[side] : title}
          </Txt>
          <Txt center>{t(k)}</Txt>
        </View>
      ) : count ? (
        <View style={[css.center, { flexGrow: 1 }]}>
          <Entrance key={seconds}>
            <Txt variant="hero" tone="accent" style={{ fontSize: 144, lineHeight: 162 }}>
              {seconds}
            </Txt>
          </Entrance>
        </View>
      ) : final ? (
        <>
          <Bulbs />
          <Entrance>
            <View style={css.center}>
              <Parol size={90} />
              <Txt variant="title" tone="accent" center>
                {dance && !top ? t('ended') : !top ? t('zero') : winners.length > 1 ? t('tie') : t('win')}
              </Txt>
              {top > 0 && (
                <Txt variant="display" center display={false} bold>
                  {winners.join(' · ')}
                </Txt>
              )}
            </View>
          </Entrance>
          {!dance &&
            scores.map((x, i) => (
              <Entrance key={i} delay={Math.min(5, i) * 90} zoom={false}>
                <View style={{ padding: 8, alignItems: 'center' }}>
                  <Txt bold center>
                    #{scores.findIndex((y) => y.score === x.score) + 1} · {x.name}
                  </Txt>
                  <Txt variant="display" tone="accent" center>
                    {x.score}
                  </Txt>
                </View>
              </Entrance>
            ))}
          {!reduced && festive && top > 0 && <Confetti width={width} height={height} seed={s.seed} />}
        </>
      ) : (
        <>
          {status !== '' &&
            s.event !== 'score.increase' &&
            !(k === 'trivia' && s.event === 'answer.correct' && s.names.length > 1) && (
              <Entrance key={s.revision}>
                <Txt
                  center
                  variant="title"
                  accessibilityLiveRegion="polite"
                  tone={['answer.incorrect', 'show.strike'].includes(s.event) ? 'danger' : 'accent'}
                >
                  {status}
                </Txt>
              </Entrance>
            )}
          {k === 'gameshow' ? (
            <>
              {review && top >= s.target && (
                <Txt center variant="title" tone="accent">
                  ★ {winners[0]}
                </Txt>
              )}
              <Board key={s.revision} s={s} send={send} />
            </>
          ) : k === 'trivia' ? (
            <>
              <View style={{ flexDirection: 'row', gap: 4 }}>
                {Array.from({ length: s.total > 20 ? 10 : s.total }, (_, i) => (
                  <View
                    key={i}
                    style={{
                      height: 7,
                      borderRadius: 5,
                      flex: 1,
                      backgroundColor:
                        i / (s.total > 20 ? 10 : s.total) < (s.turn + 1) / s.total ? p.parol : p.gabiPressed,
                    }}
                  />
                ))}
              </View>
              <Txt variant="label" bold>
                {word}
              </Txt>
              {s.order.map((i, j) => (
                <Button
                  key={j}
                  readable
                  fullWidth
                  variant={review && i === 0 ? 'primary' : review && s.chosen === i ? 'danger' : 'secondary'}
                  label={
                    (review && i === 0 ? '✓ ' : review && s.chosen === i ? '✕ ' : '') +
                    'ABCD'[j] +
                    '   ' +
                    card!.answers[i][lang]
                  }
                  onPress={() => send('hit', i)}
                />
              ))}
              {review && (
                <>
                  <Txt>{card!.why[lang]}</Txt>
                  <Txt variant="caption" tone="muted">
                    {t('source')} · {card!.source.split('/')[2]?.replace(/^www\./, '')}
                  </Txt>
                </>
              )}
            </>
          ) : review ? (
            <>
              <Txt variant="title">{t('results')}</Txt>
              {s.log.map((x, i) => (
                <Txt key={i}>
                  {x.result} {banks[k === 'trip' ? 'stopdance' : k].find((c) => c.id === x.id)?.text[lang]}
                </Txt>
              ))}
            </>
          ) : acting ? (
            <>
              <View style={{ flexGrow: 1, justifyContent: 'center' }}>
                <Entrance key={s.card} zoom={s.event !== 'answer.pass'}>
                  <View
                    style={[
                      css.face,
                      {
                        backgroundColor: k === 'henyo' ? p.parol : p.capiz,
                        borderLeftWidth: k === 'charades' ? 15 : 0,
                        borderRightWidth: k === 'charades' ? 15 : 0,
                        borderColor: k === 'charades' ? p.sili : p.parolEdge,
                      },
                    ]}
                  >
                    <Secret word={word} />
                  </View>
                </Entrance>
              </View>
              {k === 'henyo' && <Button variant="ghost" label="−5 s" onPress={() => send('penalty')} />}
            </>
          ) : (
            <>
              <Entrance key={s.card}>
                <View style={[css.face, { backgroundColor: p.dahon, minHeight: 185 }]}>
                  <Txt center variant="caption" bold>
                    ★ {t('mission')} ★
                  </Txt>
                  <Txt center variant={word.length > 30 ? 'title' : 'display'} display={word.length <= 30} bold>
                    {word}
                  </Txt>
                </View>
              </Entrance>
              {s.names.map((x, i) => (
                <Button readable fullWidth key={i} label={x + '  +1'} onPress={() => send('hit', i)} />
              ))}
              <Button variant="secondary" label={t('skip')} onPress={() => send('pass')} />
            </>
          )}
          {review &&
            k !== 'gameshow' &&
            (k !== 'trivia' || s.names.length === 1) &&
            s.names.map((x, i) => (
              <Txt key={i} center bold tone={i === s.chosen ? 'accent' : 'default'}>
                {x} · {s.scores[i]}
              </Txt>
            ))}
        </>
      )}
      {height <= 430 && footer}
    </Screen>
  );
}
