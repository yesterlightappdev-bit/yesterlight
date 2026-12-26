import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { LIVELY, QUIET } from '../src/lib/quiet.ts';
import { SCENES, sceneSvg } from '../src/lib/scenes.ts';
import { shapes } from '../src/lib/shapes.ts';
import { daysIn, daysUntil, isDate, keyFor } from '../src/lib/calendar.ts';
import type { Chain } from '../src/lib/chains.ts';
import { cardLines, dayKey, lastDays, slotFor, trailFor, upcoming, whatHappened, yearText, type EventsByDay } from '../src/lib/schedule.ts';
import { DAYS_AHEAD, daysAhead, pictureFile, widgetDay } from '../src/lib/widgetDays.ts';

const chains: Chain[] = JSON.parse(readFileSync(new URL('../src/data/chains.json', import.meta.url), 'utf8'));
const events: EventsByDay = JSON.parse(readFileSync(new URL('../src/data/events.json', import.meta.url), 'utf8'));
const at = (h: number, m = 0) => new Date(2026, 11, 23, h, m);

test('today is the last of the days on the front screen, from midnight on', () => {
  for (const now of [at(0), at(12), at(23, 59)]) {
    const days = lastDays(now, events, 7);
    assert.deepEqual(days.map((s) => dayKey(s.at)), ['12-17', '12-18', '12-19', '12-20', '12-21', '12-22', '12-23']);
    assert.ok(days.every((s) => s.event.date === dayKey(s.at)));
  }
  assert.deepEqual(lastDays(new Date(2028, 2, 1), events, 2).map((s) => dayKey(s.at)), ['02-29', '03-01']);
});

test('one notification a day, at 8:00, carrying on into the new year', () => {
  assert.equal(dayKey(upcoming(at(7, 59), events, 1)[0].at), '12-23');
  const next = upcoming(at(8), events, 60);
  assert.equal(next.length, 60);
  assert.equal(dayKey(next[0].at), '12-24');
  assert.equal(new Set(next.map((s) => s.event.id)).size, 60);
  assert.ok(next.every((s) => s.at.getHours() === 8 && s.event.date === dayKey(s.at)));
  assert.ok(next.some((s) => s.at.getFullYear() === 2027));
});

test('every day of a leap year leads with its link to today', () => {
  for (let n = 0; n < 366; n++) {
    const { event } = slotFor(new Date(2028, 0, 1 + n), events);
    assert.ok(event.title && event.lead, event.id);
    assert.equal(cardLines(event).headline, event.lead);
    assert.equal(cardLines(event).support, event.title);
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

test('a link to today is only shown when it has a headline of its own', () => {
  for (const event of Object.values(events).flat()) {
    if (event.today) assert.ok(event.lead, event.id);
    if (event.lead) assert.ok(event.lead.length <= 90, event.id);
  }
});

test('a drawing made for one event is never used for another', () => {
  const drawings = Object.keys(SCENES).filter((name) => /^\d\d-\d\d_/.test(name));
  assert.ok(drawings.length >= 420);
  const all = Object.values(events).flat();
  for (const name of drawings) {
    const users = all.filter((event) => event.scene === name);
    assert.ok(users.length <= 1, name);
    for (const user of users) assert.equal(name, `${user.date}_${user.year}`);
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
      assert.ok(isDate(key) && events[key].length >= 1, key);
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

test('every chain ends today and has a picture for each step', () => {
  const byId = new Map(Object.values(events).flat().map((event) => [event.id, event]));
  for (const chain of chains) {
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

test('the widgets have an event for each coming day, changing at midnight', () => {
  const now = at(15, 30);
  const days = daysAhead(now, events);
  assert.equal(days.length, DAYS_AHEAD);
  assert.equal(days[0].date, now);
  assert.ok(days.every(({ date, event }) => event.date === dayKey(date)));
  assert.ok(days.slice(1).every(({ date }) => date.getHours() === 0 && date.getMinutes() === 0));
  const all = Object.values(events).flat();
  assert.ok(all.every((e) => /^#[0-9a-f]{6}$/i.test(widgetDay(e).ground))); // the widget adds two more digits for see-through
  assert.ok(all.every((e) => /^[\w.-]+\.jpg$/.test(pictureFile(e, '1.0.0'))));
});

test('every day has a trail, and an event on one says which step it is', () => {
  for (const event of Object.values(events).flat()) {
    const { chain, step } = trailFor(event, chains);
    if (step) assert.equal(chain.steps[step - 1].event_id, event.id);
    else assert.ok(chains.includes(chain) && !chain.steps.some((s) => s.event_id === event.id));
  }
  assert.notEqual(trailFor(events['03-01'][0], chains).chain, trailFor(events['03-02'][0], chains).chain);
});

test('the layers fit every drawing', () => {
  const layers: Record<string, number[][]> = JSON.parse(readFileSync(new URL('../src/data/layers.json', import.meta.url), 'utf8'));
  for (const [name, { art }] of Object.entries(SCENES)) {
    assert.ok(layers[name], `${name} has no layers: run tools/build_layers.mjs`);
    assert.equal(layers[name].reduce((sum, row) => sum + row[7], 0), shapes(art).list.length, `${name} has changed: run tools/build_layers.mjs`);
  }
});

test('someone has decided which days that sound like a loss are quiet', () => {
  const LOSS = /\b(dies?|dead(ly)?|kill(ed|s)|massacre|attacks?|bomb|sinks|genocide|collide|explodes|erupts|bur(ies|ned)|assassinated|stabbed|executed|earthquake|tsunami|famine|plague|slavery|enslaved|hanged|war)\b/i;
  const day = (event: { date: string; year: number }) => `${event.date}_${event.year}`;
  const all = Object.values(events).flat();
  assert.deepEqual(all.filter((e) => (e.category === 'Disasters' || LOSS.test(e.title ?? '')) && !QUIET.has(day(e)) && !LIVELY.has(day(e))).map((e) => `${day(e)} ${e.title}`), []);
});
