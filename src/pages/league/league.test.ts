import { test } from 'node:test';
import assert from 'node:assert/strict';
import { computeTable, generateFixtures, type LeagueData } from './store';
import { niceTime, tableMessage } from './whatsapp';

const team = (id: string) => ({ id, name: id, short: id, color: '#000' });
const match = (home: string, hg: number, ag: number, away: string, date: string) => ({ id: `${home}${away}${date}`, home, away, hg, ag, date });
const league = (matches: LeagueData['matches']): LeagueData => ({
  league: { name: 'Test League', season: '2027', win: 3, draw: 1, loss: 0 },
  teams: ['A', 'B', 'C'].map(team), matches, players: [], fixtures: [],
});
const OPTIONS = { start: '2027-01-30', daysBetween: 7, firstKickoff: '20:30', gapMinutes: 45, venue: 'Turf', doubleRound: false };

test('points table: points, then goal difference', () => {
  const rows = computeTable(league([match('A', 1, 0, 'B', '2027-01-01'), match('C', 4, 1, 'B', '2027-01-02'), match('A', 2, 2, 'C', '2027-01-03')]));
  assert.deepEqual(rows.map((r) => [r.team.id, r.pts, r.gd]), [['C', 4, 3], ['A', 4, 1], ['B', 0, -4]]);
  assert.deepEqual(rows[1].form, ['W', 'D']);
});

test('a match of a deleted team is ignored instead of breaking the table', () => {
  assert.equal(computeTable(league([match('A', 5, 0, 'GONE', '2027-01-01')])).every((r) => r.p === 0), true);
});

for (const n of [2, 5, 6]) {
  test(`fixtures for ${n} teams: every pair meets once, nobody plays twice in a round`, () => {
    const ids = Array.from({ length: n }, (_, i) => `T${i}`);
    const list = generateFixtures(ids, OPTIONS);
    assert.equal(new Set(list.map((f) => [f.home, f.away].sort().join('-'))).size, (n * (n - 1)) / 2);
    assert.equal(list.length, (n * (n - 1)) / 2);
    for (const round of new Set(list.map((f) => f.round))) {
      const playing = list.filter((f) => f.round === round).flatMap((f) => [f.home, f.away]);
      assert.equal(new Set(playing).size, playing.length);
    }
  });
}

test('double round swaps home and away; dates and kick-offs step forward', () => {
  const list = generateFixtures(['A', 'B', 'C', 'D'], { ...OPTIONS, doubleRound: true });
  assert.equal(new Set(list.map((f) => `${f.home}>${f.away}`)).size, 12);
  assert.deepEqual([list[0].time, list[1].time], ['20:30', '21:15']);
  assert.equal(list.find((f) => f.round === 2)?.date, '2027-02-06');
});

test('WhatsApp table message and 12-hour times', () => {
  assert.match(tableMessage(league([match('A', 1, 0, 'B', '2027-01-01')])), /1\. A — \*3 pts\*/);
  assert.deepEqual(['00:05', '12:00', '20:30'].map(niceTime), ['12:05 AM', '12:00 PM', '8:30 PM']);
});
