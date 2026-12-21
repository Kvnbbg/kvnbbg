import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { decode, segments, summarize, toCsv } from './series.mjs';

const archive = JSON.parse(await readFile(new URL('./noaa.json', import.meta.url), 'utf8'));

test('both days contain 240 unique official La Jolla intervals', () => {
  const { byDay } = decode(archive);
  assert.deepEqual([...byDay.keys()], ['2026-11-15', '2026-11-16']);
  for (const rows of byDay.values()) {
    assert.equal(rows.length, 240);
    assert.deepEqual(summarize(rows), { count: 240, omitted: 0, missing: 0,
      min: Math.min(...rows.map(r => r.value)), max: Math.max(...rows.map(r => r.value)) });
  }
  assert.equal(byDay.get('2026-11-15')[0].value, 23.7);
  assert.equal(byDay.get('2026-11-16').at(-1).time, '2026-11-16 23:54');
});

test('missing samples and flagged samples split the chart and never backfill', () => {
  const changed = structuredClone(archive);
  changed.rows.splice(1, 1);
  changed.rows[2][2] = '1,0,0';
  const rows = decode(changed).byDay.get('2026-11-15');
  const spans = segments(rows);
  assert.equal(spans.length, 3);
  assert.deepEqual(spans.map(group => group[0].time.slice(11)), ['00:00', '00:12', '00:24']);
  assert.equal(summarize(rows).missing, 1);
  assert.equal(summarize(rows).omitted, 1);
});

test('duplicate, out-of-cadence, impossible source day or alternate origin are rejected', () => {
  const duplicate = structuredClone(archive);
  duplicate.rows.push(duplicate.rows[0]);
  assert.throws(() => decode(duplicate), /Horodatage/);
  const out = structuredClone(archive);
  out.rows[0][0] = '2026-11-15 00:01';
  assert.throws(() => decode(out), /Horodatage/);
  const source = structuredClone(archive);
  source.sources[0][1] = source.sources[0][1].replace('api.tidesandcurrents.noaa.gov','example.org');
  assert.throws(() => decode(source), /Provenance/);
});

test('CSV keeps flags and UTC, exports only the selected real day', () => {
  const rows = decode(archive).byDay.get('2026-11-16');
  const csv = toCsv(rows, archive.metadata.id);
  assert.equal(csv.trimEnd().split('\r\n').length, 241);
  assert.match(csv, /"9410230","2026-11-16T00:00:00Z","[\d.]+","0,0,0"/);
  assert.doesNotMatch(csv, /2026-11-15/);
});

test('an entirely absent day has no min or max', () => {
  assert.deepEqual(summarize([]), {count:0, omitted:0, missing:240, min:null, max:null});
});
