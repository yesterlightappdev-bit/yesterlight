import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';
import { askPermission, isAllowed, reschedule } from './notifications';

type Settings = {
  lockScreen: boolean;
  /** Resolves to false when the phone's own settings block notifications. */
  setLockScreen: (on: boolean) => Promise<boolean>;
  now: Date;
};

const KEY = 'settings-v1';
const Context = createContext<Settings | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [lockScreen, setLockScreenState] = useState(false);
  const [now, setNow] = useState(() => new Date());
  const [ready, setReady] = useState(false);
  const latest = useRef(lockScreen);
  latest.current = lockScreen;

  useEffect(() => {
    (async () => {
      try {
        const saved = JSON.parse((await AsyncStorage.getItem(KEY)) ?? '{}');
        if (saved.lockScreen === true) setLockScreenState(await isAllowed());
      } catch {
        // Unreadable settings: carry on with the defaults.
      }
      setReady(true);
    })();
  }, []);

  useEffect(() => {
    if (!ready) return;
    AsyncStorage.setItem(KEY, JSON.stringify({ lockScreen })).catch(() => {});
    reschedule(lockScreen).catch(() => {});
  }, [ready, lockScreen]);

  // Coming back to the app moves the clock on and tops up the waiting notifications.
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30_000);
    const sub = AppState.addEventListener('change', (state) => {
      if (state !== 'active') return;
      setNow(new Date());
      if (latest.current) reschedule(true).catch(() => {});
    });
    return () => {
      clearInterval(timer);
      sub.remove();
    };
  }, []);

  const setLockScreen = async (on: boolean) => {
    if (on && !(await askPermission())) return false;
    setLockScreenState(on);
    return true;
  };

  if (!ready) return null;
  return (
    <Context.Provider value={{ lockScreen, setLockScreen, now }}>{children}</Context.Provider>
  );
}

export function useSettings(): Settings {
  const value = useContext(Context);
  if (!value) throw new Error('useSettings needs SettingsProvider above it');
  return value;
}
