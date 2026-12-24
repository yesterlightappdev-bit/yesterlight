import { requireOptionalNativeModule } from 'expo';
import { Platform } from 'react-native';

/** The Home Screen and Lock Screen widgets, or null where there are none: in Expo Go, on Android and on the web. */
export const widgets: (typeof import('../widgets/layouts') & { directory: string }) | null = (() => {
  if (Platform.OS !== 'ios' || !requireOptionalNativeModule('ExpoWidgets')) return null;
  const { widgetsDirectory } = require('expo-widgets') as typeof import('expo-widgets');
  // No folder means the build has no app group, and nothing could reach the widgets.
  return widgetsDirectory ? { ...(require('../widgets/layouts') as typeof import('../widgets/layouts')), directory: widgetsDirectory } : null;
})();
