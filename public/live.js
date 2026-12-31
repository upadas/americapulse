'use strict';
const get=id=>document.getElementById(id);
function el(tag,text,cls){const x=document.createElement(tag);if(text!=null)x.textContent=text;if(cls)x.className=cls;return x}
function sourceLink(url,label){let u;try{u=new URL(url)}catch{return el('span',label)}if(u.protocol!=='https:'||!['fred.stlouisfed.org','www.federalreserve.gov','www.bls.gov','www.bea.gov'].includes(u.hostname))return el('span',label);const a=el('a',label);a.href=u.href;a.target='_blank';a.rel='noopener noreferrer';return a}
function hero(){const c=get('heroChart');if(!c.clientWidth)return;const w=c.clientWidth,h=200,d=devicePixelRatio||1;c.width=w*d;c.height=h*d;c.style.height=h+'px';const ctx=c.getContext('2d');ctx.scale(d,d);const v=[5.4,5,8.5,11.2,10.4],xp=i=>15+i*(w-30)/4,yp=n=>h-25-n*12;ctx.strokeStyle='#d8eaff33';ctx.lineWidth=1;[0,5,10].forEach(n=>{ctx.beginPath();ctx.moveTo(10,yp(n));ctx.lineTo(w-10,yp(n));ctx.stroke()});const gradient=ctx.createLinearGradient(0,20,0,h);gradient.addColorStop(0,'#70b7ff66');gradient.addColorStop(1,'#70b7ff00');ctx.beginPath();ctx.moveTo(xp(0),yp(0));v.forEach((n,i)=>ctx.lineTo(xp(i),yp(n)));ctx.lineTo(xp(4),yp(0));ctx.closePath();ctx.fillStyle=gradient;ctx.fill();ctx.beginPath();v.forEach((n,i)=>i?ctx.lineTo(xp(i),yp(n)):ctx.moveTo(xp(i),yp(n)));ctx.strokeStyle='#96cdff';ctx.lineWidth=3;ctx.stroke();ctx.fillStyle='#cee0fc';ctx.font='12px system-ui';ctx.fillText("Q3 '25",10,h-6);ctx.textAlign='right';ctx.fillText("Q3 '26",w-10,h-6);}
let seriesMap={};
function automaticChart(){if(!get('autoSeries').value)return;const s=seriesMap[get('autoSeries').value];if(!s)return;const c=get('autoChart');if(!c.clientWidth)return;const vals=s.observations.slice(-240),w=c.clientWidth,h=290,d=devicePixelRatio||1;c.width=w*d;c.height=h*d;c.style.height=h+'px';let x=c.getContext('2d');x.scale(d,d);let low=Math.min(...vals.map(o=>o.value)),high=Math.max(...vals.map(o=>o.value)),padding=(high-low||1)*.1;low-=padding;high+=padding;let px=i=>55+i*(w-70)/Math.max(1,vals.length-1),py=n=>20+(high-n)*(h-60)/(high-low);x.font='12px system-ui';x.fillStyle='#50627b';for(let i=0;i<5;i++){let n=low+i*(high-low)/4,y=py(n);x.strokeStyle='#d8e1ee';x.beginPath();x.moveTo(55,y);x.lineTo(w-15,y);x.stroke();x.fillText(n.toFixed(Math.abs(n)<100?1:0),4,y+3)}x.beginPath();vals.forEach((o,i)=>i?x.lineTo(px(i),py(o.value)):x.moveTo(px(i),py(o.value)));x.strokeStyle='#1756a6';x.lineWidth=2.5;x.stroke();x.fillText(vals[0].date,55,h-15);x.textAlign='right';x.fillText(vals.at(-1).date,w-15,h-15);get('autoNote').textContent=s.unit+' · '+s.source+' · '+vals.length+' latest observations, up to 240 shown. Last verified '+s.verifiedAt.slice(0,10)+'.';}
async function loadLive(){try{const response=await fetch('/api/snapshot');if(!response.ok)throw Error('unavailable');const data=await response.json();if(data.status!=='ready'){get('liveMeta').textContent='Awaiting configured ingestion';return}
const stamp=new Date(data.checkedAt);get('liveStatus').textContent='Last automatic check '+stamp.toLocaleDateString('en-US');get('liveMeta').textContent='Sources checked '+stamp.toLocaleDateString('en-US');
seriesMap=data.series||{};const host=get('autoIndicators');host.replaceChildren();
for(const s of Object.values(seriesMap)){const current=s.observations.at(-1);if(!current)continue;const box=el('article',null,'live-metric');box.append(el('h3',s.name),el('strong',current.value.toLocaleString('en-US',{maximumFractionDigits:2})),el('p',s.unit+' · '+current.date),el('p','Verified '+s.verifiedAt.slice(0,10)),sourceLink(s.sourceUrl,s.source));host.append(box);bindPreview(box,()=>livePreview(s));const opt=el('option',s.name);opt.value=s.id;get('autoSeries').append(opt)}
if(Object.keys(seriesMap).length){get('autoTrend').classList.remove('hidden');automaticChart()}else host.append(el('p','No automatic observations have passed validation yet.'));
const changes=data.changes||[];get('changeSummary').textContent=changes.length?changes.length+' indicators have a new or revised latest observation.':'No new or revised latest observations in this check; that does not mean the economy was unchanged.';for(const change of changes){const s=seriesMap[change.id];if(!s)continue;const item=el('article',null,'news-item');item.append(el('strong',s.name),el('p',change.previousValue+' ('+change.previousDate+') → '+change.value+' ('+change.date+') · '+s.unit),sourceLink(s.sourceUrl,'Original data series'));get('changedIndicators').append(item)}const news=get('newsList');news.replaceChildren();get('newsStatus').textContent=data.news.length?'Original releases · linked to the source':'No verified agency news items yet';for(const n of data.news){const item=el('article',null,'news-item');item.append(sourceLink(n.url,n.title),el('p',n.source+' · '+n.publishedAt.slice(0,10)));news.append(item)}
const statuses=data.statuses||[];get('runHealth').textContent=statuses.filter(s=>s.ok).length+' sources succeeded · '+statuses.filter(s=>!s.ok).length+' failed on latest check. Failed sources retain their previously verified observations.';const health=get('sourceHealth');for(const s of statuses){const r=el('div',null,'health-row');r.append(el('span',s.id),el('strong',s.ok?'Verified':'Failed / retained',s.ok?'status-ok':'status-failed'));health.append(r)}
}catch{get('liveMeta').textContent='Automatic feed unavailable';get('newsStatus').textContent='News feed unavailable. No unverified updates shown.'}}
get('autoSeries').onchange=automaticChart;window.addEventListener('resize',()=>{hero();automaticChart()});window.addEventListener('pulse-page',()=>{hero();automaticChart()});hero();loadLive();

