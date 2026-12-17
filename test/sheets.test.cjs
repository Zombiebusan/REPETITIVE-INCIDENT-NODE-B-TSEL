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
    'TGL INSTALASI RECOVERY / PERMANEN (DD/MM/YY)', 'Jumlah Site Impact', 'Support Needed', 'Keterangan'],
  ['G1', 'BONE', 'A;B', '1.234', 'DISTRIBUSI', 'DONE OMZET', '', 'kata "uji",\nlanjutan', '', '', '', '', '', '2', 'Nilai dari kolom lama', 'Dukungan tim area'],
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
    if (url.searchParams.get('gid') === '699973240') assert.equal(url.searchParams.has('range'), false);
    return mock(url);
  });
  assert.equal(period, 'Periode uji | 10:30 WIB');
  assert.deepEqual(S, [['PAMASUKA', 'SULBAGSEL', 'BONE', 1, 0, 0, 1, 0], ['PAMASUKA', 'SULBAGSEL', 'KENDARI', 0, 0, 0, 0, 0]]);
  assert.equal(D.length, 2);
  assert.equal(D[0][2], 1234);
  assert.equal(D[0][6], 'kata "uji",\nlanjutan');
  assert.equal(D[0][14], 'Dukungan tim area');
  assert.equal(D[1][4], 'STATUS BARU');
  assert.match(warnings.join('\n'), /tidak dikenali: STATUS BARU/);
  assert.match(warnings.join('\n'), /Group ID berulang/);
  assert.match(warnings.join('\n'), /Nasional \(Broadcast vs Detail\): TOTAL 1 vs 2/);
  assert.doesNotMatch(warnings.join('\n'), /NOK \d/);
});

test('locates the shifted Broadcast summary beside a pivot, keeping Kendala separate', async () => {
  const shifted = [
    ['PIVOT', '', '', '', 'STATUS UPDATE'],
    ['COUNTA', '', '', '', 'Periode 1 Desember 2026 | 15:30 WIB'],
    ['AREA', 'BRANCH 2', 'NOK', 'Grand Total', 'AREA', 'REGIONAL', 'BRANCH', 'DONE RECOVERY', 'DONE RECOVERY', 'ON PROGRESS', 'KENDALA PROGRESS', 'NOT YET\n (WITH PLAN EST)', 'TOTAL'],
    ['', '', '', '', 'PAMASUKA', 'SULBAGSEL', 'BONE', '', '1', '', '1', '', '2'],
    ['Grand Total', '', '', '2'],
    ['', '', '', '', 'Grand Total', '', '', '', '1', '', '1', '', '2']
  ];
  const details = [detail[0], ['G1', 'BONE', 'A', '1', '', 'DONE REROUTE'], ['G2', 'BONE', 'B', '1', '', 'KENDALA']];
  const result = await getDashboard(async url => new Response(csv(url.searchParams.get('gid') === '0' ? details : shifted), {
    headers: { 'content-type': 'text/csv' }
  }));
  assert.deepEqual(result.S, [['PAMASUKA', 'SULBAGSEL', 'BONE', 1, 0, 0, 2, 1]]);
  assert.equal(result.period, 'Periode 1 Desember 2026 | 15:30 WIB');
  assert.deepEqual(result.warnings, []);
});

test('rejects non-CSV responses instead of displaying stale data as live', async () => {
  await assert.rejects(getDashboard(async () => new Response('<html>Sign in</html>')), /tidak mengirim CSV/);
});

test('matches a Broadcast total that excludes Kendala against the same detail scope', async () => {
  const rows = [
    ['STATUS UPDATE'],
    ['Periode 10 Desember 2026 | 17:00 WIB'],
    ['AREA', 'REGIONAL', 'BRANCH', 'DONE RECOVERY', 'ON PROGRESS', 'KENDALA ', 'NOT YET', 'TOTAL (ORDER NON KENDALA)'],
    ['AREA A', 'SULBAGSEL', 'BONE', '1', '', '1', '', '1'],
    ['GRAND TOTAL', '', '', '1', '', '1', '', '1']
  ];
  const details = [detail[0], ['G1', 'BONE', 'A', '1', '', 'DONE PERMANEN'], ['G2', 'BONE', 'B', '1', '', 'KENDALA']];
  const result = await getDashboard(async url => new Response(csv(url.searchParams.get('gid') === '0' ? details : rows), {
    headers: { 'content-type': 'text/csv' }
  }));
  assert.equal(result.totalExcludesKendala, true);
  assert.deepEqual(result.S, [['AREA A', 'SULBAGSEL', 'BONE', 1, 0, 0, 1, 1]]);
  assert.deepEqual(result.warnings, []);
});

test('reads the Broadcast Open Order and Assessment FO columns with matching detail statuses', async () => {
  const rows = [
    ['STATUS UPDATE'],
    ['Periode 17 Desember 2026 | 15:30 WIB'],
    ['AREA', 'REGIONAL', 'BRANCH', 'DONE RECOVERY', 'ON PROGRESS', 'KENDALA ', 'OGP ASSESSMENT FO', 'OPEN ORDER', 'TOTAL\n(ORDER NON KENDALA)'],
    ['4', 'SULBAGSEL', 'BONE', '1', '1', '1', '1', '1', '4'],
    ['GRAND TOTAL', '', '', '1', '1', '1', '1', '1', '4']
  ];
  const details = [detail[0], ...['DONE PERMANEN', 'ON PROGRES', 'KENDALA', 'OGP ASSESSMENT FO', 'ORDER OPEN']
    .map((status, i) => [`G${i}`, 'BONE', `Site ${i}`, '1', '', status])];
  const result = await getDashboard(async url => new Response(csv(url.searchParams.get('gid') === '0' ? details : rows), {
    headers: { 'content-type': 'text/csv' }
  }));
  assert.deepEqual(result.S, [['4', 'SULBAGSEL', 'BONE', 1, 2, 1, 4, 1]]);
  assert.equal(result.D.at(-1)[4], 'ORDER OPEN');
  assert.deepEqual(result.warnings, []);
});
