import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { SCENES, sceneSvg } from '../src/lib/scenes.ts';
import { daysIn, daysUntil, isDate, keyFor } from '../src/lib/calendar.ts';
import type { Chain } from '../src/lib/chains.ts';
import { cardLines, clock, currentIndex, dayKey, slotsFor, upcoming, whatHappened, yearText, type EventsByDay } from '../src/lib/schedule.ts';

const chains: Chain[] = JSON.parse(readFileSync(new URL('../src/data/chains.json', import.meta.url), 'utf8'));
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

test('every day of a leap year has three different events, each led by its link to today', () => {
  for (let n = 0; n < 366; n++) {
    const day = new Date(2028, 0, 1 + n);
    const list = slotsFor(day, 'three', events).map((s) => s.event);
    assert.equal(new Set(list.map((e) => e.id)).size, 3, dayKey(day));
    for (const event of list) assert.ok(event.title && event.lead, event.id);
  }
});

test('no unchecked text is in the app', () => {
  for (const event of Object.values(events).flat()) assert.ok(!event.credit, event.id);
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

test('every drawing made for one event is used by exactly that event', () => {
  const drawings = Object.keys(SCENES).filter((name) => /^\d\d-\d\d_/.test(name));
  assert.ok(drawings.length >= 420);
  const all = Object.values(events).flat();
  for (const name of drawings) {
    const users = all.filter((event) => event.scene === name);
    assert.equal(users.length, 1, name);
    assert.equal(name, `${users[0].date}_${users[0].year}`);
  }
  for (const event of all) assert.ok(!event.scene || event.scene in SCENES, event.id);
});

test('drawings are complete and keep their gradient names apart', () => {
  for (const name of Object.keys(SCENES)) {
    const svg = sceneSvg(name, 'x1');
    assert.doesNotMatch(svg, /undefined|NaN|\[object/, name);
    const ids = new Set([...svg.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]));
    for (const [, used] of svg.matchAll(/url\(#([^)]+)\)/g)) assert.ok(ids.has(used), `${name}: ${used}`);
  }
});

test('every day that can be looked up has events', () => {
  let count = 0;
  for (let month = 1; month <= 12; month++) {
    for (let day = 1; day <= daysIn(month); day++) {
      const key = keyFor(month, day);
      assert.ok(isDate(key) && events[key].length >= 3, key);
      count++;
    }
  }
  assert.equal(count, 366);
  for (const wrong of ['02-30', '13-01', '00-10', '1-1', '', undefined]) assert.ok(!isDate(wrong));
});

test('countdowns to a date turn over with the year', () => {
  assert.equal(daysUntil('12-23', at(23, 59)), 0);
  assert.equal(daysUntil('12-28', at(9)), 5);
  assert.equal(daysUntil('12-22', at(9)), 364);
  assert.equal(daysUntil('02-29', new Date(2027, 1, 27)), 2); // 1 March, as 2027 has no 29th
  assert.equal(daysUntil('02-29', new Date(2028, 1, 27)), 2);
});

test('every chain starts with an event, ends today and has a picture for each step', () => {
  const byId = new Map(Object.values(events).flat().map((event) => [event.id, event]));
  for (const chain of chains) {
    assert.equal(chain.steps[0].event_id, chain.start_event, chain.id);
    assert.equal(chain.steps.at(-1)!.when, 'Today', chain.id);
    chain.steps.forEach((step, i) => {
      const name = `${chain.id} ${i + 1}`;
      const event = step.event_id ? byId.get(step.event_id) : undefined;
      assert.ok(event ? event.scene : step.scene && step.scene in SCENES, name);
      assert.equal(!step.link, i === 0, name);
      for (const [, url] of step.sources) assert.match(url, /^https:\/\//);
    });
  }
});
