import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { isDate } from './calendar';
import { findEvent } from './events';

export type OwnDate = { date: string; name: string };
type Shelf = {
  /** Event ids, newest first. */
  favourites: string[];
  toggleFavourite: (id: string) => void;
  /** The person's own birthdays and anniversaries. They are stored on this phone and sent nowhere. */
  dates: OwnDate[];
  saveDate: (date: string, name: string) => void;
  removeDate: (date: string) => void;
};

const KEY = 'shelf-v1';
const Context = createContext<Shelf | null>(null);

export function ShelfProvider({ children }: { children: ReactNode }) {
  const [favourites, setFavourites] = useState<string[]>([]);
  const [dates, setDates] = useState<OwnDate[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const saved = JSON.parse((await AsyncStorage.getItem(KEY)) ?? '{}');
        if (Array.isArray(saved.favourites)) setFavourites(saved.favourites.filter((id: unknown) => typeof id === 'string' && findEvent(id)));
        if (Array.isArray(saved.dates)) setDates(saved.dates.filter((d: OwnDate) => isDate(d?.date) && typeof d.name === 'string'));
      } catch {
        // Unreadable: start with an empty shelf.
      }
      setReady(true);
    })();
  }, []);

  useEffect(() => {
    if (ready) AsyncStorage.setItem(KEY, JSON.stringify({ favourites, dates })).catch(() => {});
  }, [ready, favourites, dates]);

  const value: Shelf = {
    favourites,
    toggleFavourite: (id) => setFavourites((list) => (list.includes(id) ? list.filter((x) => x !== id) : [id, ...list])),
    dates,
    saveDate: (date, name) => setDates((list) => [...list.filter((d) => d.date !== date), { date, name }]),
    removeDate: (date) => setDates((list) => list.filter((d) => d.date !== date)),
  };
  if (!ready) return null;
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useShelf(): Shelf {
  const value = useContext(Context);
  if (!value) throw new Error('useShelf needs ShelfProvider above it');
  return value;
}