// Use the same observations as the dashboard. Never interpolate missing periods.
const trendTitles = {
  'Real GDP growth':'Real GDP growth', 'Unemployment':'Unemployment rate',
  'Online purchases':'E-commerce sales growth', 'Total retail sales':'Total retail sales growth',
  'Real consumer spending':'Real consumption growth', 'Indoor mall traffic':'Indoor mall visit growth',
  'Real disposable income':'Real disposable income growth', 'Interest rate':'Federal funds effective rate'
};
const feedIds = {'CPI inflation':'CPIAUCNS','Personal saving rate':'PSAVERT',
  'Housing starts':'HOUST','Household debt service':'TDSP','Payroll jobs':'PAYEMS'};

function livePreview(s) {
  const rows=s.observations.filter(o=>Number.isFinite(o.value)).slice(-5);
  return {unit:s.unit+' · '+s.source, labels:rows.map(o=>o.date), values:rows.map(o=>o.value)};
}

function statPreview([name,value,period,,source]) {
  const trend=history.find(s=>s.title===trendTitles[name]);
  if(trend) return {...trend,unit:trend.unit+' · '+trend.source};
  const feed=seriesMap[feedIds[name]];
  if(feed){
    const chart=livePreview(feed);
    if(feed.id==='PAYEMS'){
      // PAYEMS is a level in thousands. The card reports monthly change.
      const changes=[], dates=[];
      chart.labels.forEach((date,i)=>{
        if(!i)return;
        const month=d=>Number(d.slice(0,4))*12+Number(d.slice(5,7));
        if(month(date)-month(chart.labels[i-1])===1){
          dates.push(date);
          changes.push(chart.values[i]-chart.values[i-1]);
        }
      });
      if(changes.length>1)return {unit:'Monthly change · thousands of jobs · '+feed.source,values:changes,labels:dates};
    }else if(chart.values.length>1)return chart;
  }
  const n=Number(value.replace('−','-').replace(/[$,%KMT+]/g,''));
  const comparison={
    'Average annual expenditures':[1.043,'2024','2025','$ per consumer unit'],
    'Average pretax income':[1.064,'2024','2025','$ per consumer unit'],
    'Household debt':[1.018,'Q2 2026','Q3 2026','$ trillions']
  }[name];
  if(comparison){
    const [ratio,start,end,unit]=comparison;
    return {unit:unit+' · '+source,labels:[start,end],values:[n/ratio,n],
      display:['≈'+(n/ratio).toLocaleString('en-US',{maximumFractionDigits:ratio===1.018?1:0}),value],
      note:'Prior period estimated from reported growth.'};
  }
  return {unit:period+' · '+source,labels:[period.split(' · ')[0]],values:[n],display:[value]};
}

