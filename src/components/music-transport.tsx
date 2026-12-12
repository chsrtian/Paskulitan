import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Pressable, StyleSheet, View } from 'react-native';
import { translate } from '@/i18n/night';
import { useI18n } from '@/settings/settings-context';
import { palette as p, radius, space, touch } from '@/theme';
import { Txt } from './txt';

type Props = {
  title: string;
  playing: boolean;
  disabled: boolean;
  onToggle: () => void;
  onStep: (direction: -1 | 1) => void;
  onChoose?: () => void;
  expanded?: boolean;
};

export function MusicTransport({ title, playing, disabled, onToggle, onStep, onChoose, expanded }: Props) {
  const { lang } = useI18n();
  const t = translate(lang);
  const label = playing ? t('stopSong') : onChoose ? t('preview') : t('playSong');
  const side = (direction: -1 | 1) => (
    <Pressable accessibilityRole="button" accessibilityLabel={t(direction < 0 ? 'beforeTrack' : 'afterTrack')}
      onPress={() => onStep(direction)} style={({ pressed }) => [styles.side, pressed && styles.pressed]}>
      <MaterialCommunityIcons name={direction < 0 ? 'skip-previous' : 'skip-next'} size={30} color={p.capiz} />
    </Pressable>
  );
  return (
    <View style={styles.group}>
      {onChoose ? (
        <Pressable accessibilityRole="button" accessibilityState={{ expanded }} accessibilityLabel={t('track') + ' · ' + title}
          onPress={onChoose} style={({ pressed }) => [styles.picker, pressed && styles.pressed]}>
          <MaterialCommunityIcons name="music-note" size={21} color={p.parol} />
          <Txt bold center numberOfLines={2} style={styles.title}>{title}</Txt>
          <MaterialCommunityIcons name={expanded ? 'chevron-up' : 'chevron-down'} size={22} color={p.capizMuted} />
        </Pressable>
      ) : <Txt center bold numberOfLines={2} style={styles.title}>{title}</Txt>}
      <View style={styles.rail}>
        {side(-1)}
        <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled }}
          disabled={disabled} onPress={onToggle}
          style={({ pressed }) => [styles.toggle, !onChoose && styles.game, playing && styles.playing, disabled && styles.disabled, pressed && styles.down]}>
          <MaterialCommunityIcons name={playing ? 'pause' : 'play'} size={onChoose ? 36 : 44}
            color={playing ? p.capiz : p.tinta} />
        </Pressable>
        {side(1)}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  group: { alignItems: 'center', gap: space.xxs, width: '100%' },
  picker: { minHeight: touch.min, maxWidth: '100%', paddingHorizontal: space.xs, borderRadius: radius.sm,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.xs },
  title: { flexShrink: 1 },
  rail: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.sm,
    backgroundColor: p.gabiDeep, paddingVertical: 6, paddingHorizontal: space.sm, borderRadius: radius.pill },
  side: { width: touch.min, height: touch.min, alignItems: 'center', justifyContent: 'center', borderRadius: radius.pill },
  toggle: { width: 60, height: 60, alignItems: 'center', justifyContent: 'center', borderRadius: radius.pill, backgroundColor: p.parol },
  game: { width: 76, height: 76 },
  playing: { backgroundColor: p.sili, borderColor: p.siliLight, borderWidth: 2 },
  disabled: { opacity: 0.4 },
  pressed: { backgroundColor: p.gabiPressed },
  down: { transform: [{ scale: 0.94 }] },
});
