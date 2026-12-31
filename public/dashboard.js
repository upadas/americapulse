// Public disclosures reviewed 2026-12-28. Preserve estimates, thresholds and time windows.
(()=>{
const monthly=[246283,264458,300804,344687,410914,380719,412493,436915,325378,413009,258753];
const change=[16.2,16,-7.3,4.5,-1.9,-1.6,-3.9,-2,-13.1,16.9,-6.7];
const slugs='jan feb march april may june july aug september october november'.split(' ');
const kop='https://visitkop.com/';
const pa26=kop+'king-of-prussia-sees-strong-retail-traffic-over-thanksgiving-weekend/';
const pa25=kop+'king-of-prussia-mall-leads-thanksgiving-weekend-visits/';
const pa24=kop+'black-friday-visits-return-to-pre-pandemic-levels-king-of-prussia-mall-leads-the-retail-comeback/';
const tx='https://www.bisnow.com/news/dallas-ft-worth/retail/dfw-s-top-malls-are-thriving-drawing-more-visitors-and-rising-in-value';
const district='KOP District · Placer.ai';
const rows=[];
function add(name,place,type,period,value,metric,source,url){rows.push([name,place,type,period,value,metric,source,url])}
monthly.forEach((v,i)=>add('Pearl Street Mall','Boulder, CO','Monthly',slugs[i].slice(0,3).replace(/^./,s=>s.toUpperCase())+' 2026',v.toLocaleString('en-US'),'Estimated visits · '+(change[i]>0?'+':'')+change[i].toFixed(1)+'% YoY','Downtown Boulder · Placer.ai','https://ctycms.com/co-boulder/docs/'+slugs[i]+'-2026-monthly-parks-snapshot'+(i>=9?'-placer':'')+'.pdf#page=2'));
for(const [year,val,url] of [[2019,'156,600',pa24],[2024,'159,600',pa24],[2025,'170,000',pa25],[2026,'166,800',pa26]])add('King of Prussia Mall','King of Prussia, PA','Black Friday','Black Friday '+year,val,'Estimated visits',district,url);
for(const [year,val,id] of [[2025,'Over 235,000',28577],[2026,'About 240,000',28919]])add('Mall of America','Bloomington, MN','Black Friday','Black Friday '+year,val,'Reported guests','Mall of America','https://www.mallofamerica.com/press-release/'+id);
for(const [name,v] of [['King of Prussia Mall','303,600'],['King of Prussia Town Center','59,900'],['Valley Forge Shopping Center','55,300'],['Overlook at King of Prussia','13,700']])add(name,'King of Prussia, PA','Weekend','Nov 27–29, 2026',v,'Estimated visits',district,pa26);
for(const [name,loc,v,p] of [['Galleria Dallas','Dallas','Nearly 9%','Sep 12'],['NorthPark Center','Dallas','Over 6%','Sep 12'],['Stonebriar Centre','Frisco','Nearly 3%','Aug 31'],['Town East Mall','Mesquite','Nearly 3%','Aug 31']])add(name,loc+', TX','Growth','Jan 1 – '+p+', 2026',v,'Visit growth YoY','Bisnow · Placer.ai',tx);
add('Westfield U.S. flagships','U.S. portfolio','Growth','Jan–Sep 2026','1.9%','Footfall growth YoY','URW · nine-month results','https://financialfilings.com/filings/unibail-rodamco-westfield-se/earnings-release/2026/74550919/');
const el=id=>document.getElementById(id);
const names=['Monthly','Black Friday','Weekend','Growth'];
const fmt=v=>v.toLocaleString('en-US',{maximumFractionDigits:3});
const pct=v=>(v>0?'+':'')+v.toFixed(1)+'%';
const tint=v=>v<0?'#b44630':'#08776a';
function bars(labels,vs,units,detail){
 const hi=Math.max(0,...vs),lo=Math.min(0,...vs),range=hi-lo||1;
 return '<div class="bars">'+vs.map((v,i)=>{
 const value=units?units[i]:fmt(v), title=labels[i]+' · '+value;
 return '<button type="button" data-point="'+i+'" title="'+title+'" aria-label="'+title+'"><span class="track"><i style="bottom:'+(-lo/range*100)+'%"></i><b style="height:'+Math.abs(v)/range*100+'%;bottom:'+(Math.min(v,0)-lo)/range*100+'%;background:'+tint(v)+'"></b></span><span>'+labels[i]+'</span></button>'
 }).join('')+'</div><div class="reading" aria-live="polite">'+detail(vs.length-1)+'</div>'
}
function panel(host,head,sub,top,labels,vs,units,detail,note){
 const c=document.createElement('article');c.className='panel mini';
 c.innerHTML='<h3>'+head+'</h3><div class="caption">'+sub+'</div><div class="headline">'+top+'</div>'+bars(labels,vs,units,detail)+'<div class="caption">'+note+'</div>';
 const buttons=c.querySelectorAll('[data-point]');
 buttons.forEach((b,i)=>{const select=()=>{buttons.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));c.querySelector('.reading').innerHTML=detail(i)};b.onclick=select;b.onfocus=select;b.onmouseenter=select});
 buttons[buttons.length-1].setAttribute('aria-pressed','true');host.append(c)
}
const link=(u,t)=>'<a rel="noopener" target="_blank" href="'+u+'">'+t+'</a>';
function trend(){
 const host=el('mallGrid');host.replaceChildren();
 const q=el('mallFind').value.toLowerCase().trim(),filter=el('direction').value;
 const groups=[...new Set(rows.map(r=>r[0]))];let count=0;
 for(const title of groups){
 const data=rows.filter(r=>r[0]===title),first=data[0],kind=first[2];
 const portfolio=first[1]==='U.S. portfolio';
 const sel=data.filter(r=>r[2]===kind),last=sel.at(-1);
 const raw=r=>Number(r[4].replace(/[^0-9.-]/g,''));
 const delta=kind==='Monthly'?(el('basis').value==='yoy'?change.at(-1):(monthly.at(-1)/monthly.at(-2)-1)*100):kind==='Growth'?raw(last):kind==='Black Friday'&&sel.length>1&&!last[4].includes('About')?(raw(last)/raw(sel.at(-2))-1)*100:null;
 const dir=delta==null?(last[7].endsWith('/28919')?'up':'single'):delta<0?'down':delta>0?'up':'flat';
 const movement=delta===null?'':(delta<0?'↓ ':delta>0?'↑ ':'')+Math.abs(delta).toFixed(1)+'%';
 if(!portfolio&&((filter&&dir!==filter)||!data.flat().join(' ').toLowerCase().includes(q)))continue;
 if(!portfolio)count++;
 let labels=sel.map(r=>r[3].slice(-4)),vs=sel.map(r=>Number(r[4].replace(/[^0-9.]/g,''))),units=sel.map(r=>r[4]),note='',top='',sub=first[1]+' · ',what=' visits';
 if(kind==='Monthly'){
 const yoy=el('basis').value==='yoy';
 labels=slugs.map(x=>x.slice(0,3).replace(/^./,c=>c.toUpperCase()));
 vs=yoy?change:monthly;units=yoy?change.map(pct):monthly.map(fmt);
 sub+='2026 pedestrian mall';what=yoy?' YoY':' visits';
 top=movement+(yoy?' YoY':' MoM');
 note=yoy?'Each month vs. the same month in 2025.':'Monthly visits. Headline compares November with October.';
 }else if(kind==='Black Friday'){
 sub+='Black Friday';
 if(title==='Mall of America'){top='↑ Record turnout';note='Operator reported a new record. Rounded figures prevent an exact growth rate.';what=' guests'}
 else{top=movement+' YoY';note='2026 vs. 2025, from rounded estimates. No 2020–23 data. '+link(data.at(-1)[7],'Three-day weekend · 303,600 visits')}
 }else if(kind==='Growth'){
 sub+=last[3];top=(delta<0?'↓ ':'↑ ')+last[4]+' YoY';what=' growth';
 labels=['2026 vs. 2025'];vs=[delta];units=[last[4]];
 note='Year-to-date change. Scale −10% to +10%. Qualified figures are approximate.';
 }else{
 labels=['Nov 27–29, 2026'];sub+='Holiday weekend';top=last[4]+' visits';note='No prior comparison. Each weekend bar uses the same 60,000-visit scale.';
 }
 const detail=i=>{if(kind==='Growth')return (last[3]+' · '+last[4]+' growth')+' · '+link(last[7],'Source');
 const r=sel[i];return r[3]+' · <strong>'+units[i]+what+'</strong> · '+link(r[7],'Source')};
 if(portfolio)el('portfolioChart').replaceChildren();
 panel(portfolio?el('portfolioChart'):host,title,sub,'<span style="color:'+(dir==='single'?'#355473':tint(dir==='up'?1:-1))+'">'+top+'</span>',labels,vs,units,detail,note);
 if(kind==='Growth'){const target=portfolio?el('portfolioChart'):host;const card=target.lastElementChild;card.querySelector('.track i').style.bottom='50%';const bb=card.querySelector('.track b');bb.style.height=Math.min(50,Math.abs(delta)*5)+'%';bb.style.bottom=(delta<0?50-Math.min(50,-delta*5):50)+'%'}
 if(dir==='single'){const bar=host.lastElementChild.querySelector('.track b');bar.style.height=vs[0]/600+'%';bar.style.background='#5377bd'}
 }
 el('mallCount').textContent=count?count+' of 10 properties':'No properties match these filters.';
}
for(const id of ['direction','basis'])el(id).onchange=trend;
el('mallFind').oninput=trend;
el('mallReset').onclick=()=>{el('mallFind').value='';el('direction').value='';el('basis').value='yoy';trend()};
history.forEach((s,i)=>{
 const detail=j=>s.labels[j]+' · <strong>'+fmt(s.values[j])+'</strong> · '+link(s.links?.[j]||s.url,s.source);
 const v=s.values.at(-1),d=v-s.values.at(-2);
 const unit=s.unit.includes('$')?' billion dollars':' percentage points';
 panel(el('econGrid'),s.title,s.unit,fmt(v)+(s.unit.includes('$')?'B':'%'),s.labels.map(x=>x.replace('2026 ','').replace(' 2026','').replace('2025 ','25 ')),s.values,null,detail,(d>0?'↑ ':d<0?'↓ ':'')+fmt(Math.abs(d))+unit+' vs. '+s.labels.at(-2))
});
panel(el('incomeGrid'),'Income and spending growth','Average per consumer unit · 2025 vs. 2024','2.1 percentage points apart',['Pretax income','Expenditures'],[6.4,4.3],null,i=>(i?'Spending +4.3% · $81,905':'Pretax income +6.4% · $110,847')+' · '+link(urls.ce,'BLS'),'Income grew faster than spending. Both figures are averages.');
let displayed;
function draw(){
 const q=el('footQuery').value.trim().toLowerCase(),type=el('footType').value;
 displayed=rows.filter(r=>(!type||type===r[2])&&r.slice(0,7).join(' ').toLowerCase().includes(q)).reverse();
 el('footTotal').textContent=displayed.length+' of '+rows.length+' observations';
 el('footDownload').disabled=!displayed.length;
 const body=el('footRows');body.replaceChildren();
 for(const r of displayed){
 const tr=body.insertRow(); for(const i of [0,3,4,5,6]){
 const td=tr.insertCell();td.style.whiteSpace='normal';
 if(i===0){const strong=document.createElement('strong');strong.textContent=r[0];td.append(strong,document.createElement('br'),r[1])}
 else if(i===6){const a=document.createElement('a');a.href=r[7];a.textContent=r[6];a.target='_blank';a.rel='noopener';td.append(a)}
 else td.textContent=r[i];
 }}
 if(!displayed.length){const td=body.insertRow().insertCell();td.colSpan=5;td.textContent='No matching reports. Clear the filters to see all.'}
}
el('footType').append(...names.map(x=>new Option(x,x)));
el('footQuery').oninput=draw;el('footType').onchange=draw;
el('footClear').onclick=()=>{el('footQuery').value='';el('footType').value='';draw()};
el('footDownload').onclick=()=>{
 const csv=[['Property','Location','Series','Period','Reported value','Metric','Source','URL'],...displayed].map(row=>row.map(v=>'"'+v.replaceAll('"','""')+'"').join(',')).join('\r\n');
 const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));link.download='americapulse-footfall.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000)
};
trend();draw();
const fred=[
 ['ICSA','Initial claims',['Nov 21','Nov 28','Dec 5','Dec 12','Dec 19'],[191000,181000,195000,181000,181000],'New unemployment insurance claims · week ending'],
 ['CCSA','Continued claims',['Nov 14','Nov 21','Nov 28','Dec 5','Dec 12'],[1686000,1712000,1653000,1671000,1652000],'Continued unemployment claims · week ending'],
 ['UNRATE','Unemployment rate',['Jul','Aug','Sep','Oct','Nov'],[4.1,4.1,4.2,4.1,4.0],'Share of the labor force · monthly'],
 ['JTSLDL','Layoffs and discharges',['Jun','Jul','Aug','Sep','Oct'],[1785000,1702000,1768000,1657000,1567000],'Nonfarm jobs · monthly · converted from thousands']
];
for(const [id,title,ls,vs,desc] of fred){
 const rate=id==='UNRATE', end=vs.at(-1), diff=+(end-vs.at(-2)).toFixed(2),f=v=>rate?v.toFixed(1)+'%':fmt(v);
 panel(el('laborGrid'),title,desc, f(end)+' · '+ls.at(-1),ls,vs,vs.map(f),i=>ls[i]+' 2026 · '+f(vs[i])+' · '+link('https://fred.stlouisfed.org/series/'+id,'FRED '+id),diff===0?'Unchanged from '+ls.at(-2):(diff>0?'↑ ':'↓ ')+fmt(Math.abs(diff))+(rate?' percentage point':'')+' vs. '+ls.at(-2))
}
const agency={PA:'https://www.pa.gov/agencies/dli/programs-services/workforce-development-home/warn-requirements/warn-notices?os=os',WV:'https://workforcewv.org/wp-content/uploads/2026/12/Marfork-Coal-Company-WARN-12-1-26.pdf',TX:'https://data.texas.gov/d/8w53-c4f6'};
const notices=[
 ['2026-12-31','2027-02-06','Mountain Laurel Recovery Center','Westfield','PA',98,'Closure'],
 ['2026-12-31','2027-12-31','Comcast Technology Center','Philadelphia','PA',634,'Layoff window'],
 ['2026-12-31','','Family Endeavors','PA-based employees','PA',15,'Layoff'],
 ['2027-01-30','','Old Navy','Franklin Mills Circle, Philadelphia','PA',10,'Closure'],
 ['2027-01-30','2027-02-12','Marfork Coal Company','Multiple sites','WV',96,'Approx. 85 + 11, transfers pending'],
 ['2027-01-31','','Gap','Philadelphia','PA',12,'Closure'],
 ['2027-02-01','','ITG Cigars','McAdoo','PA',53,'Closure'],
 ['2027-02-05','2027-03-31','Almo Corporation','Philadelphia','PA',73,'Layoff window'],
 ['2027-02-06','','Old Navy','Chestnut Street, Philadelphia','PA',25,'Closure'],
 ['2027-02-14','2027-07-30','Paxon NA','King of Prussia','PA',55,'PA residents of 107 nationwide'],
 ['2027-02-15','2027-04-14','J. L. Clark','Lancaster','PA',75,'Closure']
];
let texas=[];
function calendar(){
 const q=el('warnSearch').value.toLowerCase().trim(),state=el('warnState').value,body=el('warnBody');body.replaceChildren();
 const matches=notices.concat(texas).filter(r=>(!state||state===r[4])&&r.join(' ').toLowerCase().includes(q)).sort((a,b)=>a[0].localeCompare(b[0]));
 el('warnCount').textContent=matches.length+' matching entries · sorted by start date';
 const max=Math.max(1,...matches.map(x=>x[5]));
 for(const [start,end,name,city,st,n,type] of matches){
 const tr=body.insertRow();
 for(const v of [start+(end?' to '+end:''),name,city+', '+st,type])tr.insertCell().textContent=v;
 const td=tr.insertCell();td.textContent=(st==='WV'?'≈':'')+fmt(n);const bar=document.createElement('div');bar.style.cssText='height:6px;background:#5377bd;border-radius:4px;width:'+n/max*100+'%';td.append(bar);
 tr.insertCell().innerHTML=link(agency[st],st+' notice');
 }
 if(!matches.length){let c=body.insertRow().insertCell();c.colSpan=6;c.textContent=state==='TX'&&!texas.length?'Texas data unavailable in this snapshot. Use the Texas lookup below.':'No matching entries in this sample.'}
}
el('warnState').onchange=calendar;el('warnSearch').oninput=calendar;calendar();
el('texas').onclick=async()=>{
 const b=el('texas'),msg=el('txStatus');b.disabled=true;msg.textContent='Checking Texas Workforce Commission…';
 try{
 const url=new URL('https://data.texas.gov/resource/8w53-c4f6.json');
 const today=new Date().toISOString().slice(0,10);
 url.searchParams.set('$where',"layoff_date >= '"+today+"T00:00:00.000'");url.searchParams.set('$order','layoff_date ASC');url.searchParams.set('$limit','1000');
 const res=await fetch(url,{signal:AbortSignal.timeout(10000),credentials:'omit',redirect:'error'});if(!res.ok)throw Error();
 const data=await res.json();if(!Array.isArray(data))throw Error();
 const good=data.filter(r=>r&&typeof r.job_site_name==='string'&&/^\d{4}-\d{2}-\d{2}T/.test(r.layoff_date)&&r.layoff_date.slice(0,10)>=today&&Number.isSafeInteger(+r.total_layoff_number)&&+r.total_layoff_number>0);
 if(data.length&&!good.length)throw Error();
 texas=good.map(r=>[r.layoff_date.slice(0,10),'',r.job_site_name,(r.county_name||'Unspecified')+' County','TX',+r.total_layoff_number,'Texas WARN · received '+String(r.notice_date||'unknown').slice(0,10)]);
 msg.textContent=texas.length+' usable Texas rows from '+today+' onward (UTC). Up to 1,000 rows, including possible amendments. Zero rows may reflect reporting delays.';
 el('warnState').value='TX';el('warnSearch').value='';calendar()
 }catch{msg.textContent='Texas lookup unavailable. Existing entries retained. Open the state dataset directly.'}finally{b.disabled=false}
};

})();
