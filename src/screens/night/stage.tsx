import {Alert} from 'react-native';
import {bundled,resolveSong} from '@/services/library';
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
import { ball, current, type Action, type Run } from '@/games/night/logic';
import { PickRow } from './setup';

type Props = {
 muted?:boolean;
  s: Run;
  now: number;
  send: (type: Action['type'], i?: number) => void;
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
  ball: {
    alignSelf: 'center',
    borderRadius: 112,
    width: 200,
    height: 200,
    backgroundColor: p.capiz,
    borderWidth: 12,
    borderColor: p.parol,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cell: { flex: 1, minHeight: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 5 },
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
    if (!reduced) a.set(withRepeat(withTiming(1.16, { duration: 30000/(track||120) }), -1, true));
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
function Scores({s,active,send}:{s:Run;active:number;send?:Props['send']}){
 const {lang}=useI18n(),t=translate(lang);
 return <View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}>
 {s.names.map((name,i)=>{
 const tone=signTones[s.colors[i]??(i%2?'dahon':'sili')],selected=active===i;
 const plus=s.event==='score.increase'?s.awards.at(-1)?.points:s.event==='answer.correct'?1:0;
 return <Pressable key={i} accessibilityRole={send?'button':'text'} accessibilityState={{selected}}
 disabled={!send||s.phase!=='playing'} onPress={()=>send?.('select',i)}
 style={({pressed})=>({flexGrow:1,flexBasis:'46%',padding:6,opacity:pressed?0.75:1,
 borderRadius:12,backgroundColor:tone.face,borderWidth:3,borderColor:selected?p.parol:p.gabiDeep})}>
 <Txt center bold style={{color:tone.ink}}>{name}</Txt>
 <Entrance key={s.scores[i]} zoom><Txt center variant="display" style={{color:tone.ink,fontVariant:['tabular-nums']}}>{s.scores[i]}</Txt></Entrance>
 {active>=0 && <Txt center bold variant="caption" style={{color:tone.ink}}>{selected?'▶ '+t('answering')+(plus?' +'+plus:''):' '}</Txt>}
 </Pressable>
 })}</View>
}
function Board({ s, send }: Pick<Props, 's' | 'send'>) {
  const [host, show] = useState(false);
  const { lang } = useI18n(),
    t = translate(lang),
    card = current(s)!,
    review = s.phase === 'review';
  return (
    <View style={{ gap: 6 }}>
      <Bulbs />
      <Txt variant="title" center>
        {card.text[lang]}
      </Txt>
      {s.chosen<0 && <Txt center bold tone="accent">{t('buzz')}</Txt>}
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
      {!review && (
        <>
          <Button fullWidth disabled={s.chosen<0} label={host ? t('hide') : t('host')} variant="secondary" onPress={() => show(!host)} />
          <Button
            fullWidth
            variant="danger"
            disabled={s.chosen<0} label={'✕ ' + t('miss')}
            onPress={() => {
              show(false);
              send('strike');
            }}
          />
        </>
      )}
    {s.revealed.length>0 && <Button variant="ghost" label={t('undoAward')} onPress={()=>{show(false);send('undo')}}/>}
    </View>
  );
}
function Bingo({ s, send }: Pick<Props, 's' | 'send'>) {
  const [i, select] = useState(0),
    [all, expand] = useState(false);
  const { lang } = useI18n(),
    t = translate(lang);
  const last = s.called.at(-1);
  const grid = all ? Array.from({ length: 75 }, (_, j) => (j % 5) * 15 + Math.floor(j / 5) + 1) : s.cards[i];
  return (
    <>
      <Txt center bold>
        {t(s.pattern)} · {s.balls.length} {t('left')}
      </Txt>
      <Entrance key={last ?? 0}>
        <View style={css.ball}>
          <Txt variant="hero" tone="onAccent" adjustsFontSizeToFit numberOfLines={1}>
            {last ? ball(last) : '★'}
          </Txt>
        </View>
      </Entrance>
      <Txt center tone="muted">
        {s.called.slice(-6, -1).reverse().map(ball).join('  ·  ')}
      </Txt>
      <Button fullWidth size="lg" label={t('call')} disabled={!s.balls.length} onPress={() => send('call')} />
      <PickRow
        title={t('check')}
        labels={s.names}
        at={i}
        on={(j) => {
          select(j);
          expand(false);
        }}
      />
      <View style={{ gap: 4 }}>
        <View style={css.row}>
          {'BINGO'.split('').map((l) => (
            <Txt key={l} style={{ flex: 1 }} variant="title" center tone="accent">
              {l}
            </Txt>
          ))}
        </View>
        {Array.from({ length: grid.length / 5 }, (_, r) => (
          <View key={r} style={css.row}>
            {grid.slice(r * 5, r * 5 + 5).map((v) => {
              const on = !v || s.called.includes(v);
              return (
                <View key={v} style={[css.cell, { backgroundColor: on ? p.parol : p.gabiRaised }]}>
                  <Txt bold tone={on ? 'onAccent' : 'default'}>
                    {on ? '✓' : ''}
                    {v || '★'}
                  </Txt>
                </View>
              );
            })}
          </View>
        ))}
      </View>
      {!all && <Button fullWidth label={t('check') + ' · ' + s.names[i]} onPress={() => send('claim', i)} />}
      {s.event === 'answer.incorrect' && (
        <Txt center tone="danger">
          {t('no')}
        </Txt>
      )}
      <Button variant="secondary" label={all ? t('hide') : t('board')} onPress={() => expand(!all)} />
      <Txt>{s.called.map(ball).join(' · ')}</Txt>
    </>
  );
}
export function Stage({ s, send, now, exit, reset,muted }: Props) {
  const { d, lang } = useI18n(),
    t = translate(lang),
    k = s.kind;
  const { width, height } = useWindowDimensions(),
    reduced = useMotionReduced();
  const side = s.turn % s.names.length,
    active = k==='gameshow'?s.chosen:side;
  const card = current(s),
    word = card?.text[lang] ?? '',
    seconds = Math.max(0, Math.ceil((s.end - now) / 1000));
  const ready = s.phase === 'ready',
    count = s.phase === 'count',
    review = s.phase === 'review',
    final = s.phase === 'final',
    gift = k === 'monito',
    dance = k === 'stopdance',
    freeze = s.phase === 'freeze',
    acting = k === 'charades' || k === 'henyo';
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
                ? s.names[s.chosen]+' +'+s.awards.at(-1)?.points
                : '';
  const wide = width > height && acting && s.phase === 'playing';
  const theme = banks.monito.find((x) => x.id === s.theme)?.text[lang] ?? s.theme;
  const title = d.games[k].name;
  const header = (
    <View style={css.row}>
      <View style={{ flex: 1 }}>
        <Txt tone="accent" bold variant="caption">
          {title} {dance&&!final?' · '+t('turn')+' '+(s.turn+1):k==='gameshow'&&!final?' · '+t('target')+' '+s.target+' · #'+(s.turn+1):k !== 'bingo' && !final ? ' · ' + (s.turn + 1) + ' / ' + s.total : ''}
        </Txt>
        {!final && (acting || k === 'trivia') && (
          <Txt bold>
            {s.names[active]} · {s.scores[active]}
          </Txt>
        )}
      </View>
      {s.end > 0 && !count && (!dance || freeze) && (
        <Entrance key={seconds<=10?seconds:'normal'} zoom={seconds<=10}>
        <Txt variant="display" tone={seconds <= 10 ? 'danger' : 'accent'}>{seconds<=10?'! ':''}{seconds}</Txt>
        </Entrance>
      )}
      {!final && <Button variant="ghost" label="Ⅱ" accessibilityLabel={t('pause')} onPress={() => send('pause')} />}
    </View>
  );
  const footer = ready ? (
    <Button fullWidth size="lg" label={t('ready')} onPress={() => send('start')} />
  ) : review ? (
    <Button fullWidth size="lg" label={k==='gameshow'?(top>=s.target?t('confirmWin'):t('next')):s.turn + 1 === s.total ? t('final') : t('next')} onPress={() => send('next')} />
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
  if(dance&&!final){
    const songs=s.tracks.length?s.tracks:bundled,track=resolveSong(songs[s.track]),playing=s.phase==='playing';
    const left=s.scores.filter(Boolean).length, won=!s.free&&left===1;
    const controls=<Button fullWidth size="lg" variant={playing?'danger':'primary'} label={won?t('confirmWin'):playing?'Ⅱ  '+t('stopSong'):'▶  '+t('playSong')} onPress={()=>send(won?'finish':playing?'freeze':'start')}/>;
    return <Screen topInset footer={height>430?controls:undefined} contentContainerStyle={{gap:10}}>
     {header}
     {muted&&<Txt tone="danger" center bold>{t('silent')}</Txt>}
     <View style={[css.face,{backgroundColor:freeze?p.sili:p.dahon,minHeight:185,overflow:'hidden'}]}>
       {playing&&<><NightStage kind={k}/><Pulse track={track.bpm}/></>}
       <Txt variant="hero" numberOfLines={1} adjustsFontSizeToFit center>{won?winners[0]:freeze?t('freeze'):playing?t('dance'):t('ready')}</Txt>
       <Bulbs/>
     </View>
     {height<=430&&controls}
     <View style={css.row}>
      <Button accessibilityLabel={t('beforeTrack')} variant="ghost" label="◀" onPress={()=>send('track',(s.track+songs.length-1)%songs.length)}/>
      <Txt bold center style={{flex:1}}>{track.title}</Txt>
      <Button accessibilityLabel={t('afterTrack')} variant="ghost" label="▶" onPress={()=>send('track',(s.track+1)%songs.length)}/>
     </View>
     {s.moves&&playing&&<Txt center>{word}</Txt>}
     {!s.free&&<Txt center bold tone="accent">{t('left')} · {left}</Txt>}
     {freeze&&!s.free&&<>
      {!won&&<><Txt center>{t('outPlayer')}</Txt><View style={{flexDirection:'row',gap:6,flexWrap:'wrap'}}>{s.names.map((n,i)=>s.scores[i]?<Button key={i} variant="secondary" label={n} onPress={()=>send('out',i)}/>:null)}</View></>}
      {s.eliminated.length>0&&<Button variant="ghost" label={d.common.undo+' · '+s.names[s.eliminated.at(-1)!]} onPress={()=>send('undo')}/>}
     </>}
     {!won&&<Button variant="ghost" label={t('finish')} onPress={()=>Alert.alert(t('finish'),'', [{text:d.common.cancel},{text:d.common.done,onPress:()=>send('finish')}])}/>}
    </Screen>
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
      {k==='gameshow' && !final && !ready && !count && <Scores s={s} active={active} send={send}/>}
      {ready ? (
        <View style={[css.center, { flexGrow: 1 }]}>
          <View style={[css.center, { alignSelf: 'stretch', height: 188, overflow: 'hidden', borderRadius: 22 }]}>
            <NightStage kind={k} />
            {gift ? null : (
              <Entrance>
                <GameSign game={findGame(k)!} size={94} />
              </Entrance>
            )}
          </View>
          <Txt center variant="title">
            {gift ? t('private') : acting ? t('passTo') + ' ' + s.names[side] : k === 'bingo' ? t(s.pattern) : title}
          </Txt>
          <Txt center>{t(k)}</Txt>
          {gift && (
            <Txt center tone="accent">
              ₱{s.budget} · {theme}
            </Txt>
          )}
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
                {dance&&!top?t('ended'):gift ? t('closed') : !top ? t('zero') : winners.length > 1 ? t('tie') : t('win')}
              </Txt>
              {!gift && top > 0 && (
                <Txt variant="display" center display={false} bold>
                  {winners.join(' · ')}
                </Txt>
              )}
            </View>
          </Entrance>
          {!gift && !dance &&
            scores.map((x, i) => (
              <Entrance key={i} delay={Math.min(5, i) * 90} zoom={false}>
                <View style={[css.row, { backgroundColor: p.gabiRaised, borderRadius: 12, padding: 14 }]}>
                  <Txt bold style={{ flex: 1 }}>
                    {x.name}
                  </Txt>
                  <Txt variant="title" tone="accent">
                    {x.score}
                  </Txt>
                </View>
              </Entrance>
            ))}
          {!reduced && (top > 0 || gift) && <Confetti width={width} height={height} seed={s.seed} />}
        </>
      ) : (
        <>
          {status !== '' && (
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
              {review && top>=s.target && <Txt center variant="title" tone="accent">★ {winners[0]}</Txt>}
              <Board key={s.chosen} s={s} send={send} />
            </>
          ) : k === 'bingo' ? (
            <Bingo s={s} send={send} />
          ) : gift ? (
            <View style={[css.center, { flexGrow: 1 }]}>
              <Txt center>{t('passTo')}</Txt>
              <Txt center display={false} variant="title" bold>
                {s.names[s.turn]}
              </Txt>
              <Entrance key={s.phase}>
                <Icon
                  name={s.phase === 'private' ? 'email-open-heart-outline' : 'email-lock'}
                  size={104}
                  color={p.parol}
                />
              </Entrance>
              <Txt tone="accent">
                ₱{s.budget} · {theme}
              </Txt>
              {s.phase === 'private' ? (
                <>
                  <Txt>{t('give')}</Txt>
                  <View style={[css.face, { backgroundColor: p.capiz, alignSelf: 'stretch' }]}>
                    <Secret word={s.names[s.pairs[s.turn]]} />
                  </View>
                  <Button fullWidth label={t('close')} onPress={() => send('close')} />
                </>
              ) : (
                <Button fullWidth size="lg" label={t('open')} onPress={() => send('open')} />
              )}
            </View>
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
              <Txt variant="title">{word}</Txt>
              {s.order.map((i, j) => (
                <Button
                  key={j}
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
                    {card!.source}
                  </Txt>
                </>
              )}
            </>
          ) : review ? (
            <>
              <Txt variant="title">{t('results')}</Txt>
              {s.log.map((x, i) => (
                <Txt key={i}>
                  {x.result} {banks[k].find((c) => c.id === x.id)?.text[lang]}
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
                  <Txt center variant="display">
                    {word}
                  </Txt>
                </View>
              </Entrance>
              {s.names.map((x, i) => (
                <Button fullWidth key={i} label={x + '  +1'} onPress={() => send('hit', i)} />
              ))}
              <Button variant="secondary" label={t('skip')} onPress={() => send('pass')} />
            </>
          )}
          {review &&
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
