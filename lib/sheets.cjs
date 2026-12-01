const SOURCE = 'https://docs.google.com/spreadsheets/d/1eGAs4UyzqeV44dNDHMsO_kgFMn32pF6qPPjivF915g0';
const norm = value => String(value ?? '').trim().replace(/\s+/g, ' ').toUpperCase();
const STATUSES = new Map([
  ...['DONE PERMANEN BNOV', 'DONE PERMANEN', 'DONE OMZET', 'DONE PERANGKAT', 'DONE ACT LAINNYA'].map(s => [s, 'DONE']),
  ['ON PROGRES', 'OGP'],
  ['NOK', 'NOK']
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
  const header = rows.findIndex(r => ['AREA', 'REGIONAL', 'BRANCH'].every((label, i) => norm(r[i]) === label));
  const period = rows[1]?.[0]?.trim();
  if (header < 0 || !period || !['DONE RECOVERY', 'ON PROGRESS', 'NOT YET', 'TOTAL'].every((label, i) =>
    norm(rows[header][8 + i]).startsWith(label))) {
    throw new Error('Format Broadcast M:Y tidak cocok.');
  }
  const S = [], names = new Set();
  let area = '', region = '', officialTotal;
  for (const row of rows.slice(header + 1)) {
    if (row.slice(0, 3).some(v => /^GRAND TOTAL$/i.test(norm(v)))) {
      officialTotal = row.slice(8, 12).map(count);
      break;
    }
    const branch = norm(row[2]);
    if (!branch || /^(SUB\s*TOTAL|TOTAL|CATATAN|NOTE)(?:\s|:|$)/.test(branch)) continue;
    const counts = [8, 9, 10, 11].map(i => count(row[i]));
    if (!String(row[11] ?? '').trim() || counts.includes(null)) {
      throw new Error('Jumlah program pada baris branch Broadcast tidak valid.');
    }
    if (norm(row[0]) && norm(row[0]) !== area) { area = norm(row[0]); region = ''; }
    region = norm(row[1]) || region;
    if (!area || !region || names.has(branch)) throw new Error('Mapping branch Broadcast tidak unik/lengkap.');
    names.add(branch);
    S.push([area, region, branch, ...counts]);
  }
  if (!S.length || !officialTotal || officialTotal.length !== 4 || officialTotal.includes(null)) {
    throw new Error('Branch atau Grand Total Broadcast tidak ditemukan.');
  }
  return { S, period, officialTotal };
}

const detailLabels = [
  'BRANCH 2', 'Site Impact', 'Total Kejadian', 'SEGMEN ALPRO VALIDASI BRANCH',
  'UPDATE PROGRES ACTUAL', 'ESTIMASI PROGRES (TARGET PENGERJAAN)',
  'KETERANGAN KENAPA TERJADI REPETITIVE GANGGUAN', 'LINK SEGMENT CTH :',
  'EST UNIT RECOVER (TIM YANG MENGERJAKAN)', 'RC Dominant', 'Solution Dominant',
  'Group ID', 'TGL INSTALASI RECOVERY / PERMANEN', 'Jumlah Site Impact'
];

function readDetails(rows) {
  const header = rows[0]?.map(norm) ?? [];
  const positions = detailLabels.map((label, i) => {
    const expected = norm(label);
    return header.findIndex(v => i === 7 || i === 12 ? v.startsWith(expected) : v === expected);
  });
  if (positions.includes(-1)) {
    throw new Error('Header detail tidak ditemukan: ' + detailLabels.filter((_, i) => positions[i] === -1).join(', '));
  }
  return rows.slice(1).map(row => positions.map(i => String(row[i] ?? '').trim()))
    // Ignore unused trailing rows; preserve rows even without status or Group ID if they identify a segment.
    .filter(row => [1, 4, 11].some(i => row[i]) || (row[0] && (row[2] || row[3])))
    .map(row => row.map((v, i) => i === 0 ? norm(v) : i === 2 || i === 13 ? (v ? count(v) ?? v : '') : v));
}

function reconcile(S, D, officialTotal) {
  const keys = ['DONE', 'OGP', 'NOK', 'TOTAL'];
  const summary = new Map(), detail = new Map(), groupIds = new Map(), unknown = new Map(), unmatched = new Map();
  const warnings = [];
  function add(map, key, values) {
    const totals = map.get(key) || [0, 0, 0, 0];
    map.set(key, totals.map((v, i) => v + values[i]));
  }
  const regionFor = new Map(S.map(row => [row[2], row[1]]));
  for (const [, region, branch, ...values] of S) {
    for (const key of ['Nasional', `Region ${region}`, `Branch ${branch}`]) add(summary, key, values);
    if (values[0] + values[1] + values[2] !== values[3]) warnings.push(`Jumlah status Broadcast tidak sama dengan total: ${branch}.`);
  }
  for (const [branch, , , , status, , , , , , , groupId] of D) {
    const stat = STATUSES.get(norm(status));
    if (!stat) unknown.set(norm(status) || '(kosong)', (unknown.get(norm(status) || '(kosong)') || 0) + 1);
    if (groupId) groupIds.set(norm(groupId), (groupIds.get(norm(groupId)) || 0) + 1);
    const region = regionFor.get(branch);
    const values = [+(stat === 'DONE'), +(stat === 'OGP'), +(stat === 'NOK'), 1];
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
    const actual = detail.get(scope) || [0, 0, 0, 0];
    const differences = values.flatMap((v, i) => v === actual[i] ? [] : [`${keys[i]} ${v} vs ${actual[i]}`]);
    if (differences.length) warnings.push(`${scope} (Broadcast vs Detail): ${differences.join(', ')}.`);
  }
  return warnings;
}

async function getDashboard(fetcher = fetch) {
  async function getCsv(gid, range) {
    const url = new URL(`${SOURCE}/export`);
    url.search = new URLSearchParams({ format: 'csv', gid, ...(range ? { range } : {}) });
    const response = await fetcher(url, { signal: AbortSignal.timeout(20_000) });
    if (!response.ok || !response.headers.get('content-type')?.includes('text/csv')) {
      throw new Error(`Google Sheets tidak mengirim CSV (HTTP ${response.status}, gid=${gid}).`);
    }
    return parseCsv(await response.text());
  }
  const [broadcast, details] = await Promise.all([getCsv('699973240', 'M:Y'), getCsv('0')]);
  const { S, period, officialTotal } = readBroadcast(broadcast);
  const D = readDetails(details);
  return { S, D, period, checkedAt: new Date().toISOString(), warnings: reconcile(S, D, officialTotal) };
}

module.exports = { getDashboard, parseCsv, readBroadcast, readDetails, reconcile, STATUSES };