const preview=el('aside',null,'stat-preview');
preview.id='stat-preview';
preview.hidden=true;
preview.setAttribute('role','tooltip');
document.body.append(preview);
let activeStat, closeTimer;
function hidePreview(){
  clearTimeout(closeTimer);
  if(activeStat)activeStat.trigger.setAttribute('aria-expanded','false');
  activeStat=null;
  preview.hidden=true;
}
function deferClose(){
  clearTimeout(closeTimer);
  closeTimer=setTimeout(hidePreview,150);
}
function drawPreview(title,chart){
  const {values,labels,unit,display}=chart;
  const plot=el('div',null,'stat-plot');
  const min=Math.min(0,...values), max=Math.max(0,...values), span=max-min||1;
  const zero=100*(-min)/span;
  values.forEach((v,i)=>{
    const column=el('div',null,'stat-column');
    const track=el('div',null,'stat-track');
    const bar=el('span',null,v<0?'stat-bar negative':'stat-bar');
    bar.style.bottom=(zero+100*Math.min(v,0)/span)+'%';
    bar.style.height=Math.abs(v)*100/span+'%';
    const axis=el('span',null,'stat-zero');
    axis.style.bottom=zero+'%';
    track.append(bar,axis);
    const label=display?.[i]??v.toLocaleString('en-US',{maximumFractionDigits:3,notation:Math.abs(v)>=10000?'compact':'standard'});
    column.append(el('b',label),track,el('span',labels[i]));
    plot.append(column);
  });
  preview.replaceChildren(el('strong',title),el('div',unit,'stat-unit'),plot);
  if(values.length===1||chart.note)preview.append(el('div',chart.note||'One observation available.','stat-note'));
}
function bindPreview(card,read){
  const value=card.querySelector('.value, strong');
  const title=card.querySelector('h3').textContent;
  const trigger=el('button',value.textContent,'stat-trigger');
  trigger.type='button';
  trigger.setAttribute('aria-label',title+' '+value.textContent+' — show chart');
  trigger.setAttribute('aria-expanded','false');
  trigger.setAttribute('aria-controls',preview.id);
  value.replaceChildren(trigger);
  const open=()=>{
    clearTimeout(closeTimer);
    if(activeStat?.card===card)return;
    hidePreview();
    activeStat={card,trigger};
    drawPreview(title,read());
    trigger.setAttribute('aria-expanded','true');
    preview.hidden=false;
    const r=card.getBoundingClientRect(), p=preview.getBoundingClientRect();
    const clamp=(v,limit)=>Math.max(8,Math.min(v,limit-8));
    preview.style.left=clamp(r.left+(r.width-p.width)/2,innerWidth-p.width)+'px';
    const below=innerHeight-r.bottom;
    const top=below>=p.height+16||below>r.top?r.bottom+6:r.top-p.height-6;
    preview.style.top=clamp(top,innerHeight-p.height)+'px';
  };
  card.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')open()});
  card.addEventListener('pointerleave',e=>{if(e.pointerType!=='touch'&&activeStat?.card===card)deferClose()});
  trigger.addEventListener('focus',open);
  trigger.addEventListener('blur',()=>{if(activeStat?.card===card)hidePreview()});
  card.addEventListener('click',e=>{if(!e.target.closest('a'))open()});
}
preview.addEventListener('pointerenter',()=>clearTimeout(closeTimer));
preview.addEventListener('pointerleave',e=>{if(e.pointerType!=='touch')deferClose()});
document.addEventListener('pointerdown',e=>{
  if(!activeStat?.card.contains(e.target)&&!preview.contains(e.target))hidePreview();
});
document.addEventListener('keydown',e=>{if(e.key==='Escape')hidePreview()});
for(const event of ['scroll','resize','pulse-page'])window.addEventListener(event,hidePreview);
for(const [id,stats] of [['metrics',metrics],['houseMetrics',household]]){
  get(id).querySelectorAll('.metric').forEach((card,i)=>bindPreview(card,()=>statPreview(stats[i])));
}
