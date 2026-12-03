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
replace('<body data-loading><header>', '<body data-loading><div id="dashboard-frame"><header>');
replace('</footer></main><dialog', '</footer></main></div><dialog');
replace('<button onclick="window.print()">Print / PDF</button>', '<button id="fullscreen" type="button" hidden>Layar Penuh</button><button onclick="window.print()">Print / PDF</button>');
replace('</style>', `
.cards{grid-template-columns:repeat(5,minmax(0,1fr))}
.cards.has-kendala{grid-template-columns:repeat(6,minmax(0,1fr))}
.layout{grid-template-columns:minmax(330px,34%) minmax(0,1fr)}
.panel{padding:14px}.layout h3{margin:13px 0 7px}
.orange{color:#a95405}
.purple{color:#753a91}
.branch-scroll,.alpro-scroll{overflow:auto}
.branch-scroll{max-height:280px}
.branch-table th,.branch-table td,#alpro th,#alpro td{padding:5px 6px;white-space:nowrap}
.branch-table th{cursor:default}
.branch-table tbody th,.branch-table tfoot th{position:static;background:transparent;color:inherit}
.branch-table tfoot,.branch-table tr.selected{background:#dbe7ef;font-weight:bold}
.branch-table :is(td,th):not(:first-child){text-align:right}
.branch-table tfoot td{font-weight:bold}
.barrow{margin:7px 0}
.fill.bench-high{background:#16834d}.fill.bench-mid{background:#c98a1a}.fill.bench-low{background:#b71e25}
.bench-key span{white-space:nowrap;margin-right:8px}
.roadmap{background:#f6f8fa;border:1px solid #dce5ec;padding:10px;margin-bottom:12px}
.roadmap h2{font-size:16px;margin:0 0 9px}
.road-scroll{overflow:auto}
.road-track{display:flex;min-width:max-content}
.milestone{flex:1;display:grid;min-width:76px;gap:4px;justify-items:center;border:0;border-radius:0;background:transparent;padding:3px 4px 6px;font-size:11px;white-space:nowrap}
.milestone[aria-pressed="true"]{background:#dcebf8}
.milestone.no-week{border-left:1px dashed #b8c9d6}
.road-line{display:grid;place-items:center;width:calc(100% + 8px);height:18px;background:linear-gradient(#b5c9d8,#b5c9d8) center/100% 2px no-repeat}
.road-dot{width:13px;height:13px;border:2px solid white;border-radius:50%;background:#2e668e;box-shadow:0 0 0 1px #acc0d0}
.past .road-dot{background:#b56b1c}.no-week .road-dot{background:#7b8e9d}
.roadmap-note{margin:8px 0 0}
.incident-scroll{max-height:clamp(190px,32vh,360px);overflow:auto;overscroll-behavior-y:contain}
.incident-scroll th{z-index:1}
.incident-scroll:focus-visible{outline:2px solid #2e668e;outline-offset:2px}
.sync-bar{display:flex;align-items:center;gap:10px;position:relative}
.sync-bar p{margin:0}
#sync-warning-list{padding-left:26px}
@media screen and (min-width:901px){
  body{height:100dvh;display:grid;place-items:center;overflow:hidden;background:#dce5ec}
  #dashboard-frame{zoom:var(--frame-scale,1);width:1600px;height:900px;display:flex;flex-direction:column;overflow:hidden;background:#eef2f6}
  header{padding:15px 28px}
  #dashboard-frame main{width:100%;flex:1;min-height:0;display:flex;flex-direction:column;padding:10px 24px 0}
  .filters{margin:0 0 6px}.filters :is(button,select){padding:6px 10px}
  .sync-bar{margin-bottom:8px}
  #sync-warnings{font-size:12px}
  #sync-warning-list{position:absolute;z-index:3;top:100%;right:0;width:min(650px,100%);max-height:250px;overflow:auto;margin:4px 0;padding-block:10px;background:white;border:1px solid #ccd7e0;box-shadow:0 4px 16px #112f4626}
  .cards{margin-bottom:10px;gap:12px}
  .kpi{padding:9px 12px}.kpi h3{margin-bottom:4px}.kpi b{font-size:38px}
  .layout{flex:1;min-height:0;gap:12px}
  .layout>.panel:first-child{overflow:auto}
  .layout>.panel:first-child h2{font-size:16px;margin:0 0 8px}
  .layout>.panel:first-child h3{font-size:14px;margin:9px 0 5px}
  .layout>.panel:first-child :is(table,.barrow,.rca){font-size:12px}
  .layout>.panel:first-child :is(.branch-table,#alpro) :is(th,td){padding:3px 5px}
  .layout>.panel:first-child .barrow{margin:4px 0}
  .layout>.panel:first-child .track{height:10px}
  .layout>.panel:first-child .rca{line-height:1.35}
  .layout>.panel:first-child .muted{font-size:11px;line-height:1.35}
  .layout>.panel:first-child>p{margin:6px 0 0}
  .layout>.panel:last-child{display:flex;flex-direction:column;overflow:auto}
  .roadmap,#detailTitle,.toolbar,#count,#target{flex:none}
  #detailTitle{margin-bottom:8px}.toolbar{margin-bottom:8px}
  .incident-scroll{flex:1;min-height:90px;max-height:none}
  #count{margin:5px 0}.foot{margin-top:3px;padding:7px}
  footer{padding:6px 0}
}
@media (max-width:900px){.layout{grid-template-columns:1fr}.cards,.cards.has-kendala{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media print{.layout{grid-template-columns:minmax(0,34%) minmax(0,1fr)}.branch-scroll,.road-scroll,.incident-scroll{max-height:none;overflow:visible}.road-track{min-width:0;flex-wrap:wrap}.milestone{min-width:55px}}
</style>`);
replace('<h3>BREAKDOWN ALPRO</h3>', `<h3 id="branch-summary-title">SUMMARY BRANCH</h3><div class="branch-scroll"><table class="branch-table" aria-labelledby="branch-summary-title"><thead><tr><th scope="col">Branch</th><th scope="col">Total</th><th scope="col">DONE</th><th scope="col">OGP</th><th scope="col">NOK</th><th scope="col">RESCHEDULE</th><th scope="col">KENDALA</th></tr></thead><tbody id="branch-summary"></tbody><tfoot id="branch-total"></tfoot></table></div><h3>BREAKDOWN ALPRO</h3>`);
replace('<table id="alpro">', '<div class="alpro-scroll"><table id="alpro">');
replace('<th>NOK</th></tr></thead><tbody></tbody></table>', '<th>NOK</th><th>RESCHEDULE</th><th>KENDALA</th></tr></thead><tbody></tbody></table></div>');
replace('<h2 id="detailTitle">', `<section class="roadmap" aria-labelledby="roadmap-title"><h2 id="roadmap-title">ROADMAP PERMANEN | PER WEEK</h2><div class="road-scroll"><div id="roadmap" class="road-track"></div></div><p id="roadmap-note" class="muted roadmap-note"></p></section><h2 id="detailTitle">`);
replace('<div class="scroll"><table><thead><tr id="heads">', '<div class="scroll incident-scroll" role="region" aria-labelledby="detailTitle" tabindex="0"><table><thead><tr id="heads">');
replace('<option>NOK</option>', '<option>NOK</option><option>RESCHEDULE</option><option>KENDALA</option>');
replace('<div class="cards" id="cards">', '<div class="sync-bar"><p id="sync-state" class="muted" role="status">Menghubungkan ke Google Sheets…</p><details id="sync-warnings" hidden><summary>Catatan validasi data</summary><ul id="sync-warning-list"></ul></details></div><div class="cards" id="cards">');
replace('Snapshot offline, bukan sinkronisasi live.', 'Sinkronisasi setiap 60 detik saat dashboard terbuka.');
replace('/edit" target="_blank"', '/edit?gid=699973240#gid=699973240" target="_blank" rel="noopener noreferrer"');
replace(/const stat=x=>[^;]+;/, `
const rawStatus=x=>liveStatusGroups.get(String(x[4]).trim().replace(/\\s+/g,' ').toUpperCase())||'Tidak dikenal';
const displayStatuses=['DONE','OGP','NOK','RESCHEDULE','KENDALA'];
let roadmapReport=null, selectedMilestone='', roadmapScope='', rowPlans=new Map();
const getPlan=x=>rowPlans.get(x);
const stat=x=>Roadmap.status(rawStatus(x),getPlan(x));`);
replace("s==='OGP'?'amber':'red'", "s==='OGP'?'amber':s==='NOK'?'red':s==='RESCHEDULE'?'orange':s==='KENDALA'?'purple':'muted'");
replace('let open=d.filter(x=>stat(x)!==\'DONE\'),rc={};', 'let open=d.filter(x=>stat(x)!==\'DONE\'),rc=Object.create(null);');
replace('d=D.filter(x=>names.has(x[0]))', 'd=!r&&!b?D:D.filter(x=>names.has(x[0]))');
replace("let [done,ogp,nok,total]=", `
const currentScope=JSON.stringify([r,b]);
if(currentScope!==roadmapScope){selectedMilestone='';roadmapScope=currentScope}
roadmapReport=Roadmap.reportDate($('report-period').textContent);
rowPlans=new Map(D.map(row=>[row,Roadmap.target(row[5],roadmapReport)]));
const reschedules=new Map();
for(const row of D){if(stat(row)==='RESCHEDULE')reschedules.set(row[0],(reschedules.get(row[0])||0)+1)}
const branchReschedule=row=>Math.min(row[5],reschedules.get(row[2])||0);
const reschedule=s.reduce((acc,row)=>acc+branchReschedule(row),0);
const kendala=s.reduce((acc,row)=>acc+(row[7]||0),0);
$('cards').classList.toggle('has-kendala',kendala>0);
const totals=reg.reduce((out,row)=>{
  const re=branchReschedule(row);
  return [out[0]+row[6],out[1]+row[3],out[2]+row[4],out[3]+row[5]-re,out[4]+re,out[5]+(row[7]||0)];
},[0,0,0,0,0,0]);
const branchCells=(values,colors=true)=>values.map((v,i)=>\`<td class="\${colors?['','green','amber','red','orange','purple'][i]:''}">\${v}</td>\`).join('');
$('branch-summary').innerHTML=reg.map(row=>\`<tr class="\${row[2]===b?'selected':''}"><th scope="row">\${esc(row[2])}</th>\${branchCells([row[6],row[3],row[4],row[5]-branchReschedule(row),branchReschedule(row),row[7]||0])}</tr>\`).join('')||'<tr><td colspan="7">Tidak ada branch.</td></tr>';
$('branch-total').innerHTML=\`<tr><th scope="row">\${esc(r||'NASIONAL')}</th>\${branchCells(totals,false)}</tr>\`;
const roadmapItems=Roadmap.build(d,rawStatus,getPlan);
const activeMilestone=roadmapItems.find(item=>item.key===selectedMilestone);
if(!activeMilestone) selectedMilestone='';
const road=$('roadmap'), previousScroll=road.parentElement.scrollLeft;
road.innerHTML=roadmapItems.map(item=>\`<button type="button" class="milestone \${item.overdue?'past':''} \${Number.isFinite(item.order)?'':'no-week'}" data-week="\${esc(item.key)}" aria-pressed="\${item.key===selectedMilestone}"><span>\${esc(item.label)}</span><span class="road-line"><i class="road-dot"></i></span><span>\${Number.isFinite(item.order)?'PLAN':'TOTAL'} \${item.rows.size}</span>\${displayStatuses.filter(k=>k==='DONE'||k==='OGP'||k==='NOK'||item.counts.has(k)).map(k=>\`<span class="\${cls(k)}">\${k} \${item.counts.get(k)||0}</span>\`).join('')}\${item.counts.has('Tidak dikenal')?\`<span class="muted">LAINNYA \${item.counts.get('Tidak dikenal')}</span>\`:''}</button>\`).join('')||'<p class="muted">Tidak ada segmen untuk cakupan ini.</p>';
road.parentElement.scrollLeft=previousScroll;
road.querySelectorAll('button').forEach(button=>button.onclick=()=>{selectedMilestone=selectedMilestone===button.dataset.week?'':button.dataset.week;render();[...road.querySelectorAll('button')].find(el=>el.dataset.week===button.dataset.week)?.focus({preventScroll:true})});
$('roadmap-note').textContent='Target dari kolom AZ. NOK lewat minggu laporan = RESCHEDULE; OGP tetap OGP. KPI membagi NOK Broadcast berdasarkan detail yang cocok. '+(activeMilestone?'Detail: '+activeMilestone.label+'. Klik lagi untuk melepas filter.':'Klik minggu untuk memfilter detail.')+(!roadmapReport?' Tanggal laporan tidak terbaca; RESCHEDULE tidak dihitung.':'');
let [done,ogp,nok,total]=`);
replace("$('scope').textContent=", "nok-=reschedule;$('scope').textContent=");
replace("['NOT YET / NOK',nok,pct(nok,total),'red','NOK']", "['NOK',nok,pct(nok,total),'red','NOK'],['RESCHEDULE',reschedule,pct(reschedule,total),'orange','RESCHEDULE'],...(kendala?[['KENDALA',kendala,pct(kendala,total),'purple','KENDALA']]:[])");
replace('<div id="benchmark"></div>', '<div id="benchmark"></div><div class="bench-key muted"><span class="green">● ≥90%</span><span class="amber">● 80–&lt;90%</span><span class="red">● &lt;80%</span></div>');
replace('<div class="fill" style=', '<div class="fill ${x[6]&&x[3]/x[6]>=.9?\'bench-high\':x[6]&&x[3]/x[6]>=.8?\'bench-mid\':x[6]?\'bench-low\':\'\'}" style=');
replace("['DONE','OGP','NOK'].map(k=>", 'displayStatuses.map(k=>');
replace('<li>ATBT: percepat ${ogp} OGP dan tindak lanjuti ${nok} NOK sesuai target serta kendala di tabel.</li>', '<li>Rekomendasi ATBT: percepat ${ogp} OGP, tindak lanjuti ${nok} NOK, dan jadwalkan ulang ${reschedule} RESCHEDULE sesuai kendala di tabel.</li>');
replace("filtered=d.filter(x=>(!f||", "filtered=d.filter(x=>(!activeMilestone||activeMilestone.rows.has(x))&&(!f||");
replace("$('reset').onclick=()=>{", "$('reset').onclick=()=>{selectedMilestone='';");
replace("'Jumlah Site Impact'],...filtered];", "'Jumlah Site Impact','Status Dashboard'],...filtered.map(row=>[...row,stat(row)])];");
replace('<script>\nlet S=', '<script src="/roadmap.js"></script><script>\nlet S=');
replace(';render();</script>', ';render();</script>\n<script src="/live.js" defer></script>');

fs.mkdirSync(output, { recursive: true });
fs.writeFileSync(path.join(output, 'index.html'), html);
for (const file of ['live.js', 'login.html', 'login.js', 'roadmap.js']) {
  fs.copyFileSync(path.join(__dirname, file), path.join(output, file));
}
