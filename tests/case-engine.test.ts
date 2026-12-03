import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { balancedFragment, dailyWindow, dayKey, releasePlan, selectDaily, scoreVerdict, validVerdict } from '../src/server/cases/engine.ts';
import { caseSchema } from '../src/server/cases/schema.ts';

const source = () => JSON.parse(readFileSync('src/server/cases/public/practice.json', 'utf8'));

test('public practice validates and has exactly five distinct records', () => {
  assert.equal(caseSchema.parse(source()).evidence.length, 5);
});

test('duplicate IDs, absent versions, invalid references, unsupported scores and out-of-order scenes fail', () => {
  for (const modify of [
    (record: ReturnType<typeof source>) => { record.evidence[1].id = record.evidence[0].id; },
    (record: ReturnType<typeof source>) => { delete record.brief.version; },
    (record: ReturnType<typeof source>) => { record.solution.lie = ['A', 'B']; },
    (record: ReturnType<typeof source>) => { record.solution.answers.event = 'absent'; },
    (record: ReturnType<typeof source>) => { record.solution.scenes.reverse(); },
    (record: ReturnType<typeof source>) => { record.evidence[0].transcript = ''; },
    (record: ReturnType<typeof source>) => { record.solution.support = [['A', 'C']]; },
  ]) {
    const record = source();
    modify(record);
    assert.equal(caseSchema.safeParse(record).success, false);
  }
});

test('balancing selects five distinct initial fragments, then distributes evenly', () => {
  const ids = ['A','B','C','D','E'];
  const counts: Record<string, number> = {};
  for (let i = 0; i < 55; i++) {
    const id = balancedFragment(ids, counts);
    if (i < 5) assert.equal(counts[id], undefined);
    counts[id] = (counts[id] ?? 0) + 1;
  }
  assert.deepEqual(Object.values(counts), [11, 11, 11, 11, 11]);
});

test('verdict scores are objective and supporting evidence cannot be selected indiscriminately', () => {
  const definition = caseSchema.parse(source());
  const available = new Set(['A','B','C','D','E']);
  const verdict = { lie: 'A', answers: { event: 'display' }, support: ['E', 'B'] };
  assert.equal(validVerdict(definition, verdict, available), true);
  assert.deepEqual(scoreVerdict(definition, verdict), { lie: 40, reconstruction: 40, support: 20, total: 100 });
  assert.equal(scoreVerdict(definition, { ...verdict, support: ['E', 'B', 'D'] }).total, 80);
  assert.equal(validVerdict(definition, { ...verdict, support: [...available] }, available), false);
  assert.equal(validVerdict(definition, verdict, new Set(['A','B'])), false);
});

test('daily release happens before UTC deadline and practice releases are relative to join', () => {
  const date = '2026-12-03';
  const window = dailyWindow(date);
  assert.equal(dayKey(window.closesAt - 1), date);
  assert.equal(dayKey(window.closesAt), '2026-12-04');
  const common = { id: 'test', version: 1, date, number: 1, ...window };
  assert.ok(releasePlan({ ...common, kind: 'daily' }).every((at) => at < window.closesAt));
  assert.deepEqual(releasePlan({ ...common, kind: 'practice' }, 1_000), [16000, 31000, 46000, 61000, 76000]);
});

test('daily scheduling selects a fixed version at the UTC boundary, skips missed days, and exhausts safely', () => {
  const start = '2026-12-03';
  const calendar = { start, cases: [{ id: 'first', version: 1 }, { id: 'second', version: 2 }, { id: 'third', version: 1 }] };
  assert.equal(selectDaily(calendar, Date.parse('2026-12-02T23:59:59Z')), undefined);
  assert.equal(selectDaily(calendar, Date.parse('2026-12-03T00:00:00Z'))?.id, 'first');
  assert.equal(selectDaily(calendar, Date.parse('2026-12-04T00:00:00Z'))?.version, 2);
  assert.equal(selectDaily(calendar, Date.parse('2026-12-05T23:59:59Z'))?.number, 3);
  assert.equal(selectDaily(calendar, Date.parse('2026-12-06T00:00:00Z')), undefined);
});

test('activation during the UTC day starts private and compresses archive releases before midnight', () => {
  const today = '2026-12-03';
  const late = Date.parse('2026-12-03T21:00:00Z');
  const selected = selectDaily({ start: today, firstOpenedAt: late, cases: [{ id: 'first', version: 1 }] }, late);
  assert.ok(selected);
  assert.equal(selected.openedAt, late);
  assert.ok(releasePlan(selected).every((at) => at > late && at < selected.closesAt));
});
