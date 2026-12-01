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
.branch-grid{display:grid;flex:1;grid-template-columns:repeat(2,minmax(0,1fr));grid-auto-rows:minmax(155px,1fr);gap:12px}
.branch-grid:has(>.branch-card:only-child){grid-template-columns:1fr}
.branch-grid:has(>.branch-card:nth-child(5)){max-height:650px;overflow:auto}
.branch-card{display:flex;flex-direction:column;border:1px solid #ccd7e0;border-radius:6px;padding:14px;background:#f6f8fa;min-width:0}
.branch-card.selected{border-color:#112f46;background:#eaf1f7}
.branch-card h3{margin:0 0 3px;font-size:clamp(20px,2vw,26px);overflow-wrap:anywhere}
.branch-card p{margin:0 0 10px;font-size:14px}
.branch-card dl{display:grid;flex:1;align-content:space-evenly;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:0}
.branch-card dt{font-size:clamp(14px,1.2vw,17px);font-weight:bold}
.branch-card dd{font-size:clamp(28px,3.3vw,44px);font-weight:bold;line-height:1.1;margin:2px 0 0}
.detail-panel{grid-column:1/-1}
@media screen and (max-width:540px){.branch-grid{grid-template-columns:1fr}}
@media print{.layout{grid-template-columns:minmax(0,30%) minmax(0,1fr)}.branch-grid:has(>.branch-card:nth-child(5)){max-height:none;overflow:visible}.branch-card{break-inside:avoid}}
</style>`);
replace('</p></section><section class="panel"><h2 id="detailTitle">', `</p></section>
<section class="panel branch-summary" aria-labelledby="branch-summary-title"><h2 id="branch-summary-title">RINGKASAN PER BRANCH</h2><p id="branch-summary-scope" class="muted"></p><div id="branch-summary" class="branch-grid"></div></section>
<section class="panel detail-panel"><h2 id="detailTitle">`);
replace('<div class="cards" id="cards">', '<p id="sync-state" class="muted" role="status">Menghubungkan ke Google Sheets…</p><details id="sync-warnings" hidden><summary>Catatan validasi data</summary><ul id="sync-warning-list"></ul></details><div class="cards" id="cards">');
replace('Snapshot offline, bukan sinkronisasi live.', 'Sinkronisasi setiap 60 detik saat dashboard terbuka.');
replace('/edit" target="_blank"', '/edit?gid=699973240#gid=699973240" target="_blank" rel="noopener noreferrer"');
replace(/const stat=x=>[^;]+;/, "const stat=x=>liveStatusGroups.get(String(x[4]).trim().replace(/\\s+/g,' ').toUpperCase())||'Tidak dikenal';");
replace("s==='OGP'?'amber':'red'", "s==='OGP'?'amber':s==='NOK'?'red':'muted'");
replace('let open=d.filter(x=>stat(x)!==\'DONE\'),rc={};', 'let open=d.filter(x=>stat(x)!==\'DONE\'),rc=Object.create(null);');
replace('d=D.filter(x=>names.has(x[0]))', 'd=!r&&!b?D:D.filter(x=>names.has(x[0]))');
replace("let bench=r?reg:", `$('branch-summary-scope').textContent=(r||'NASIONAL')+' · '+reg.length+' branch · Sumber: Broadcast';
$('branch-summary').innerHTML=reg.map(([,region,branch,done,ogp,nok,total])=>\`<article class="branch-card\${branch===b?' selected':''}"><h3>\${esc(branch)}</h3><p class="muted">\${esc(region)}</p><dl>
<div><dt>Total Program</dt><dd>\${total}</dd></div>
<div class="green"><dt>Done Recovery</dt><dd>\${done}</dd></div>
<div class="amber"><dt>On Progress</dt><dd>\${ogp}</dd></div>
<div class="red"><dt>Not Yet / NOK</dt><dd>\${nok}</dd></div>
</dl></article>\`).join('')||'<p class="muted">Tidak ada branch untuk region ini.</p>';
let bench=r?reg:`);
replace('<li>ATBT: percepat', '<li>Rekomendasi ATBT: percepat');
replace(';render();</script>', ';render();</script>\n<script src="/live.js" defer></script>');

fs.mkdirSync(output, { recursive: true });
fs.writeFileSync(path.join(output, 'index.html'), html);
for (const file of ['live.js', 'login.html', 'login.js']) {
  fs.copyFileSync(path.join(__dirname, file), path.join(output, file));
}
