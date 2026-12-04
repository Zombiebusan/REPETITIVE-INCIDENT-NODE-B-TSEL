const fs = require('node:fs');
const path = require('node:path');
const { STATUSES } = require('../lib/sheets.cjs');

const root = path.join(__dirname, '..');
const output = path.join(root, 'public');
const master = 'REPETITIVE_INCIDENT_NODEB_V14_20261203.html';
let html = fs.readFileSync(path.join(root, master), 'utf8');

function replace(pattern, replacement) {
  const next = html.replace(pattern, () => replacement);
  if (next === html) throw new Error(`Bagian master HTML tidak ditemukan: ${pattern}`);
  html = next;
}

// Use V14 markup and styling without shipping the embedded snapshot to the browser.
replace(/<script>\s*const S=[^\r\n]*?;const \$=/, `<script src="/roadmap.js"></script><script>
let S=[],D=[];const liveStatusGroups=new Map(${JSON.stringify([...STATUSES])});const $=`);
replace(/const stat=x=>[^;]+;/, `const sourceStat=x=>liveStatusGroups.get(String(x[4]).trim().replace(/\\s+/g,' ').toUpperCase());
const rawStat=x=>sourceStat(x)==='KENDALA'?'OGP':sourceStat(x)||'Tidak dikenal';
let plans=new Map();
const getPlan=x=>plans.get(x);
const stat=x=>Roadmap.status(rawStat(x),getPlan(x));`);
replace("s==='RESCHEDULE'?'orange':'red'", "s==='RESCHEDULE'?'orange':s==='NOK'?'red':'muted'");
replace('<body><div id="slide">', '<body data-loading><div id="slide">');
replace(/<small>[^<]+<\/small>/, '<small id="report-period">Memuat periode laporan…</small>');
replace('<span id="scope"', '<button id="fullscreen" type="button" hidden>Layar Penuh</button><button id="logout" type="button">Keluar</button><span id="scope"');
replace('<div class="cards" id="cards">', '<div class="sync-bar"><span id="sync-state" class="muted" role="status">Menghubungkan ke Google Sheets…</span><details id="sync-warnings" hidden><summary>Catatan validasi data</summary><ul id="sync-warning-list"></ul></details></div><div class="cards" id="cards">');
replace('<select id="status">', '<select id="detail-view" aria-label="Tampilan tabel"><option value="branch">Per Branch · Belum DONE</option><option value="all">Semua Segmen</option></select><select id="status" aria-label="Filter status">');
replace('<div class="scroll"><table><thead><tr id="heads"></tr></thead><tbody id="rows"></tbody></table></div>', '<div class="scroll" role="region" aria-labelledby="detailTitle" tabindex="0" id="detail-tables"></div>');
replace('<section class="panel"><div id="hybrid">', '<section class="panel" id="roadmap-panel"><div id="hybrid">');
replace('<h2 id="detailTitle">', '<div id="incident-detail"><h2 id="detailTitle">');
replace('<div class="foot" id="target"></div></section></div><footer>', '<div class="foot" id="target"></div></div></section></div><div id="branch-report-slot"></div><footer>');
replace('/edit" target="_blank"', '/edit?gid=699973240#gid=699973240" target="_blank" rel="noopener noreferrer"');
replace('ADL020/ADL025: +1 DONE manual di luar Broadcast. Snapshot offline.', 'Sinkronisasi Google Sheets setiap 60 detik saat tab aktif.');
replace('</style>', `
body[data-loading] :is(.filters,.cards,.layout){display:none}
.sync-bar{display:flex;position:relative;align-items:center;gap:10px;margin:-4px 0 8px}
#sync-warnings{font-size:12px}
#sync-warning-list{position:absolute;z-index:3;top:100%;right:0;width:min(650px,100%);max-height:250px;overflow:auto;margin:4px 0;padding:10px 26px;background:white;border:1px solid #ccd7e0;box-shadow:0 4px 16px #112f4626}
.scroll th{z-index:1}.scroll:focus-visible{outline:2px solid #356d9a;outline-offset:2px}
.incident-table{min-width:680px}
.incident-table + .incident-table{margin-top:12px}
#roadmap-panel>#incident-detail{display:flex;flex:1;flex-direction:column;min-height:0}
#branch-report-slot:empty{display:none}
#branch-report-slot:not(:empty){margin-top:14px}
#branch-report-slot>#incident-detail{padding:14px;background:white}
.branch-incident{min-width:0;border:1px solid #ccdbe7;border-radius:7px;background:white}
.branch-incident>h3{position:sticky;top:0;z-index:3;display:flex;align-items:center;height:38px;margin:0;padding:0 10px;border-radius:6px 6px 0 0;background:#112f46;color:white;font-size:14px}
.branch-table-scroll{height:clamp(260px,44vh,410px);overflow:auto;scrollbar-gutter:stable;border-radius:0 0 6px 6px}
.branch-table-scroll:focus-visible{outline:2px solid #356d9a;outline-offset:-2px}
.branch-incident .incident-table thead{position:sticky;top:0;z-index:2}
.incident-table .status-title{background:#dce7ef;text-align:left;font-weight:bold}
.incident-table .status-title.ogp{color:#805400}.incident-table .status-title.nok{color:#a51621}.incident-table .status-title.reschedule{color:#99500a}
.incident-table th>button{border:0;border-radius:0;padding:0;background:none;color:inherit;text-align:left}
.incident-table th>button:hover{text-decoration:underline}
.incident-table tr[data-i]{cursor:pointer}
.incident-table :is(.rca-cell,.issue,.support){white-space:pre-wrap;overflow-wrap:anywhere}
.incident-table .support{min-width:125px}
body[data-branch-report]{overflow:visible}
body[data-branch-report] #slide{position:static;width:100%;height:auto}
body[data-branch-report] .layout>.panel{overflow:visible}
body[data-branch-report] #detail-tables{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));align-items:start;gap:14px;max-height:none;overflow:visible;flex:none}
body[data-branch-report] .incident-table{min-width:880px;table-layout:fixed}
body[data-branch-report] .incident-table :is(th,td){overflow-wrap:anywhere;padding:6px 8px}
body[data-branch-report] .incident-table th{position:static}
body[data-branch-report] .incident-table .support{min-width:0}
body[data-branch-report] .incident-table col:nth-child(1){width:16%}
body[data-branch-report] .incident-table col:nth-child(2){width:9%}
body[data-branch-report] .incident-table col:nth-child(3){width:7%}
body[data-branch-report] .incident-table col:nth-child(4){width:12%}
body[data-branch-report] .incident-table col:nth-child(5){width:9%}
body[data-branch-report] .incident-table col:nth-child(6){width:13%}
body[data-branch-report] .incident-table col:nth-child(7){width:18%}
@media(max-width:900px){body[data-branch-report] #detail-tables{grid-template-columns:1fr}}
@media print{.sync-bar{display:none}}
@page branch-report{size:A4 landscape;margin:10mm}
@media print{html:has(body[data-branch-report]){width:auto;height:auto;overflow:visible}body[data-branch-report]{width:auto;height:auto;page:branch-report}body[data-branch-report] #slide{width:auto}body[data-branch-report] :is(.layout,#detail-tables){display:block}body[data-branch-report] :is(.branch-incident>h3,.incident-table thead){position:static}body[data-branch-report] .incident-table thead{display:table-header-group}body[data-branch-report] .incident-table tr{break-inside:avoid}}
@media print{.branch-table-scroll{height:auto;overflow:visible}body[data-branch-report] .incident-table{min-width:0}}
</style>`);

