import { useIsFocused } from 'expo-router';
import { createElement, useCallback, useEffect, useSyncExternalStore } from 'react';
import { Platform } from 'react-native';
import { makeMutable, SensorType, useAnimatedReaction, useAnimatedSensor, useFrameCallback, useSharedValue, type FrameInfo, type SharedValue } from 'react-native-reanimated';
import { useReducedMotion } from './feel';

/** How the phone leans, -1 to 1 each way, and a clock in seconds. All of it lives on the drawing thread. */
export type Motion = { x: SharedValue<number>; y: SharedValue<number>; clock: SharedValue<number>; still: boolean };

const FULL = 0.42; // about 24 degrees of tilt gives the whole effect
const SIGN = Platform.OS === 'ios' ? 1 : -1; // the two systems point gravity opposite ways

// Which way is down, for every page that asks. The sensor runs only while one of them is on show: Reanimated's own hook keeps
// it running until the page is gone for good, which for the home page is never. So it sits in a part that comes and goes.
const NOWHERE = { x: 0, y: 0, z: 0 };
const down = makeMutable(NOWHERE);
let wanted = 0;
const watchers = new Set<() => void>();
const want = (change: 1 | -1) => {
  wanted += change;
  watchers.forEach((tell) => tell());
};
const watch = (tell: () => void) => {
  watchers.add(tell);
  return () => void watchers.delete(tell);
};

/** Stands at the app's root, shows nothing, and reads the sensor while a page on show follows the tilt. */
export const TiltReader = () => (useSyncExternalStore(watch, () => wanted > 0, () => false) ? createElement(Reader) : null);

function Reader() {
  // Gravity needs no permission: it says which way is down, and nothing about where the phone is.
  const { sensor } = useAnimatedSensor(SensorType.GRAVITY, { interval: 33 });
  useAnimatedReaction(() => sensor.value, ({ x, y, z }) => { down.value = { x, y, z }; });
  // Forgets the last reading, so that a page never starts from how the phone was held before.
  useEffect(() => () => {
    sensor.value = { ...NOWHERE, interfaceOrientation: 0 };
    down.value = NOWHERE;
  }, [sensor]);
  return null;
}

/**
 * Reads the tilt while the page is on show. However the phone is held counts as level: the resting place follows slowly.
 * When nobody moves it, the picture breathes on its own. With Reduce Motion on, nothing moves at all.
 */
export function useMotion(): Motion {
  const x = useSharedValue(0);
  const y = useSharedValue(0);
  const clock = useSharedValue(0);
  const own = useSharedValue({ started: false, roll: 0, pitch: 0, tiltX: 0, tiltY: 0, quiet: 9, idle: 0 });
  const still = useReducedMotion();
  const focused = useIsFocused();

  // Kept the same between renders, or it would be taken off and put back on every time the page changes.
  const step = useCallback(({ timeSincePreviousFrame: gap }: FrameInfo) => {
    'worklet';
    const dt = Math.min(0.05, (gap ?? 16) / 1000);
    const me = { ...own.value };
    // Back from another page or app: the phone may be held differently now.
    if (gap === null || gap > 1000) me.started = false;
    const g = down.value;
    const size = Math.hypot(g.x, g.y, g.z);
    if (size > 1) {
      const roll = Math.asin(Math.max(-1, Math.min(1, (SIGN * g.x) / size)));
      const pitch = Math.asin(Math.max(-1, Math.min(1, (-SIGN * g.z) / size)));
      if (!me.started) Object.assign(me, { started: true, roll, pitch });
      me.roll += (roll - me.roll) * dt * 0.35;
      me.pitch += (pitch - me.pitch) * dt * 0.35;
      const wantX = Math.max(-1, Math.min(1, (roll - me.roll) / FULL));
      const wantY = Math.max(-1, Math.min(1, (pitch - me.pitch) / FULL));
      const ease = Math.min(1, dt * 9);
      const [stepX, stepY] = [(wantX - me.tiltX) * ease, (wantY - me.tiltY) * ease];
      me.quiet = Math.abs(stepX) + Math.abs(stepY) > 0.004 ? 0 : me.quiet + dt;
      me.tiltX += stepX;
      me.tiltY += stepY;
    }
    me.idle += ((me.quiet > 1.6 ? 1 : 0) - me.idle) * Math.min(1, dt * 1.2);
    own.value = me;
    clock.value += dt;
    x.value = Math.max(-1, Math.min(1, me.tiltX + Math.sin(clock.value * 0.62) * 0.34 * me.idle));
    y.value = Math.max(-1, Math.min(1, me.tiltY + Math.sin(clock.value * 0.43 + 1) * 0.24 * me.idle));
  }, [own, clock, x, y]);
  const loop = useFrameCallback(step, false);

  const on = focused && !still;
  useEffect(() => {
    loop.setActive(on);
    if (still) x.value = y.value = 0;
  }, [on, still, loop, x, y]);
  useEffect(() => {
    if (!on) return;
    want(1);
    return () => want(-1);
  }, [on]);

  return { x, y, clock, still };
}
