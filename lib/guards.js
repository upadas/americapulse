import {timingSafeEqual} from 'node:crypto';
export function authorized(header,secret){if(typeof secret!=='string'||secret.length<24)return false;const a=Buffer.from(header||''),b=Buffer.from('Bearer '+secret);return a.length===b.length&&timingSafeEqual(a,b);}
export function validatedObservations(rows,series,today=new Date().toISOString().slice(0,10)){
 if(!Array.isArray(rows))throw Error('Invalid observations schema');
 const byDate=new Map();
 for(const row of rows){if(row?.value==='.'||row?.value==null||row?.value==='')continue;
  const date=row.date,v=Number(row.value);if(!/^\d{4}-\d\d-\d\d$/.test(date)||!Number.isFinite(Date.parse(date))||date>today||!Number.isFinite(v)||v<series.min||v>series.max)throw Error('Observation outside validation rules');
  if(byDate.has(date)&&byDate.get(date)!==v)throw Error('Conflicting duplicate');
  byDate.set(date,v);
 }
 const result=[...byDate].sort(([a],[b])=>a.localeCompare(b)).map(([date,value])=>({date,value}));
 if(!result.length)throw Error('No verified observations');return result;
}
export function safeLink(value,host){try{const u=new URL(value);return u.protocol==='https:'&&u.hostname===host&&!u.username&&!u.password?u.href:null}catch{return null}}
export function sanitizeText(value){return String(value||'').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,'$1').replace(/<[^>]*>/g,' ').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/\s+/g,' ').trim().slice(0,220);}
export function parseFeed(xml,feed){
 if(typeof xml!=='string'||xml.length>1_500_000)throw Error('Feed size invalid');
 const items=[...xml.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/gi)].slice(0,25);
 const get=(s,k)=>s.match(new RegExp('<'+k+'(?:\\s[^>]*)?>([\\s\\S]*?)<\\/'+k+'>','i'))?.[1];
 return items.flatMap(([,s])=>{const title=sanitizeText(get(s,'title')),url=safeLink(sanitizeText(get(s,'link')),feed.host),date=new Date(sanitizeText(get(s,'pubDate')));if(!title||!url||!Number.isFinite(date.getTime())||date.getTime()>Date.now()+86400000)return [];return [{title,url,publishedAt:date.toISOString(),source:feed.name}]});
}
