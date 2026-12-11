import { Stack } from 'expo-router';

import { RaffleProvider } from '@/games/raffle/raffle-store';
import { colors, fonts, palette } from '@/theme';

export default function RaffleLayout() {
  return (
    <RaffleProvider>
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.background },
          headerTintColor: palette.capiz,
          headerTitleStyle: { fontFamily: fonts.display, fontSize: 24 },
          headerShadowVisible: false,
          contentStyle: { backgroundColor: colors.background },
        }}
      />
    </RaffleProvider>
  );
}
