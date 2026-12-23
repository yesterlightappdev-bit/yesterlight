import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { SCENES } from '../src/lib/scenes.ts';
import { cardLines, clock, currentIndex, dayKey, slotsFor, upcoming, whatHappened, yearText, type EventsByDay } from '../src/lib/schedule.ts';

const events: EventsByDay = JSON.parse(readFileSync(new URL('../src/data/events.json', import.meta.url), 'utf8'));
const at = (h: number, m = 0) => new Date(2026, 11, 23, h, m);

test('three a day changes at 8:00, 13:00 and 18:00', () => {
  const slots = slotsFor(at(12), 'three', events);
  assert.deepEqual(slots.map((s) => clock(s.at)), ['8:00', '13:00', '18:00']);
  assert.deepEqual(slots.map((s) => s.event.year), [1947, 1954, 1986]);
  assert.equal(currentIndex(slots, at(6)), 0);
  assert.equal(currentIndex(slots, at(12, 59)), 0);
  assert.equal(currentIndex(slots, at(13)), 1);
  assert.equal(currentIndex(slots, at(23)), 2);
});

test('upcoming skips what has passed and carries on into the new year', () => {
  const next = upcoming(at(13), 'three', events, 60);
  assert.equal(next.length, 60);
  assert.equal(next[0].event.year, 1986);
  assert.equal(dayKey(next[1].at), '12-24');
  assert.ok(next.some((s) => s.at.getFullYear() === 2027));
  assert.ok(next.every((s, i) => s.at > at(13) && (i === 0 || s.at > next[i - 1].at)));
  assert.ok(next.every((s) => s.event.date === dayKey(s.at)));
});

test('every day of a leap year has at least three different events at every pace', () => {
  for (let n = 0; n < 366; n++) {
    const day = new Date(2028, 0, 1 + n);
    assert.ok(slotsFor(day, 'hourly', events).length >= 3, dayKey(day));
    const ids = slotsFor(day, 'hourly', events).map((s) => s.event.id);
    assert.equal(new Set(ids).size, ids.length);
  }
});

test('every event can be shown', () => {
  for (const event of Object.values(events).flat()) {
    assert.ok(event.story[0] && event.category && Number.isInteger(event.year), event.id);
    assert.ok(whatHappened(event).length <= 121, event.id);
    for (const [, url] of event.sources) assert.match(url, /^https:\/\//);
  }
});

test('years read naturally', () => {
  assert.equal(yearText(-44), '44 BC');
  assert.equal(yearText(79), 'AD 79');
  assert.equal(yearText(1947), '1947');
});

test('for the first two weeks every card at three a day leads with the link to today', () => {
  for (let n = 0; n < 15; n++) {
    for (const { event } of slotsFor(new Date(2026, 11, 23 + n), 'three', events)) {
      assert.ok(event.lead && event.lead.length <= 90, event.id);
      assert.equal(cardLines(event).headline, event.lead);
      assert.equal(cardLines(event).support, event.title);
    }
  }
});

test('the first card of every day in January leads with the link to today', () => {
  for (let n = 1; n <= 31; n++) {
    assert.ok(slotsFor(new Date(2027, 0, n), 'one', events)[0].event.lead, `${n} January`);
  }
});

test('a link to today is only shown when it has a headline of its own', () => {
  for (const event of Object.values(events).flat()) {
    if (event.today) assert.ok(event.lead, event.id);
    if (event.lead) assert.ok(event.lead.length <= 90, event.id);
  }
});

test('every front screen in the first two weeks has a drawing made for its own event', () => {
  const used = new Set<string>();
  for (let n = 0; n < 15; n++) {
    for (const { event } of slotsFor(new Date(2026, 11, 23 + n), 'three', events)) {
      assert.ok(event.scene && event.scene in SCENES, event.id);
      assert.ok(!used.has(event.scene), `${event.scene} is used twice`);
      used.add(event.scene);
    }
  }
});
