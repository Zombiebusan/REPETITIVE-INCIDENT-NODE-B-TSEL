const SOURCE = 'https://docs.google.com/spreadsheets/d/1eGAs4UyzqeV44dNDHMsO_kgFMn32pF6qPPjivF915g0';
const norm = value => String(value ?? '').trim().replace(/\s+/g, ' ').toUpperCase();
const STATUSES = new Map([
  ...['DONE PERMANEN BNOV', 'DONE PERMANEN', 'DONE OMZET', 'DONE PERANGKAT', 'DONE ACT LAINNYA', 'DONE REROUTE'].map(s => [s, 'DONE']),
  ['ON PROGRES', 'OGP'],
  ['OGP ASSESSMENT FO', 'OGP'],
  ['KENDALA', 'KENDALA'],
  ['NOK', 'NOK'],
  ['ORDER OPEN', 'NOK'],
  ['OPEN ORDER', 'NOK']
]);

function parseCsv(csv) {
  const rows = [];
  let row = [], field = '', quoted = false;
  csv = csv.replace(/^\uFEFF/, '');
  for (let i = 0; i < csv.length; i++) {
    const c = csv[i];
    if (quoted) {
      if (c === '"' && csv[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"' && !field) {
      quoted = true;
    } else if (c === ',') {
      row.push(field);
      field = '';
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && csv[i + 1] === '\n') i++;
      rows.push([...row, field]);
      row = [];
      field = '';
    } else {
      field += c;
    }
  }
  if (quoted) throw new Error('CSV terpotong.');
  if (row.length || field) rows.push([...row, field]);
  return rows;
}

function count(value) {
  const text = String(value ?? '').trim();
  if (!text) return 0;
  if (!/^\d+$|^\d{1,3}(?:[.,]\d{3})+$/.test(text)) return null;
  const result = Number(text.replace(/[.,]/g, ''));
  return Number.isSafeInteger(result) ? result : null;
}

function readBroadcast(rows) {
  const header = rows.findIndex(row => ['AREA', 'REGIONAL', 'BRANCH'].every(label => row.some(cell => norm(cell) === label)));
  const labels = rows[header]?.map(norm) ?? [];
  const branchCol = labels.indexOf('BRANCH');
  const areaCol = labels.lastIndexOf('AREA', branchCol);
  const regionCol = labels.indexOf('REGIONAL');
  const afterBranch = predicate => labels.findIndex((cell, i) => i > branchCol && predicate(cell));
  const ogp = afterBranch(cell => cell === 'ON PROGRESS');
  const done = labels.lastIndexOf('DONE RECOVERY', ogp);
  const assessment = afterBranch(cell => cell === 'OGP ASSESSMENT FO');
  const nok = afterBranch(cell => cell.startsWith('NOT YET') || ['NOK', 'OPEN ORDER', 'ORDER OPEN'].includes(cell));
  const total = afterBranch(cell => /^TOTAL(?:\s*\(ORDER NON KENDALA\))?$/.test(cell));
  const totalExcludesKendala = labels[total]?.includes('NON KENDALA') ?? false;
  const kendala = afterBranch(cell => cell === 'KENDALA PROGRESS' || cell === 'KENDALA');
  const period = rows.slice(0, Math.max(header, 0)).reverse().find(row => /^PERIODE\b/.test(norm(row[areaCol])))?.[areaCol].trim();
  if (areaCol < 0 || !period || done <= branchCol || [ogp, nok, total].includes(-1)) {
    throw new Error('Header atau periode tabel Broadcast tidak ditemukan.');
  }
  const readCounts = row => {
    const [doneCount, ogpCount, nokCount, totalCount, kendalaCount, assessmentCount] =
      [done, ogp, nok, total, kendala, assessment].map(i => i < 0 ? 0 : count(row[i]));
    return [doneCount, ogpCount === null || assessmentCount === null ? null : ogpCount + assessmentCount,
      nokCount, totalCount, kendalaCount];
  };
  const S = [], names = new Set();
  let area = '', region = '', officialTotal;
  for (const row of rows.slice(header + 1)) {
    if ([areaCol, regionCol, branchCol].some(i => norm(row[i]) === 'GRAND TOTAL')) {
      if (norm(row[total])) officialTotal = readCounts(row);
      break;
    }
    const branch = norm(row[branchCol]);
    if (!branch || /^(SUB\s*TOTAL|TOTAL|CATATAN|NOTE)(?:\s|:|$)/.test(branch)) continue;
    const counts = readCounts(row);
    if (!norm(row[total]) || counts.includes(null)) {
      throw new Error('Jumlah program pada baris branch Broadcast tidak valid.');
    }
    if (norm(row[areaCol]) && norm(row[areaCol]) !== area) { area = norm(row[areaCol]); region = ''; }
    region = norm(row[regionCol]) || region;
    if (!area || !region || names.has(branch)) throw new Error('Mapping branch Broadcast tidak unik/lengkap.');
    names.add(branch);
    S.push([area, region, branch, ...counts]);
  }
  if (!S.length || !officialTotal || officialTotal.includes(null)) {
    throw new Error('Branch atau Grand Total Broadcast tidak ditemukan.');
  }
  return { S, period, officialTotal, totalExcludesKendala };
}

const detailLabels = [
  'BRANCH 2', 'Site Impact', 'Total Kejadian', 'SEGMEN ALPRO VALIDASI BRANCH',
  'UPDATE PROGRES ACTUAL', 'ESTIMASI PROGRES (TARGET PENGERJAAN)',
  'KETERANGAN KENAPA TERJADI REPETITIVE GANGGUAN', 'LINK SEGMENT CTH :',
  'EST UNIT RECOVER (TIM YANG MENGERJAKAN)', 'RC Dominant', 'Solution Dominant',
  'Group ID', 'TGL INSTALASI RECOVERY / PERMANEN', 'Jumlah Site Impact', 'Keterangan'
];

function readDetails(rows) {
  const header = rows[0]?.map(norm) ?? [];
  const positions = detailLabels.map((label, i) => {
    const expected = norm(label);
    return header.findIndex(v => i === 7 || i === 12 ? v.startsWith(expected) : v === expected);
  });
  const missing = detailLabels.filter((_, i) => positions[i] === -1 && i !== detailLabels.length - 1);
  if (missing.length) {
    throw new Error('Header detail tidak ditemukan: ' + missing.join(', '));
  }
  return rows.slice(1).map(row => positions.map(i => String(row[i] ?? '').trim()))
    // Ignore unused trailing rows; preserve rows even without status or Group ID if they identify a segment.
    .filter(row => [1, 4, 11].some(i => row[i]) || (row[0] && (row[2] || row[3])))
    .map(row => row.map((v, i) => i === 0 ? norm(v) : i === 2 || i === 13 ? (v ? count(v) ?? v : '') : v));
}

function reconcile(S, D, officialTotal, totalExcludesKendala = false) {
  const keys = ['DONE', 'OGP', 'NOK', 'TOTAL', 'KENDALA'];
  const summary = new Map(), detail = new Map(), groupIds = new Map(), unknown = new Map(), unmatched = new Map();
  const warnings = [];
  function add(map, key, values) {
    const totals = map.get(key) || keys.map(() => 0);
    map.set(key, totals.map((v, i) => v + values[i]));
  }
  const regionFor = new Map(S.map(row => [row[2], row[1]]));
  for (const [, region, branch, ...values] of S) {
    for (const key of ['Nasional', `Region ${region}`, `Branch ${branch}`]) add(summary, key, values);
    if (values[0] + values[1] + values[2] + (totalExcludesKendala ? 0 : values[4]) !== values[3]) warnings.push(`Jumlah status Broadcast tidak sama dengan total: ${branch}.`);
  }
  for (const [branch, , , , status, , , , , , , groupId] of D) {
    const stat = STATUSES.get(norm(status));
    if (!stat) unknown.set(norm(status) || '(kosong)', (unknown.get(norm(status) || '(kosong)') || 0) + 1);
    if (groupId) groupIds.set(norm(groupId), (groupIds.get(norm(groupId)) || 0) + 1);
    const region = regionFor.get(branch);
    const values = [+(stat === 'DONE'), +(stat === 'OGP'), +(stat === 'NOK'), +(stat !== 'KENDALA' || !totalExcludesKendala), +(stat === 'KENDALA')];
    add(detail, 'Nasional', values);
    if (region) {
      add(detail, `Region ${region}`, values);
      add(detail, `Branch ${branch}`, values);
    } else {
      unmatched.set(branch || '(kosong)', (unmatched.get(branch || '(kosong)') || 0) + 1);
    }
  }
  if (unknown.size) warnings.push('Status detail tidak dikenali: ' + [...unknown].map(([k, n]) => `${k} (${n})`).join(', ') + '. Tidak dihitung sebagai NOK.');
  if (unmatched.size) warnings.push('Branch detail tanpa mapping Broadcast: ' + [...unmatched].map(([k, n]) => `${k} (${n})`).join(', ') + '.');
  const duplicates = [...groupIds].filter(([, n]) => n > 1);
  if (duplicates.length) warnings.push(`Group ID berulang (baris tetap dipertahankan): ${duplicates.map(([k, n]) => `${k} (${n})`).join(', ')}.`);
  if (summary.get('Nasional').some((value, i) => value !== officialTotal[i])) warnings.push(`Grand Total Broadcast berbeda dari jumlah branch (${keys.join('/')}: ${officialTotal.join('/')} vs ${summary.get('Nasional').join('/')}).`);
  for (const [scope, values] of summary) {
    const actual = detail.get(scope) || keys.map(() => 0);
    const differences = values.flatMap((v, i) => v === actual[i] ? [] : [`${keys[i]} ${v} vs ${actual[i]}`]);
    if (differences.length) warnings.push(`${scope} (Broadcast vs Detail): ${differences.join(', ')}.`);
  }
  return warnings;
}

async function getDashboard(fetcher = fetch) {
  async function getCsv(gid) {
    const url = new URL(`${SOURCE}/export`);
    url.search = new URLSearchParams({ format: 'csv', gid });
    const response = await fetcher(url, { signal: AbortSignal.timeout(20_000) });
    if (!response.ok || !response.headers.get('content-type')?.includes('text/csv')) {
      throw new Error(`Google Sheets tidak mengirim CSV (HTTP ${response.status}, gid=${gid}).`);
    }
    return parseCsv(await response.text());
  }
  const [broadcast, details] = await Promise.all([getCsv('699973240'), getCsv('0')]);
  const { S, period, officialTotal, totalExcludesKendala } = readBroadcast(broadcast);
  const D = readDetails(details);
  const warnings = reconcile(S, D, officialTotal, totalExcludesKendala);
  if (!details[0].some(cell => norm(cell) === 'KETERANGAN')) {
    warnings.push('Kolom Keterangan untuk Support Needed tidak ditemukan di tab detail.');
  }
  return { S, D, period, checkedAt: new Date().toISOString(), warnings, totalExcludesKendala };
}

module.exports = { getDashboard, parseCsv, readBroadcast, readDetails, reconcile, STATUSES };
