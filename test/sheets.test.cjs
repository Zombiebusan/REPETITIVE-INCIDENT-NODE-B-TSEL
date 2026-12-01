const test = require('node:test');
const assert = require('node:assert/strict');
const { getDashboard, parseCsv } = require('../lib/sheets.cjs');

const broadcast = [
  ['STATUS UPDATE PROGRES REPETITIVE INCIDENT'],
  ['Periode uji | 10:30 WIB'],
  ['AREA', 'REGIONAL', 'BRANCH', 'DONE RECOVERY', '', '', '', '', 'DONE RECOVERY', 'ON PROGRESS', 'NOT YET (WITH PLAN EST)', 'TOTAL'],
  ['', '', '', 'BEFORE NOV'],
  ['PAMASUKA', 'SULBAGSEL', 'BONE', '', '', '', '', '', '1', '', '', '1'],
  ['', '', 'Subtotal SULBAGSEL', '', '', '', '', '', '1', '', '', '1'],
  ['', '', 'KENDARI', '', '', '', '', '', '0', '', '', '0'],
  ['GRAND TOTAL', '', '', '', '', '', '', '', '1', '', '', '1'],
  ['Catatan']
];
const detail = [
  ['Group ID', 'BRANCH 2', 'Site Impact', 'Total Kejadian', 'SEGMEN ALPRO VALIDASI BRANCH',
    'UPDATE PROGRES ACTUAL', 'ESTIMASI PROGRES\n(Target Pengerjaan)', 'KETERANGAN KENAPA TERJADI REPETITIVE GANGGUAN',
    'LINK SEGMENT\nCth : abc', 'EST UNIT RECOVER\n(Tim yang mengerjakan)', 'RC Dominant', 'Solution Dominant',
    'TGL INSTALASI RECOVERY / PERMANEN (DD/MM/YY)', 'Jumlah Site Impact'],
  ['G1', 'BONE', 'A;B', '1.234', 'DISTRIBUSI', 'DONE OMZET', '', 'kata "uji",\nlanjutan', '', '', '', '', '', '2'],
  ['G1', 'BONE', 'C', '2', '', 'STATUS BARU'],
  ['', '']
];
const csv = rows => rows.map(row => row.map(v => `"${v.replaceAll('"', '""')}"`).join(',')).join('\r\n');
const mock = async url => new Response(csv(url.searchParams.get('gid') === '699973240' ? broadcast : detail), {
  headers: { 'content-type': 'text/csv' }
});

test('parser preserves commas, quotes, line breaks and empty columns', () => {
  assert.deepEqual(parseCsv('\uFEFFA,"b,b","foo""bar\nbaz",\r\n'), [['A', 'b,b', 'foo"bar\nbaz', '']]);
  assert.throws(() => parseCsv('A,"truncated'), /terpotong/);
});

test('combines live tabs and reports mismatches without discarding segments', async () => {
  const { S, D, period, warnings } = await getDashboard(async url => {
    if (url.searchParams.get('gid') === '699973240') assert.equal(url.searchParams.get('range'), 'M:Y');
    return mock(url);
  });
  assert.equal(period, 'Periode uji | 10:30 WIB');
  assert.deepEqual(S, [['PAMASUKA', 'SULBAGSEL', 'BONE', 1, 0, 0, 1], ['PAMASUKA', 'SULBAGSEL', 'KENDARI', 0, 0, 0, 0]]);
  assert.equal(D.length, 2);
  assert.equal(D[0][2], 1234);
  assert.equal(D[0][6], 'kata "uji",\nlanjutan');
  assert.equal(D[1][4], 'STATUS BARU');
  assert.match(warnings.join('\n'), /tidak dikenali: STATUS BARU/);
  assert.match(warnings.join('\n'), /Group ID berulang/);
  assert.match(warnings.join('\n'), /Nasional \(Broadcast vs Detail\): TOTAL 1 vs 2/);
  assert.doesNotMatch(warnings.join('\n'), /NOK \d/);
});

test('rejects non-CSV responses instead of displaying stale data as live', async () => {
  await assert.rejects(getDashboard(async () => new Response('<html>Sign in</html>')), /tidak mengirim CSV/);
});