replace(/const monthNames=[\s\S]*?(?=function render\(\))/, `
let roadFilter='', roadScope='', activeRoad;
function hybrid(d, report) {
  const items=Roadmap.build(d,rawStat,getPlan);
  const weeks=items.filter(item=>Number.isFinite(item.order));
  activeRoad=items.find(item=>item.key===roadFilter);
  if(!activeRoad)roadFilter='';
  const chart=$('weekchart'), priorScroll=chart.scrollLeft;
  chart.innerHTML=items.map(item=>{
    const value=status=>item.counts.get(status)||0;
    const isWeek=Number.isFinite(item.order);
    return \`<button type="button" class="roadpoint \${roadFilter===item.key?'chosen':''} \${!isWeek?'extra':''} \${item===weeks[0]?'first':''} \${item===weeks.at(-1)?'last':''} \${value('RESCHEDULE')?'late':value('DONE')===item.rows.size?'complete':''}" data-week="\${esc(item.key)}" aria-pressed="\${roadFilter===item.key}"><h4>\${esc(item.label)}</h4><div class="rail"><i class="dot"></i></div><div class="plan">\${isWeek?'PLAN':'TOTAL'} \${item.rows.size}</div><div class="values"><span class="green">DONE <b>\${value('DONE')}</b></span><span class="amber">OGP <b>\${value('OGP')}</b></span>\${item.overdue?\`<span class="orange">RESCHEDULE <b>\${value('RESCHEDULE')}</b></span>\`:\`<span class="red">NOK <b>\${value('NOK')}</b></span>\`}\${value('Tidak dikenal')?\`<span class="muted">LAINNYA <b>\${value('Tidak dikenal')}</b></span>\`:''}</div></button>\`;
  }).join('')||'<p class="muted">Tidak ada segmen untuk cakupan ini.</p>';
  chart.scrollLeft=priorScroll;
  chart.querySelectorAll('button').forEach(button=>button.onclick=()=>{
    roadFilter=roadFilter===button.dataset.week?'':button.dataset.week;
    render();
    [...chart.querySelectorAll('button')].find(el=>el.dataset.week===button.dataset.week)?.focus({preventScroll:true});
  });
  $('planNote').textContent='Target dari kolom AZ. NOK lewat minggu laporan menjadi RESCHEDULE. OGP mencakup KENDALA. Klik minggu untuk menyaring detail. '+(activeRoad?'Detail: '+activeRoad.label+'. ':'')+(report?'':'Tanggal laporan tidak terbaca; RESCHEDULE tidak dihitung.');
}

`);
replace('d=D.filter(x=>names.has(x[0]));', `d=!r&&!b?D:D.filter(x=>names.has(x[0]));
const scopeKey=JSON.stringify([r,b]);
if(roadScope!==scopeKey){roadScope=scopeKey;roadFilter=''}
const report=Roadmap.reportDate($('report-period').textContent);
plans=new Map(D.map(row=>[row,Roadmap.target(row[5],report)]));
const resByBranch=new Map();
for(const row of D)if(stat(row)==='RESCHEDULE')resByBranch.set(row[0],(resByBranch.get(row[0])||0)+1);
const branchRes=row=>Math.min(row[5],resByBranch.get(row[2])||0);`);
replace("let res=d.filter(x=>stat(x)==='RESCHEDULE').length;", 'let res=s.reduce((sum,row)=>sum+branchRes(row),0);');
replace(/let summaryRows=[\s\S]*?(?=let grand=)/, `
let summaryRows=bench.map(x=>{
  const res=r?branchRes(x):reg.filter(row=>row[1]===x[2]).reduce((sum,row)=>sum+branchRes(row),0);
  return {name:x[2],done:x[3],ogp:x[4],nok:x[5]-res,res,total:x[6]};
});`);
replace('rc={};', 'rc=Object.create(null);');
replace('hybrid(d);', 'hybrid(d,report);');
replace('(!roadFilter||roadKey(x)===roadFilter)', '(!activeRoad||activeRoad.rows.has(x))');
replace(/filtered=d\.filter[\s\S]*?(?=\$\('target'\)\.textContent)/, `
const grouped=$('detail-view').value==='branch';
document.body.toggleAttribute('data-branch-report',grouped);
const detailHost=$(grouped?'branch-report-slot':'roadmap-panel');
if($('incident-detail').parentElement!==detailHost)detailHost.append($('incident-detail'));
fitSlide();
const base=grouped?d.filter(x=>openStatusOrder.has(stat(x))):d;
filtered=base.filter(x=>(!activeRoad||activeRoad.rows.has(x))&&(!f||stat(x)===f)&&(!q||(x.join(' ')+' '+stat(x)).toLowerCase().includes(q)));
if(sort>=0)filtered.sort((a,b)=>dir*(sort===2?num(a[2])-num(b[2]):String(sort===4?stat(a):a[sort]||'').localeCompare(String(sort===4?stat(b):b[sort]||''))));
else if(grouped)filtered.sort((a,b)=>openStatusOrder.get(stat(a))-openStatusOrder.get(stat(b)));
renderDetailTables(grouped,b,s.map(row=>row[2]),f);
$('count').textContent=\`Menampilkan \${filtered.length} dari \${base.length} segmen \${grouped?'belum DONE':'historis'} · Klik baris untuk detail lengkap.\`;
`);
replace(/^\$\('heads'\)\.innerHTML=[^\r\n]+?(?=\$\('region'\)\.onchange)/m, `
const openStatusOrder=new Map(['OGP','NOK','RESCHEDULE'].map((status,i)=>[status,i]));
const detailHeaders=[['SITE ID / GROUP',1],['ALPRO',3],['JML INC',2],['STATUS',4],['TARGET',5],['RC DOMINANT',9],['KENDALA / UPDATE',6],['SUPPORT NEEDED',14]];
function renderDetailTables(grouped, branch, branchNames, activeStatus) {
  const groups=new Map((grouped?branchNames:['']).map(name=>[name,new Map()]));
  filtered.forEach((row,index)=>{
    const name=grouped?(row[0]||'Branch belum terisi'):'';
    const status=grouped?stat(row):'';
    if(!groups.has(name))groups.set(name,new Map());
    const sets=groups.get(name);
    if(!sets.has(status))sets.set(status,[]);
    sets.get(status).push([row,index]);
  });
  const heads=detailHeaders.map(([label,index])=>\`<th scope="col"\${sort===index?\` aria-sort="\${dir===1?'ascending':'descending'}"\`:''}><button type="button" data-sort="\${index}">\${label} ↕</button></th>\`).join('');
  const colgroup=grouped?'<colgroup>'+'<col>'.repeat(detailHeaders.length)+'</colgroup>':'';
  const makeTable=(rows,status)=>\`<table class="incident-table"\${status?\` aria-label="\${status}"\`:''}>\${colgroup}<thead>\${status?\`<tr><th colspan="8" class="status-title \${status.toLowerCase()}">\${status} · \${rows.length} segmen</th></tr>\`:''}<tr class="column-heads">\${heads}</tr></thead><tbody>\${rows.map(([x,i])=>\`<tr data-i="\${i}"><td class="site">\${esc(x[1])}\${!grouped&&!branch?'<div class="muted">'+esc(x[0])+'</div>':''}</td><td>\${esc(x[3])}</td><td class="num">\${esc(x[2])||'—'}</td><td class="status \${cls(stat(x))}">\${stat(x)}</td><td>\${esc(x[5])||'—'}</td><td class="rca-cell">\${esc(x[9])||'—'}</td><td class="issue">\${esc(x[6])||'—'}</td><td class="support">\${esc(x[14])||'—'}</td></tr>\`).join('')||'<tr><td colspan="8" class="muted">Tidak ada segmen yang cocok.</td></tr>'}</tbody></table>\`;
  const statuses=activeStatus&&openStatusOrder.has(activeStatus)?[activeStatus]:[...openStatusOrder.keys()];
  const container=$('detail-tables');
  const previousScroll=new Map([...container.querySelectorAll('.branch-table-scroll')].map(el=>[el.dataset.branch,[el.scrollLeft,el.scrollTop]]));
  container.innerHTML=grouped?[...groups].sort(([a],[b])=>a.localeCompare(b,'id')).map(([name,sets],i)=>
    \`<section class="branch-incident" aria-labelledby="branch-card-\${i}"><h3 id="branch-card-\${i}">\${esc(name)}</h3><div class="branch-table-scroll" data-branch="\${esc(name)}" role="region" aria-labelledby="branch-card-\${i}" tabindex="0">\${statuses.map(status=>makeTable(sets.get(status)||[],status)).join('')}</div></section>\`
  ).join('')||'<p class="muted">Tidak ada branch untuk cakupan ini.</p>':makeTable(groups.get('').get('')||[],'');
  container.querySelectorAll('.branch-table-scroll').forEach(el=>{
    const [left,top]=previousScroll.get(el.dataset.branch)||[0,0];
    el.scrollTo(left,top);
  });
}
$('detail-tables').onclick=event=>{
  const button=event.target.closest('[data-sort]');
  if(button){
    const index=+button.dataset.sort;
    const tableIndex=[...$('detail-tables').querySelectorAll('table')].indexOf(button.closest('table'));
    dir=sort===index?-dir:1;sort=index;render();
    $('detail-tables').querySelectorAll('table')[tableIndex]?.querySelector(\`[data-sort="\${index}"]\`)?.focus({preventScroll:true});
    return;
  }
  const row=event.target.closest('tr[data-i]');
  if(!row)return;
  const x=filtered[+row.dataset.i];
  const labels=['Branch','Site Impact','Total Kejadian','ALPRO','Update Progres Actual','Target','Kendala / Update','Link Segment','Tim','RCA Dominan','Solution Dominan','Group ID','Tanggal Recovery','Jumlah Site Impact','Support Needed','Status Dashboard'];
  const values=[...x.slice(0,14),x[14]??'',stat(x)];
  $('detailbody').innerHTML=labels.map((label,i)=>\`<div><b>\${label}:</b> \${esc(values[i])||'—'}</div>\`).join('');
  $('modal').showModal();
};
`);
replace("$('status').onchange=render;", "$('status').onchange=()=>{if($('status').value==='DONE')$('detail-view').value='all';render()};$('detail-view').onchange=()=>{if($('detail-view').value==='branch'&&$('status').value==='DONE')$('status').value='';render()};");
replace("$('status').value=e.dataset.status;render()", "$('status').value=e.dataset.status;if(e.dataset.status==='DONE')$('detail-view').value='all';render()");
replace("$('reset').onclick=()=>{roadFilter='';", "$('reset').onclick=()=>{roadFilter='';$('detail-view').value='branch';");
replace('if(innerWidth<=900){', "if(innerWidth<=900||document.body.hasAttribute('data-branch-report')){");
replace("'Jumlah Site Impact'],...filtered.map(x=>x.map((v,i)=>i===4&&stat(x)==='RESCHEDULE'?'RESCHEDULE':v))];", "'Jumlah Site Impact','Support Needed','Status Dashboard'],...filtered.map(x=>[...x.slice(0,14),x[14]??'',stat(x)])];");
replace('</script></body></html>', '</script><script src="/present.js" defer></script><script src="/live.js" defer></script></body></html>');

