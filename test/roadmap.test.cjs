const test = require('node:test');
const assert = require('node:assert/strict');
const roadmap = require('../scripts/roadmap.js');

test('reschedules only NOK after the target week and resolves January after December', () => {
  const report = roadmap.reportDate('Periode 1 Desember 2026 | Waktu Report 10:30 WIB');
  const past = roadmap.target('W4 NOV', report);
  assert.equal(roadmap.status('NOK', past), 'RESCHEDULE');
  assert.equal(roadmap.status('OGP', past), 'OGP');
  assert.equal(roadmap.status('DONE', past), 'DONE');
  assert.equal(roadmap.status('NOK', roadmap.target('W1 DES', report)), 'NOK');
  assert.equal(roadmap.target('W2 JAN', report).label, 'W2 JAN 27');
  assert.equal(roadmap.target('W4 NOV', new Date('2026-11-30')).overdue, false);
  assert.equal(roadmap.target('W4 NOV', null).overdue, false);
});

test('groups planned rows separately from DONE NON WEEK and NO PLAN', () => {
  const report = new Date('2026-12-01');
  const rows = [['NOK', 'W4 NOV'], ['DONE', 'W4 NOV'], ['DONE', 'DONE PERMANEN'], ['NOK', '']];
  const groups = roadmap.build(rows, r => r[0], r => roadmap.target(r[1], report));
  assert.deepEqual(groups.map(g => g.label), ['W4 NOV', 'DONE NON WEEK', 'NO PLAN']);
  assert.deepEqual([...groups[0].counts], [['RESCHEDULE', 1], ['DONE', 1]]);
  assert.equal(groups[0].rows.size, 2);
});
