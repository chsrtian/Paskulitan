import {useAmbience} from '@/services/ambience';
import { LilitaOne_400Regular, useFonts } from '@expo-google-fonts/lilita-one';
import { SQLiteProvider } from 'expo-sqlite';
import { Stack, type ErrorBoundaryProps } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { Suspense, useEffect } from 'react';
import { AppState, StyleSheet, View } from 'react-native';

import { Button } from '@/components/button';
import { ToastProvider } from '@/components/toast';
import { Txt } from '@/components/txt';
import { DATABASE_NAME, initDatabase } from '@/db/open';
import { fil } from '@/i18n/fil';
import { en } from '@/i18n/en';
import { BrandSplash } from '@/screens/brand-splash';
import { configureAudio, preloadSounds, audioActive, releaseSounds } from '@/services/audio';
import { SettingsProvider, useMotionReduced, useSettings } from '@/settings/settings-context';
import { colors, fonts, palette, space } from '@/theme';

void SplashScreen.preventAutoHideAsync();
SplashScreen.setOptions({ fade: true, duration: 250 });

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({ LilitaOne_400Regular });

  useEffect(() => {
    void configureAudio();
    preloadSounds(['tick', 'pop', 'fanfare']);
    const sub = AppState.addEventListener('change', (state) => {
      audioActive(state === 'active');
    });
    return () => {
      sub.remove();
      releaseSounds();
    };
  }, []);

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <Suspense fallback={null}>
        <SQLiteProvider databaseName={DATABASE_NAME} onInit={initDatabase} useSuspense>
          <SettingsProvider>
            <ToastProvider>
              <AppStack />
              <BrandSplash ready={fontsLoaded || !!fontError} />
            </ToastProvider>
          </SettingsProvider>
        </SQLiteProvider>
      </Suspense>
    </View>
  );
}

function AppStack() {
  const reduced = useMotionReduced();
  const { ready,settings } = useSettings();
  useAmbience(ready,settings);
  if (!ready) return null;
  return (
    <Stack
      screenOptions={{
        animation: reduced ? 'none' : 'fade_from_bottom',
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: palette.capiz,
        headerTitleStyle: { fontFamily: fonts.display, fontSize: 24 },
        headerShadowVisible: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="raffle" options={{ headerShown: false }} />
    </Stack>
  );
}

/** Last-resort screen if the database cannot open. Bilingual because settings may be unreadable. */
export function ErrorBoundary({ retry }: ErrorBoundaryProps) {
  useEffect(() => {
    void SplashScreen.hideAsync();
  }, []);
  return (
    <View style={[styles.root, styles.error]}>
      <Txt variant="title">{fil.errors.startupTitle}</Txt>
      <Txt tone="muted">{fil.errors.startupBody}</Txt>
      <Txt variant="caption" tone="muted">
        {en.errors.startupTitle}. {en.errors.startupBody}
      </Txt>
      <Button label="Subukan ulit / Try again" onPress={retry} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  error: { justifyContent: 'center', padding: space.lg, gap: space.md },
});
