import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { StyleSheet, View } from 'react-native';

import { signTones, type CatalogEntry } from '@/catalog/games';
import { depth, radius } from '@/theme';

/** Hand-painted "karatula" tile for a game: tone face on a solid offset edge, with the game's icon. */
export function GameSign({ game, size = 64 }: { game: CatalogEntry; size?: number }) {
  const tone = signTones[game.tone];
  return (
    <View style={{ width: size, height: size + depth.edgeSmall }} importantForAccessibility="no-hide-descendants">
      <View style={[styles.layer, { top: depth.edgeSmall, backgroundColor: tone.edge, height: size }]} />
      <View style={[styles.layer, styles.face, { backgroundColor: tone.face, height: size }]}>
        <MaterialCommunityIcons name={game.icon} size={size * 0.55} color={tone.ink} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  layer: { position: 'absolute', left: 0, right: 0, borderRadius: radius.md },
  face: { top: 0, alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '-3deg' }] },
});