function exportHtml({ S, D, period, checkedAt, warnings }) {
  const readScript = file => fs.readFileSync(path.join(__dirname, file), 'utf8');
  // Prevent sheet text from closing the inert JSON script element.
  const json = JSON.stringify({ S, D, period, checkedAt, warnings }).replace(/</g, '\\u003c');
  return html
    .replace('<script src="/roadmap.js"></script>', () => `<script>${readScript('roadmap.js')}</script>`)
    .replace('<button id="fullscreen" type="button" hidden>Layar Penuh</button><button id="logout" type="button">Keluar</button>', '')
    .replace('Sinkronisasi Google Sheets setiap 60 detik saat tab aktif.', 'Salinan offline dari Google Sheets.')
    .replace('<script src="/present.js" defer></script><script src="/live.js" defer></script>', () =>
      `<script type="application/json" id="snapshot-data">${json}</script><script>${readScript('present.js')}
const snapshot=JSON.parse($('snapshot-data').textContent);
$('sync-state').textContent='Salinan offline · Diambil '+
  new Intl.DateTimeFormat('id-ID',{dateStyle:'medium',timeStyle:'medium',timeZone:'Asia/Jakarta'}).format(new Date(snapshot.checkedAt))+' WIB.';
presentDashboard(snapshot);
</script>`);
}

if (require.main === module) {
  fs.mkdirSync(output, { recursive: true });
  fs.writeFileSync(path.join(output, 'index.html'), html);
  for (const file of ['live.js', 'present.js', 'login.html', 'login.js', 'roadmap.js']) {
    fs.copyFileSync(path.join(__dirname, file), path.join(output, file));
  }
}

module.exports = { exportHtml };
