const fs = require('node:fs');
const path = require('node:path');
const { STATUSES } = require('../lib/sheets.cjs');

const root = path.join(__dirname, '..');
const output = path.join(root, 'public');
const master = 'REPETITIVE_INCIDENT_NODEB_V2_20261201.html';
let html = fs.readFileSync(path.join(root, master), 'utf8');

function replace(pattern, replacement) {
  const next = html.replace(pattern, replacement);
  if (next === html) throw new Error(`Bagian master HTML tidak ditemukan: ${pattern}`);
  html = next;
}

// Keep the offline master untouched and do not put its old operational data in the deployment.
replace(/<script>\s*const S=[^\r\n]*?;const \$=/, () => `<script>
let S=[],D=[];const liveStatusGroups=new Map(${JSON.stringify([...STATUSES])});const $=`);
replace(/<small>[^<]+<\/small>/, '<small id="report-period">Memuat periode laporan…</small>');
replace('<span id="scope"', '<button id="logout" type="button">Keluar</button><span id="scope"');
replace('</style></head><body>', 'body[data-loading] .filters,body[data-loading] .cards,body[data-loading] .layout{display:none}</style></head><body data-loading>');
replace('</style>', `
.branch-summary{display:flex;flex-direction:column}
.branch-summary>p{margin:0 0 12px}
.branch-scroll{flex:1;overflow:auto}
.branch-scroll:has(tbody tr:nth-child(5)){max-height:650px}
.branch-table{width:100%;height:100%;min-width:520px;table-layout:fixed;font-size:clamp(14px,1.45vw,25px)}
.branch-table :is(th,td){border:1px solid #263746;padding:clamp(8px,1vw,16px);text-align:center;vertical-align:middle}
.branch-table thead th{background:#203e5c;cursor:default}
.branch-table th:first-child{width:19%}
.branch-table th:last-child{width:23%}
.branch-table tbody th{background:transparent;color:inherit;position:static;text-align:left;cursor:default;overflow-wrap:anywhere}
.branch-table tbody tr{background:#fff}
.branch-table tbody tr:hover,.branch-table tbody tr.selected{background:#e5eff7}
.detail-panel{grid-column:1/-1}
@media print{.layout{grid-template-columns:minmax(0,30%) minmax(0,1fr)}.branch-summary .branch-scroll{max-height:none;overflow:visible}.branch-table{min-width:0;height:auto;font-size:11px}.branch-table :is(th,td){padding:5px}}
</style>`);
replace('</p></section><section class="panel"><h2 id="detailTitle">', `</p></section>
<section class="panel branch-summary" aria-labelledby="branch-summary-title"><h2 id="branch-summary-title">RINGKASAN PER BRANCH</h2><p id="branch-summary-scope" class="muted"></p><div class="branch-scroll"><table class="branch-table" aria-labelledby="branch-summary-title"><thead><tr><th scope="col">BRANCH</th><th scope="col">TOTAL</th><th scope="col">DONE</th><th scope="col">OGP</th><th scope="col">NOT YET</th><th scope="col">% DONE RECOVERY</th></tr></thead><tbody id="branch-summary"></tbody></table></div></section>
<section class="panel detail-panel"><h2 id="detailTitle">`);
replace('<div class="cards" id="cards">', '<p id="sync-state" class="muted" role="status">Menghubungkan ke Google Sheets…</p><details id="sync-warnings" hidden><summary>Catatan validasi data</summary><ul id="sync-warning-list"></ul></details><div class="cards" id="cards">');
replace('Snapshot offline, bukan sinkronisasi live.', 'Sinkronisasi setiap 60 detik saat dashboard terbuka.');
replace('/edit" target="_blank"', '/edit?gid=699973240#gid=699973240" target="_blank" rel="noopener noreferrer"');
replace(/const stat=x=>[^;]+;/, "const stat=x=>liveStatusGroups.get(String(x[4]).trim().replace(/\\s+/g,' ').toUpperCase())||'Tidak dikenal';");
replace("s==='OGP'?'amber':'red'", "s==='OGP'?'amber':s==='NOK'?'red':'muted'");
replace('let open=d.filter(x=>stat(x)!==\'DONE\'),rc={};', 'let open=d.filter(x=>stat(x)!==\'DONE\'),rc=Object.create(null);');
replace('d=D.filter(x=>names.has(x[0]))', 'd=!r&&!b?D:D.filter(x=>names.has(x[0]))');
replace("let bench=r?reg:", `$('branch-summary-scope').textContent=(r||'NASIONAL')+' · '+reg.length+' branch · Sumber: Broadcast';
const branchOrder=new Map(['MAKASSAR','BONE','PARE-PARE','KENDARI'].map((name,i)=>[name,i]));
const branchRows=r==='SULBAGSEL'?[...reg].sort((a,b)=>(branchOrder.get(a[2])??Infinity)-(branchOrder.get(b[2])??Infinity)):reg;
$('branch-summary').innerHTML=branchRows.map(([,,branch,done,ogp,nok,total])=>\`<tr class="\${branch===b?'selected':''}"><th scope="row">\${esc(branch)}</th><td>\${total}</td><td>\${done}</td><td>\${ogp}</td><td>\${nok}</td><td>\${pct(done,total)}</td></tr>\`).join('')||'<tr><td colspan="6" class="muted">Tidak ada branch untuk region ini.</td></tr>';
let bench=r?reg:`);
replace('<li>ATBT: percepat', '<li>Rekomendasi ATBT: percepat');
replace(';render();</script>', ';render();</script>\n<script src="/live.js" defer></script>');

fs.mkdirSync(output, { recursive: true });
fs.writeFileSync(path.join(output, 'index.html'), html);
for (const file of ['live.js', 'login.html', 'login.js']) {
  fs.copyFileSync(path.join(__dirname, file), path.join(output, file));
}
