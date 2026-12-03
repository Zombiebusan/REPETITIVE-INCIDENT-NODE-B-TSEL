const assert = require('node:assert/strict');
const test = require('node:test');
const { exportHtml } = require('../scripts/build.cjs');

test('HTML export embeds data safely and needs no external scripts', () => {
  const data = {
    S: [['AREA', 'SULBAGSEL', 'BONE', 1, 0, 0, 1, 0]],
    D: [['BONE', '</script><script>alert(1)</script>']],
    period: 'Periode uji',
    checkedAt: '2026-12-03T08:00:00.000Z',
    warnings: []
  };
  const html = exportHtml(data);
  const payload = html.match(/<script type="application\/json" id="snapshot-data">([\s\S]*?)<\/script>/)[1];
  assert.deepEqual(JSON.parse(payload), data);
  assert.doesNotMatch(payload, /<\/script>/i);
  assert.doesNotMatch(html, /<script\s+src=|id="logout"/);
  assert.match(html, /presentDashboard\(snapshot\)/);
});
