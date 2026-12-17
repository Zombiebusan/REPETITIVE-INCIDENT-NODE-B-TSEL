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
let S=[],D=[],totalExcludesKendala=false;const liveStatusGroups=new Map(${JSON.stringify([...STATUSES])});const $=`);
replace(/const stat=x=>[^;]+;/, `const sourceStat=x=>liveStatusGroups.get(String(x[4]).trim().replace(/\\s+/g,' ').toUpperCase());
const rawStat=x=>sourceStat(x)||'Tidak dikenal';
let plans=new Map();
const getPlan=x=>plans.get(x);
const stat=x=>Roadmap.status(rawStat(x),getPlan(x));`);
replace("s==='RESCHEDULE'?'orange':'red'", "s==='RESCHEDULE'?'orange':s==='NOK'?'red':s==='KENDALA'?'purple':'muted'");
replace('<body><div id="slide">', '<body data-loading><header id="fixed-dashboard-header" aria-hidden="true" hidden><h1>PROGRES REPETITIVE INCIDENT NODE-B TSEL</h1><small id="fixed-report-period"></small></header><div id="overview-frame"><div id="slide">');
replace(/<small>[^<]+<\/small>/, '<small id="report-period">Memuat periode laporan…</small>');
replace('<span id="scope"', '<button id="fullscreen" type="button" hidden>Layar Penuh</button><button id="logout" type="button">Keluar</button><span id="scope"');
replace('<div class="cards" id="cards">', '<div class="sync-bar"><span id="sync-state" class="muted" role="status">Menghubungkan ke Google Sheets…</span><details id="sync-warnings" hidden><summary>Catatan validasi data</summary><ul id="sync-warning-list"></ul></details></div><div class="cards" id="cards">');
replace('<select id="status">', '<select id="status" aria-label="Filter status">');
replace('<option>RESCHEDULE</option></select>', '<option>RESCHEDULE</option><option>KENDALA</option></select>');
replace('<table class="mini-table"><thead>', '<table class="mini-table"><colgroup><col style="width:19%"><col style="width:8%"><col style="width:8%"><col style="width:7%"><col style="width:7%"><col style="width:16%"><col style="width:13%"><col style="width:22%"></colgroup><thead>');
replace('<th class="num">RESCHEDULE</th></tr></thead><tbody id="branchSummary">', '<th class="num">RESCHEDULE</th><th class="num">KENDALA</th><th class="num">TOTAL<br>(ORDER NON KENDALA)</th></tr></thead><tbody id="branchSummary">');
replace('<table id="alpro"><thead><tr><th>ALPRO</th><th>DONE</th><th>OGP</th><th>NOK</th><th>RESCHEDULE</th>', '<table id="alpro"><thead><tr><th>ALPRO</th><th>DONE</th><th>OGP</th><th>NOK</th><th>RESCHEDULE</th><th>KENDALA</th>');
replace('<div class="scroll"><table><thead><tr id="heads"></tr></thead><tbody id="rows"></tbody></table></div>', '<div class="scroll" role="region" aria-labelledby="detailTitle" tabindex="0" id="detail-tables"></div>');
replace('<section class="panel"><div id="hybrid">', '<section class="panel" id="roadmap-panel"><div id="hybrid">');
replace('<h2 id="detailTitle">', '<div id="incident-detail"><h2 id="detailTitle">');
replace('<div class="foot" id="target"></div></section></div><footer>', '<div class="foot" id="target"></div></div></section></div><footer>');
replace('</footer></main></div><dialog', '</footer></main></div></div><section id="branch-report" aria-labelledby="branch-report-title"><div class="branch-report-header"><h2 id="branch-report-title">DETAIL PER BRANCH | OGP, NOK &amp; RESCHEDULE</h2><label for="branch-report-filter">Branch <select id="branch-report-filter"><option value="">Semua Branch</option></select></label></div><div id="branch-tables"></div></section><dialog');
replace('/edit" target="_blank"', '/edit?gid=699973240#gid=699973240" target="_blank" rel="noopener noreferrer"');
replace('ADL020/ADL025: +1 DONE manual di luar Broadcast. Snapshot offline.', 'Sinkronisasi Google Sheets setiap 60 detik saat tab aktif.');
replace('OGP mencakup KENDALA PROGRESS; status asli di detail.', 'Total Program mencakup Kendala; Total (Order Non Kendala) mengecualikannya. OGP mencakup Assessment FO; Open Order mengikuti kelompok NOK/Reschedule.');
replace('</style>', `
body[data-loading] :is(.filters,.cards,.layout,#branch-report){display:none}
.sync-bar{display:flex;position:relative;align-items:center;gap:10px;margin:-4px 0 8px}
#sync-warnings{font-size:12px}
#sync-warning-list{position:absolute;z-index:3;top:100%;right:0;width:min(650px,100%);max-height:250px;overflow:auto;margin:4px 0;padding:10px 26px;background:white;border:1px solid #ccd7e0;box-shadow:0 4px 16px #112f4626}
.scroll th{z-index:1}.scroll:focus-visible{outline:2px solid #356d9a;outline-offset:2px}
.incident-table{min-width:680px}
.incident-table + .incident-table{margin-top:12px}
#roadmap-panel>#incident-detail{display:flex;flex:1;flex-direction:column;min-height:0}
#overview-frame{position:relative;overflow:hidden}
#fixed-dashboard-header{position:fixed;top:0;left:0;z-index:20;transform-origin:top left}
@media screen{
  #slide>header,#fixed-dashboard-header{box-shadow:0 0 0 100vw #112f46;clip-path:inset(0 -100vw)}
}
#branch-report{padding:16px clamp(12px,2.1vw,40px) 24px}
@media screen{#branch-report{padding-bottom:max(24px,calc(100dvh - 120px))}}
.branch-report-header{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px 16px;margin-bottom:12px}
.branch-report-header h2,.branch-report-header label{margin:0}
.branch-report-header label{display:flex;align-items:center;gap:8px}
#branch-tables{display:grid;gap:14px}
.branch-incident{min-width:0;border:1px solid #ccdbe7;border-radius:7px;background:white}
.branch-card-header{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:6px 12px;min-height:38px;padding:5px 10px;border-radius:6px 6px 0 0;background:#112f46;color:white}
.branch-card-header h3{margin:0;font-size:14px}
.branch-card-header label{display:flex;align-items:center;gap:6px;margin:0}
.branch-card-header select{padding:3px 6px;font-size:12px}
.branch-table-scroll{overflow-x:auto;border-radius:0 0 6px 6px}
.branch-table-scroll:focus-visible{outline:2px solid #356d9a;outline-offset:-2px}
.incident-table .status-title{background:#dce7ef;text-align:left;font-weight:bold}
.incident-table .status-title.ogp{color:#805400}.incident-table .status-title.nok{color:#a51621}.incident-table .status-title.reschedule{color:#99500a}
.incident-table .status-title.kendala{color:#753a91}
.incident-table th>button{border:0;border-radius:0;padding:0;background:none;color:inherit;text-align:left}
.incident-table th>button:hover{text-decoration:underline}
.incident-table tr[data-i]{cursor:pointer}
.incident-table :is(.rca-cell,.issue,.support){white-space:pre-wrap;overflow-wrap:anywhere}
.incident-table .support{min-width:125px}
.purple{color:#753a91}
#slide .mini-table{width:100%;table-layout:fixed;font-size:13px}
#slide .mini-table :is(th,td){padding:5px 4px;white-space:normal;overflow-wrap:anywhere;vertical-align:middle}
#slide .mini-table th{line-height:1.15}
@media(max-width:600px){
  #slide .mini-table{font-size:11px}
  #slide .mini-table :is(th,td){padding:4px 2px}
}
@media screen and (min-width:901px){
  #slide main{padding-inline:24px}
  #slide>header{padding-inline:24px}
  #fixed-dashboard-header{padding-inline:24px}
  #slide .layout{grid-template-columns:minmax(0,38%) minmax(0,1fr)}
}
@media(min-width:901px),print{
  #cards{grid-template-columns:repeat(7,minmax(0,1fr))}
  #cards .kpi h3{min-height:2.4em}
  #cards .kpi span{font-size:16px;margin-left:8px}
}
body{overflow-y:auto;overflow-x:hidden}
.branch-incident .incident-table{min-width:880px;table-layout:fixed}
.branch-incident .incident-table :is(th,td){overflow-wrap:anywhere;padding:6px 8px}
.branch-incident .incident-table th{position:static}
.branch-incident .incident-table .support{min-width:0}
.branch-incident .incident-table col:nth-child(1){width:16%}
.branch-incident .incident-table col:nth-child(2){width:9%}
.branch-incident .incident-table col:nth-child(3){width:7%}
.branch-incident .incident-table col:nth-child(4){width:12%}
.branch-incident .incident-table col:nth-child(5){width:9%}
.branch-incident .incident-table col:nth-child(6){width:13%}
.branch-incident .incident-table col:nth-child(7){width:18%}
@page branch-report{size:A4 landscape;margin:10mm}
@media print{
  html,body{width:auto;height:auto;overflow:visible}
  #overview-frame{height:1080px!important}
  #slide{width:1920px!important}
  #branch-report{page:branch-report}
  .sync-bar,#fixed-dashboard-header{display:none}
  #branch-tables{display:block}
  .branch-table-scroll{height:auto;overflow:visible}
  .branch-incident .incident-table{min-width:0}
  .branch-card-header,.branch-incident .incident-table thead{position:static}
  .branch-card-header label,.branch-report-header label{display:none}
  .incident-table thead{display:table-header-group}
  .incident-table tr{break-inside:avoid}
}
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
  $('planNote').textContent='Target dari kolom AZ. NOK lewat minggu laporan menjadi RESCHEDULE. OGP dan KENDALA dihitung terpisah. Klik minggu untuk menyaring detail. '+(activeRoad?'Detail: '+activeRoad.label+'. ':'')+(report?'':'Tanggal laporan tidak terbaca; RESCHEDULE tidak dihitung.');
}

`);
replace("${value('Tidak dikenal')?", "${value('KENDALA')?`<span class=\"purple\">KENDALA <b>${value('KENDALA')}</b></span>`:''}${value('Tidak dikenal')?");
replace('d=D.filter(x=>names.has(x[0]));', `d=!r&&!b?D:D.filter(x=>names.has(x[0]));
const scopeKey=JSON.stringify([r,b]);
if(roadScope!==scopeKey){roadScope=scopeKey;roadFilter=''}
const report=Roadmap.reportDate($('report-period').textContent);
plans=new Map(D.map(row=>[row,Roadmap.target(row[5],report)]));
const resByBranch=new Map();
for(const row of D)if(stat(row)==='RESCHEDULE')resByBranch.set(row[0],(resByBranch.get(row[0])||0)+1);
const branchRes=row=>Math.min(row[5],resByBranch.get(row[2])||0);`);
replace("let res=d.filter(x=>stat(x)==='RESCHEDULE').length;", 'let res=s.reduce((sum,row)=>sum+branchRes(row),0);');
replace("nok-=res;$('scope').textContent", `
nok-=res;
const kendala=s.reduce((sum,row)=>sum+(row[7]||0),0);
const {program,nonKendala}=programTotals(total,kendala);
$('scope').textContent`);
replace("['TOTAL PROGRAM',total,'Segmen','','']", "['TOTAL PROGRAM',program,'Segmen','','']");
replace("['DONE RECOVERY',done,pct(done,total),'green','DONE']", "['DONE RECOVERY',done,pct(done,program),'green','DONE']");
replace("['OGP + KENDALA',ogp,pct(ogp,total),'amber','OGP']", "['OGP',ogp,pct(ogp,program),'orange','OGP']");
replace("['NOK',nok,pct(nok,total),'red','NOK']", "['NOK',nok,pct(nok,program),'orange','NOK']");
replace("['RESCHEDULE',res,pct(res,total),'orange','RESCHEDULE']].map", "['RESCHEDULE',res,pct(res,program),'purple','RESCHEDULE'],['KENDALA',kendala,pct(kendala,program),'red','KENDALA'],['TOTAL (ORDER NON KENDALA)',nonKendala,'Segmen','','']].map");
replace("['DONE','OGP','NOK','RESCHEDULE'].map(k=>", "['DONE','OGP','NOK','RESCHEDULE','KENDALA'].map(k=>");
replace('TARGET 100% | Tambahan ${total-done} segmen DONE${total!==d.length?', 'TARGET 100% (NON KENDALA) | Tambahan ${nonKendala-done} segmen DONE${program!==d.length?');
replace(/let summaryRows=[\s\S]*?(?=let grand=)/, `
let summaryRows=bench.map(x=>{
  const rows=r?[x]:reg.filter(row=>row[1]===x[2]);
  const res=rows.reduce((sum,row)=>sum+branchRes(row),0);
  const kendala=rows.reduce((sum,row)=>sum+(row[7]||0),0);
  const totals=programTotals(x[6],kendala);
  return {name:x[2],done:x[3],ogp:x[4],nok:x[5]-res,res,kendala,total:totals.program,nonKendala:totals.nonKendala};
});`);
replace('total:a.total+x.total}),{done:0,ogp:0,nok:0,res:0,total:0}', 'total:a.total+x.total,kendala:a.kendala+x.kendala,nonKendala:a.nonKendala+x.nonKendala}),{done:0,ogp:0,nok:0,res:0,total:0,kendala:0,nonKendala:0}');
replace('<td class="num">${x.res}</td></tr>', '<td class="num">${x.res}</td><td class="num red">${x.kendala}</td><td class="num">${x.nonKendala}</td></tr>');
replace('<td class="num">${grand.res}</td></tr>', '<td class="num">${grand.res}</td><td class="num">${grand.kendala}</td><td class="num">${grand.nonKendala}</td></tr>');
replace('rc={};', 'rc=Object.create(null);');
replace('hybrid(d);', 'hybrid(d,report);');
replace("'DETAIL '+d.length+' SEGMEN | HISTORICAL INCIDENT'", "'HISTORICAL INCIDENT'");
replace('(!roadFilter||roadKey(x)===roadFilter)', '(!activeRoad||activeRoad.rows.has(x))');
replace(/filtered=d\.filter[\s\S]*?(?=\$\('target'\)\.textContent)/, `
const matching=d.filter(x=>(!activeRoad||activeRoad.rows.has(x))&&(!q||(x.join(' ')+' '+stat(x)).toLowerCase().includes(q)));
if(sort>=0)matching.sort((a,b)=>dir*(sort===2?num(a[2])-num(b[2]):String(sort===4?stat(a):a[sort]||'').localeCompare(String(sort===4?stat(b):b[sort]||''))));
filtered=matching.filter(x=>!f||stat(x)===f);
const branchReportSelect=$('branch-report-filter');
const scopedBranches=[...new Set(s.map(row=>row[2]))].sort((a,b)=>a.localeCompare(b,'id'));
const reportBranch=scopedBranches.includes(branchReportSelect.value)?branchReportSelect.value:'';
opt(branchReportSelect,scopedBranches,'Semua Branch',reportBranch);
branchFiltered=matching.filter(x=>branchStatuses().includes(stat(x))&&(!reportBranch||x[0]===reportBranch));
renderDetailTables(false,b,[],filtered);
renderDetailTables(true,b,reportBranch?[reportBranch]:scopedBranches,branchFiltered);
$('count').textContent=\`Menampilkan \${filtered.length} dari \${d.length} segmen · Klik baris untuk detail lengkap.\`;
`);
replace(/^\$\('heads'\)\.innerHTML=[^\r\n]+?(?=\$\('region'\)\.onchange)/m, `
const branchStatuses=()=>['OGP','NOK','RESCHEDULE','KENDALA'];
function programTotals(total,kendala){
  return {program:totalExcludesKendala?total+kendala:total,nonKendala:totalExcludesKendala?total:Math.max(0,total-kendala)};
}
const branchStatusFilters=new Map();
let branchFiltered=[];
const detailHeaders=[['SITE ID / GROUP',1],['ALPRO',3],['JML INC',2],['STATUS',4],['TARGET',5],['RCA',9],['KENDALA / UPDATE',6],['SUPPORT NEEDED',14]];
function renderDetailTables(grouped, branch, branchNames, rowsToRender) {
  const groups=new Map((grouped?branchNames:['']).map(name=>[name,new Map()]));
  rowsToRender.forEach((row,index)=>{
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
  const container=$(grouped?'branch-tables':'detail-tables');
  const previousScroll=new Map([...container.querySelectorAll('.branch-table-scroll')].map(el=>[el.dataset.branch,el.scrollLeft]));
  container.innerHTML=grouped?[...groups].sort(([a],[b])=>a.localeCompare(b,'id')).map(([name,sets],i)=>{
    const allStatuses=branchStatuses();
    const saved=branchStatusFilters.get(name);
    const selected=allStatuses.includes(saved)||saved==='with-data'?saved:'';
    const statuses=selected==='with-data'?allStatuses.filter(status=>sets.get(status)?.length):selected?[selected]:allStatuses;
    const options=[['','Semua status'],['with-data','Status dengan data'],...allStatuses.map(status=>[status,status])]
      .map(([value,label])=>\`<option value="\${value}"\${selected===value?' selected':''}>\${label}</option>\`).join('');
    return \`<section class="branch-incident" aria-labelledby="branch-card-\${i}"><header class="branch-card-header"><h3 id="branch-card-\${i}">\${esc(name)}</h3><label>Status <select id="branch-status-\${i}" class="branch-status" data-branch="\${esc(name)}" aria-label="Status \${esc(name)}">\${options}</select></label></header><div class="branch-table-scroll" data-branch="\${esc(name)}" role="region" aria-labelledby="branch-card-\${i}" tabindex="0">\${statuses.map(status=>makeTable(sets.get(status)||[],status)).join('')||'<p class="muted">Tidak ada segmen yang cocok dengan filter.</p>'}</div></section>\`;
  }).join('')||'<p class="muted">Tidak ada branch untuk cakupan ini.</p>':makeTable(groups.get('').get('')||[],'');
  container.querySelectorAll('.branch-table-scroll').forEach(el=>{
    el.scrollLeft=previousScroll.get(el.dataset.branch)||0;
  });
}
$('branch-report-filter').onchange=render;
$('branch-tables').onchange=event=>{
  const select=event.target.closest('.branch-status');
  if(!select)return;
  branchStatusFilters.set(select.dataset.branch,select.value);
  render();
  $(select.id)?.focus({preventScroll:true});
};
for(const container of [$('detail-tables'),$('branch-tables')])container.onclick=event=>{
  const button=event.target.closest('[data-sort]');
  if(button){
    const index=+button.dataset.sort;
    const tableIndex=[...container.querySelectorAll('table')].indexOf(button.closest('table'));
    dir=sort===index?-dir:1;sort=index;render();
    container.querySelectorAll('table')[tableIndex]?.querySelector(\`[data-sort="\${index}"]\`)?.focus({preventScroll:true});
    return;
  }
  const row=event.target.closest('tr[data-i]');
  if(!row)return;
  const x=(container.id==='branch-tables'?branchFiltered:filtered)[+row.dataset.i];
  const labels=['Branch','Site Impact','Total Kejadian','ALPRO','Update Progres Actual','Target','Kendala / Update','Link Segment','Tim','RCA Dominan','Solution Dominan','Group ID','Tanggal Recovery','Jumlah Site Impact','Support Needed','Status Dashboard'];
  const values=[...x.slice(0,14),x[14]??'',stat(x)];
  $('detailbody').innerHTML=labels.map((label,i)=>\`<div><b>\${label}:</b> \${esc(values[i])||'—'}</div>\`).join('');
  $('modal').showModal();
};
`);
replace("$('reset').onclick=()=>{roadFilter='';", "$('reset').onclick=()=>{roadFilter='';branchStatusFilters.clear();$('branch-report-filter').value='';");
replace(/function fitSlide\(\)\{[^\r\n]*?addEventListener\('resize',fitSlide\);fitSlide\(\);/, `
function fitSlide(){
  const slide=$('slide'),frame=$('overview-frame');
  if(innerWidth<=900){
    slide.style.width='';slide.style.transform='';slide.style.left='';slide.style.top='';frame.style.height='';
    updateFixedHeader();
    return;
  }
  const width=document.documentElement.clientWidth;
  const z=Math.min(width/1920,innerHeight/1080);
  frame.style.height=innerHeight+'px';
  // Expand the layout on wide screens without stretching the typography.
  slide.style.width=\`\${width/z}px\`;
  slide.style.transform=\`scale(\${z})\`;
  slide.style.left='0px';
  slide.style.top=\`\${(innerHeight-1080*z)/2}px\`;
  updateFixedHeader();
}
function updateFixedHeader(){
  const original=document.querySelector('#slide > header'),fixed=$('fixed-dashboard-header');
  const rect=original.getBoundingClientRect();
  fixed.hidden=rect.top>=0||!original.offsetWidth;
  if(fixed.hidden)return;
  fixed.style.width=original.offsetWidth+'px';
  fixed.style.left=rect.left+'px';
  fixed.style.transform=\`scale(\${rect.width/original.offsetWidth})\`;
}
addEventListener('scroll',updateFixedHeader,{passive:true});
addEventListener('resize',fitSlide);fitSlide();
`);
replace("'Jumlah Site Impact'],...filtered.map(x=>x.map((v,i)=>i===4&&stat(x)==='RESCHEDULE'?'RESCHEDULE':v))];", "'Jumlah Site Impact','Support Needed','Status Dashboard'],...filtered.map(x=>[...x.slice(0,14),x[14]??'',stat(x)])];");
replace('</script></body></html>', '</script><script src="/present.js" defer></script><script src="/live.js" defer></script></body></html>');

function exportHtml({ S, D, period, checkedAt, warnings, totalExcludesKendala }) {
  const readScript = file => fs.readFileSync(path.join(__dirname, file), 'utf8');
  // Prevent sheet text from closing the inert JSON script element.
  const json = JSON.stringify({ S, D, period, checkedAt, warnings, totalExcludesKendala }).replace(/</g, '\\u003c');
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
