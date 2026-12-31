(() => {
  const states = Object.fromEntries('AL Alabama|AK Alaska|AZ Arizona|AR Arkansas|CA California|CO Colorado|CT Connecticut|DE Delaware|DC District of Columbia|FL Florida|GA Georgia|HI Hawaii|ID Idaho|IL Illinois|IN Indiana|IA Iowa|KS Kansas|KY Kentucky|LA Louisiana|ME Maine|MD Maryland|MA Massachusetts|MI Michigan|MN Minnesota|MS Mississippi|MO Missouri|MT Montana|NE Nebraska|NV Nevada|NH New Hampshire|NJ New Jersey|NM New Mexico|NY New York|NC North Carolina|ND North Dakota|OH Ohio|OK Oklahoma|OR Oregon|PA Pennsylvania|RI Rhode Island|SC South Carolina|SD South Dakota|TN Tennessee|TX Texas|UT Utah|VT Vermont|VA Virginia|WA Washington|WV West Virginia|WI Wisconsin|WY Wyoming'.split('|').map(s=>[s.slice(0,2),s.slice(3)]));
  const byId = id => document.getElementById('cl-'+id);
  const state=byId('state'), status=byId('status'), search=byId('query'), review=byId('review');
  for (const [code,name] of Object.entries(states)) state.add(new Option(name,code));
  const node=(tag,text,cls='')=>{
    const el=document.createElement(tag);
    el.className=cls;
    if(text!=null) el.textContent=text;
    return el;
  };
  const normalize=s=>s.toLowerCase().replace(/['’.,\s-]/g,'');
  const date=s=>/^\d{4}-\d\d(-\d\d)?$/.test(s)
    ? new Date((s.length===7?s+'-01':s)+'T12:00:00Z').toLocaleDateString('en-US',{year:'numeric',month:'short',day:s.length===7?undefined:'numeric',timeZone:'UTC'})
    : s.startsWith('By ')?'By '+date(s.slice(3)):s.replace(' H1',' · first half');
  let data;
  function render(){
    if(!data)return;
    const match=normalize(search.value);
    const rows=data.rows.filter(r=>(!state.value||r[0]===state.value)&&(!status.value||r[4]===status.value)&&normalize(r.slice(1,4).join(' ')).includes(match));
    const counts=new Map();
    for(const r of rows){
      if(!counts.has(r[0])) counts.set(r[0],{Closed:0,Announced:0});
      counts.get(r[0])[r[4]]++;
    }
    const closed=rows.filter(r=>r[4]==='Closed').length;
    byId('total').textContent=rows.length+(rows.length===1?' location · ':' locations · ')+closed+' closed · '+(rows.length-closed)+' announced';
    byId('empty').hidden=rows.length>0;
    const bars=byId('bars'), body=byId('body');
    bars.replaceChildren();body.replaceChildren();
    const sum=o=>o.Closed+o.Announced;
    const ranked=[...counts].sort(([a,x],[b,y])=>sum(y)-sum(x)||states[a].localeCompare(states[b]));
    for(const [code,c] of ranked){
      const b=node('button',null,'cl-state');
      b.type='button';
      b.setAttribute('aria-label',states[code]+', '+c.Closed+' closed, '+c.Announced+' announced');
      const track=node('span',null,'cl-track');
      for(const key of ['Closed','Announced']){
        const bar=node('span',null,'cl-'+key);
        bar.style.width=100*c[key]/sum(ranked[0][1])+'%';
        track.append(bar);
      }
      b.append(node('span',states[code]),track,node('span',c.Closed+' / '+c.Announced));
      b.onclick=()=>{state.value=state.value===code?'':code;render();state.focus({preventScroll:true})};
      bars.append(b);
    }
    rows.sort((a,b)=>a[4].localeCompare(b[4])||a[0].localeCompare(b[0])||a[1].localeCompare(b[1]));
    for(const [code,brand,city,site,stage,when,key,checked] of rows){
      const row=body.insertRow();
      row.insertCell().textContent=code;
      row.insertCell().append(node('strong',brand),node('div',city+' · '+site,'note'));
      row.insertCell().append(node('span',stage,'cl-pill cl-'+stage));
      row.insertCell().textContent=date(when);
      const [title,url]=data.sources[key];
      const link=node('a',title+' ↗');
      link.href=url;link.target='_blank';link.rel='noopener noreferrer';
      row.insertCell().append(link,node('div','Checked '+date(checked),'note'));
    }
  }
  state.onchange=status.onchange=search.oninput=render;
  byId('clear').onclick=()=>{state.value=status.value=search.value='';render()};
  async function load(){
    try{
      const res=await fetch('/closures.json',{cache:'no-store'});
      if(!res.ok)throw Error();
      const next=await res.json(), seen=new Set();
      if(!/^\d{4}-\d\d-\d\d$/.test(next.reviewed)||!next.rows.length)throw Error();
      for(const r of next.rows){
        const id=normalize(r.slice(0,4).join('|'));
        if(r.length!==8||!r.every(x=>typeof x==='string'&&x.trim())||!Object.hasOwn(states,r[0])||
          !['Closed','Announced'].includes(r[4])||seen.has(id)||!Object.hasOwn(next.sources,r[6])||
          new URL(next.sources[r[6]][1]).protocol!=='https:')throw Error();
        seen.add(id);
      }
      data=next;render();
      const today=new Date().toLocaleDateString('sv-SE',{timeZone:'America/Chicago'});
      review.textContent='Last review · '+date(next.reviewed)+(Date.parse(today)-Date.parse(next.reviewed)>86400000?' · Review overdue':'');
    }catch{review.textContent=data?'Refresh unavailable · showing '+date(data.reviewed):'Records unavailable. Reload to retry.'}
  }
  load();
  setInterval(()=>{if(!document.hidden)load()},3600000);
})();
