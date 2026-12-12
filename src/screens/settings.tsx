import { useState } from 'react';
import { Lights } from '@/illustrations/lights';
import { lightModes } from '@/settings/repository';
import notices from '../../assets/notices.json';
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
  const [legal, showLegal] = useState(false);
  const { d, lang } = useI18n();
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
        {settings.festive && !settings.reduceMotion && (
          <View style={styles.options}>
            <Txt bold>{t('lightStyle')}</Txt>
            <Lights />
            <View style={styles.modes}>
              {lightModes.map(mode => <Chip key={mode} label={t(mode === 'auto' ? 'lightAuto' : mode)}
                selected={settings.lightMode === mode} onPress={() => update({ lightMode: mode })} />)}
            </View>
          </View>
        )}
        <ToggleRow
          label={d.settings.reduceMotion}
          hint={d.settings.reduceMotionHint}
          value={settings.reduceMotion}
          onChange={(v) => update({ reduceMotion: v })}
        />
      </View>

      <View style={styles.options}>
        <Pressable accessibilityRole="button" accessibilityState={{ expanded: legal }}
          onPress={() => showLegal(!legal)} style={styles.legal}>
          <Txt tone="muted">{t('notices')}</Txt>
          <MaterialCommunityIcons name={legal ? 'chevron-up' : 'chevron-down'} size={24} color={palette.capizMuted} />
        </Pressable>
        {legal && <>
          <Txt variant="caption">{t('credits')}</Txt>
          {notices.map(({ title, text }) => (
            <View key={title}>
              <Txt bold>{title}</Txt>
              <Txt selectable variant="caption" tone="muted">{text}</Txt>
            </View>
          ))}
        </>}
      </View>
      <View style={styles.about}>
        <Parol size={54} />
        <View style={styles.flex}>
          <Txt bold>Christian Roble</Txt>
          <Txt variant="caption" tone="muted">v{Constants.expoConfig?.version}</Txt>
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
  modes: { flexDirection: 'row', gap: space.xs, flexWrap: 'wrap' },
  legal: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: touch.min },
  about: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: space.md,
    paddingTop: space.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: palette.hairline,
  },
  flex: { flex: 1, gap: space.xxs },
});
