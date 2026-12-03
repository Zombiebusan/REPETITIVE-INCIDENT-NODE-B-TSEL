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
replace('<div class="scroll"><table><thead><tr id="heads">', '<div class="scroll" role="region" aria-labelledby="detailTitle" tabindex="0"><table><thead><tr id="heads">');
replace('/edit" target="_blank"', '/edit?gid=699973240#gid=699973240" target="_blank" rel="noopener noreferrer"');
replace('ADL020/ADL025: +1 DONE manual di luar Broadcast. Snapshot offline.', 'Sinkronisasi Google Sheets setiap 60 detik saat tab aktif.');
replace('</style>', `
body[data-loading] :is(.filters,.cards,.layout){display:none}
.sync-bar{display:flex;position:relative;align-items:center;gap:10px;margin:-4px 0 8px}
#sync-warnings{font-size:12px}
#sync-warning-list{position:absolute;z-index:3;top:100%;right:0;width:min(650px,100%);max-height:250px;overflow:auto;margin:4px 0;padding:10px 26px;background:white;border:1px solid #ccd7e0;box-shadow:0 4px 16px #112f4626}
.scroll th{z-index:1}.scroll:focus-visible{outline:2px solid #356d9a;outline-offset:2px}
@media print{.sync-bar{display:none}}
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
replace("'Jumlah Site Impact'],...filtered.map(x=>x.map((v,i)=>i===4&&stat(x)==='RESCHEDULE'?'RESCHEDULE':v))];", "'Jumlah Site Impact','Status Dashboard'],...filtered.map(x=>[...x,stat(x)])];");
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
