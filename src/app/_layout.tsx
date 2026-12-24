import { LibreCaslonCondensed_500Medium } from '@expo-google-fonts/libre-caslon-condensed/500Medium';
import { SchibstedGrotesk_400Regular } from '@expo-google-fonts/schibsted-grotesk/400Regular';
import { SchibstedGrotesk_500Medium } from '@expo-google-fonts/schibsted-grotesk/500Medium';
import { SchibstedGrotesk_600SemiBold } from '@expo-google-fonts/schibsted-grotesk/600SemiBold';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { SettingsProvider } from '../lib/settings';

export const unstable_settings = { initialRouteName: 'index' };

SplashScreen.preventAutoHideAsync();

export default function Layout() {
  const [loaded, error] = useFonts({
    LibreCaslonCondensed_500Medium,
    SchibstedGrotesk_400Regular,
    SchibstedGrotesk_500Medium,
    SchibstedGrotesk_600SemiBold,
  });
  const ready = loaded || error !== null; // Without its fonts the app still works in the phone's own.

  useEffect(() => {
    if (ready) SplashScreen.hide();
  }, [ready]);

  if (!ready) return null;
  return (
    <SettingsProvider>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#101a1b' } }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="story/[id]" />
        <Stack.Screen name="pace" options={{ presentation: 'modal' }} />
        <Stack.Screen name="page/[name]" options={{ presentation: 'modal' }} />
        <Stack.Screen name="licences" options={{ presentation: 'modal' }} />
      </Stack>
    </SettingsProvider>
  );
}
