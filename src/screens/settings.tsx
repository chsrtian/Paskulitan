import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import {Library} from './night/library';
import { playSound } from '@/services/audio';
import { translate } from '@/i18n/night';
import Constants from 'expo-constants';
import { Stack } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { Chip } from '@/components/chip';
import { Screen } from '@/components/screen';
import { ToggleRow } from '@/components/toggle-row';
import { Txt } from '@/components/txt';
import { languageOptions } from '@/i18n';
import { Parol } from '@/illustrations/parol';
import { useI18n, useSettings } from '@/settings/settings-context';
import { colors, palette, radius, space, touch } from '@/theme';

export function SettingsScreen() {
  const { d, f, lang } = useI18n();
  const t=translate(lang);
  const { settings, update } = useSettings();

  return (
    <Screen>
      <Stack.Screen options={{ title: d.settings.title }} />

      <View style={styles.group}>
        <Txt variant="label" display tone="accent" accessibilityRole="header">
          {d.settings.language}
        </Txt>
        <View accessibilityRole="radiogroup" style={styles.options}>
          {languageOptions.map((opt) => {
            const selected = settings.language === opt.id;
            return (
              <Pressable
                key={opt.id}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                onPress={() => update({ language: opt.id })}
                style={({ pressed }) => [
                  styles.option,
                  selected && styles.optionOn,
                  pressed && !selected && styles.pressed,
                ]}
              >
                <Txt variant="label" display style={{ color: selected ? palette.tinta : palette.capiz, flex: 1 }}>
                  {opt.label}
                </Txt>
                <MaterialCommunityIcons
                  name={selected ? 'check-circle' : 'circle-outline'}
                  size={26}
                  color={selected ? palette.tinta : palette.capizMuted}
                />
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.group}>
        <ToggleRow
          label={d.settings.sound}
          hint={d.settings.soundHint}
          value={settings.soundEnabled}
          onChange={(v) => update({ soundEnabled: v })}
        />
        <ToggleRow label={t('background')} value={settings.backgroundEnabled} onChange={backgroundEnabled=>update({backgroundEnabled})}/>
        <Library ambient/>
        {(['backgroundVolume','musicVolume', 'fxVolume'] as const).map((key, i) => (
          <View key={key}>
            <Txt>
              {[t('background'),t('gameMusic'),{fil:'Mga tunog',en:'Effects',ceb:'Mga tingog'}[lang]][i]}
            </Txt>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4 }}>
              {[0, 0.2, 0.4, 0.6, 0.8, 1].map((v) => (
                <Chip
                  key={v}
                  label={v * 100 + '%'}
                  selected={settings[key] === v}
                  onPress={() => update({ [key]: v })}
                />
              ))}
            </View>
          </View>
        ))}
        <Txt bold>{t('preview')}</Txt>
        <View style={{flexDirection:'row',flexWrap:'wrap',gap:6}}>
        {(['clock','urgent','rush','right','miss','fanfare','podium'] as const).map((name,i)=><Chip key={name} label={t('samples').split(',')[i]} selected={false} onPress={()=>playSound(name)}/>)}
        </View>
        <ToggleRow
          label={d.settings.haptics}
          hint={d.settings.hapticsHint}
          value={settings.hapticsEnabled}
          onChange={(v) => update({ hapticsEnabled: v })}
        />
        <ToggleRow
          label={translate(lang)('festive')}
          value={settings.festive}
          onChange={(festive) => update({ festive })}
        />
        <ToggleRow
          label={d.settings.reduceMotion}
          hint={d.settings.reduceMotionHint}
          value={settings.reduceMotion}
          onChange={(v) => update({ reduceMotion: v })}
        />
      </View>

      <View style={styles.about}>
        <Parol size={56} />
        <View style={styles.flex}>
          <Txt variant="label" display accessibilityRole="header">
            {d.settings.about}
          </Txt>
          <Txt variant="body" tone="muted">
            Paskulitan{'\n'}Developed by Christian Roble{'\n'}© 2026 Christian Roble. All rights reserved.
          </Txt>
          <Txt variant="caption" tone="muted">
            {f(d.settings.version, { version: Constants.expoConfig?.version ?? '—' })}
          </Txt>
          <Txt variant="caption" tone="muted">Lilita One · Juan Montoreano · SIL OFL 1.1{'\n'}Material Design Icons · Pictogrammers · Apache 2.0{'\n'}Expo · React Native · toqr · MIT{'\n'}{t('credits')}</Txt>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  group: { gap: space.sm },
  options: { gap: space.xs },
  option: {
    minHeight: touch.primary,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: space.md,
    borderRadius: radius.md,
    backgroundColor: palette.gabiRaised,
  },
  optionOn: { backgroundColor: palette.parol },
  pressed: { backgroundColor: colors.pressed },
  about: {
    flexDirection: 'row',
    gap: space.md,
    paddingTop: space.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: palette.hairline,
  },
  flex: { flex: 1, gap: space.xxs },
});
