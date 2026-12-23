import * as Notifications from 'expo-notifications';
import { useEffect, useRef } from 'react';
import { Platform } from 'react-native';
import { EVENTS } from './events';
import { cardLines, upcoming, whatHappened, yearText, type HistoryEvent, type Pace } from './schedule.ts';

// iOS keeps at most 64 waiting notifications per app. A few are left spare for the test one.
const MAX_WAITING = 60;

const supported = Platform.OS !== 'web';

if (supported) {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
}

const contentFor = (event: HistoryEvent) => {
  const { headline, support } = cardLines(event);
  const year = yearText(event.year);
  return {
    title: event.lead ? headline : year,
    body: event.lead ? `${year}: ${whatHappened(event)}` : [headline, support].filter(Boolean).join('. '),
    data: { id: event.id },
  };
};

export async function askPermission(): Promise<boolean> {
  if (!supported) return false;
  const now = await Notifications.getPermissionsAsync();
  if (now.granted) return true;
  if (!now.canAskAgain) return false;
  return (await Notifications.requestPermissionsAsync()).granted;
}

export async function isAllowed(): Promise<boolean> {
  return supported && (await Notifications.getPermissionsAsync()).granted;
}

// Runs one at a time, so two quick changes can't leave a mix of both schedules behind.
let queue: Promise<void> = Promise.resolve();

/** Replaces everything waiting with the next events at this pace, or with nothing when off. */
export function reschedule(pace: Pace, on: boolean): Promise<void> {
  const run = async () => {
    if (!supported) return;
    await Notifications.cancelAllScheduledNotificationsAsync();
    if (!on || !(await isAllowed())) return;
    for (const slot of upcoming(new Date(), pace, EVENTS, MAX_WAITING)) {
      await Notifications.scheduleNotificationAsync({
        content: contentFor(slot.event),
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: slot.at },
      });
    }
  };
  queue = queue.then(run, run);
  return queue;
}

export async function sendTest(event: HistoryEvent): Promise<void> {
  if (!supported) return;
  await Notifications.scheduleNotificationAsync({
    content: contentFor(event),
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: new Date(Date.now() + 10_000) },
  });
}

/** Calls `open` with the event id once for each notification the person taps, including the one that started the app. */
export function useOpenFromNotification(open: (id: string) => void): void {
  const latest = useRef(open);
  latest.current = open;
  useEffect(() => {
    if (!supported) return;
    const handle = (response: Notifications.NotificationResponse) => {
      const id = response.notification.request.content.data?.id;
      if (typeof id === 'string') latest.current(id);
    };
    const first = Notifications.getLastNotificationResponse();
    if (first) {
      Notifications.clearLastNotificationResponse();
      handle(first);
    }
    const sub = Notifications.addNotificationResponseReceivedListener((response) => {
      Notifications.clearLastNotificationResponse();
      handle(response);
    });
    return () => sub.remove();
  }, []);
}
