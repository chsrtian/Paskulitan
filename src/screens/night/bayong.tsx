import { Pressable, View } from 'react-native';
import { useState } from 'react';
import { Bayong } from '@/illustrations/party';
import { TextField } from '@/components/text-field';
import { Txt } from '@/components/txt';
import { Button } from '@/components/button';
import { useI18n } from '@/settings/settings-context';
import { translate } from '@/i18n/night';
import type { Run, Action } from '@/games/night/logic';

export function PrizeStage({ s, send }: { s: Run; send: (a: Action['type'], i?: number, text?: string) => void }) {
  const { lang, d } = useI18n(),
    t = translate(lang);
  const [offer, edit] = useState(s.presented || s.offer);
  const [authoring, show] = useState(false);
  const [pending, confirm] = useState<'accept' | 'keep'>();
  const result = s.outcomes[s.turn];
  return (
    <>
      <Txt center bold>
        {s.names[s.turn % s.names.length]}
      </Txt>
      {result ? (
        <>
          <Bayong index={s.chosen} selected />
          <Txt center tone="accent" variant="title">
            {result.accepted ? t('offer') : 'Bayong ' + (s.chosen + 1)}
          </Txt>
          <Txt accessibilityLiveRegion="polite" center display={false} bold variant="display">
            {result.gift}
          </Txt>
        </>
      ) : (
        <>
          <Txt center variant="title" tone="accent">
            {s.chosen < 0 ? t('pickBag') : 'Bayong ' + (s.chosen + 1)}
          </Txt>
          <View style={{ flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap' }}>
            {s.slots.map((_, i) =>
              s.chosen >= 0 && s.chosen !== i ? null : (
                <Pressable
                  key={i}
                  accessibilityRole="button"
                  accessibilityLabel={'Bayong ' + (i + 1)}
                  disabled={s.chosen >= 0}
                  style={({ pressed }) => ({ width: s.chosen >= 0 ? '70%' : '33%', opacity: pressed ? 0.68 : 1 })}
                  onPress={() => send('pick', i)}
                >
                  <Bayong index={i} selected={s.chosen === i} />
                  {s.chosen < 0 && (
                    <Txt center variant="title">
                      {i + 1}
                    </Txt>
                  )}
                </Pressable>
              ),
            )}
          </View>
          {pending ? (
            <>
              <Txt accessibilityLiveRegion="polite" center bold>
                {t(pending)} · {pending === 'accept' ? s.presented : 'Bayong ' + (s.chosen + 1)}
              </Txt>
              <Button fullWidth variant="secondary" label={d.common.cancel} onPress={() => confirm(undefined)} />
              <Button fullWidth label={d.common.done} onPress={() => {
                confirm(undefined);
                send(pending);
              }} />
            </>
          ) : s.chosen >= 0 && (
            <>
              {s.bargain && (
                <>
                  {authoring ? (
                    <>
                      <TextField label={t('offer')} value={offer} maxLength={120} onChangeText={edit} />
                      <Button
                        variant="secondary"
                        disabled={!offer.trim() || offer.trim() === s.presented}
                        label={t('present')}
                        onPress={() => {
                          show(false);
                          send('offer', undefined, offer);
                        }}
                      />
                      <Button
                        label={d.common.cancel}
                        variant="ghost"
                        onPress={() => {
                          edit(s.presented || s.offer);
                          show(false);
                        }}
                      />
                    </>
                  ) : (
                    <Button fullWidth variant="secondary" label={t('offer')} onPress={() => show(true)} />
                  )}
                  {!authoring && !!s.presented && (
                    <>
                      <Txt center variant="title" display={false} bold>
                        {s.presented}
                      </Txt>
                      <Button
                        label={t('accept')}
                        disabled={offer.trim() !== s.presented}
                        onPress={() => confirm('accept')}
                      />
                    </>
                  )}
                </>
              )}
              <Button
                fullWidth
                label={t('keep')}
                variant={s.presented ? 'secondary' : 'primary'}
                onPress={() => confirm('keep')}
              />
            </>
          )}
        </>
      )}
    </>
  );
}
