import {SERIES,FEEDS} from './registry.js';
import {validatedObservations,parseFeed} from './guards.js';
export async function getSeries(series,key,fetcher=fetch){
 const url=new URL('https://api.stlouisfed.org/fred/series/observations');
 url.search=new URLSearchParams({series_id:series.id,api_key:key,file_type:'json',units:series.transform,observation_start:'2005-01-01'}).toString();
 const res=await fetcher(url,{signal:AbortSignal.timeout(9000),redirect:'error'});if(!res.ok)throw Error('Source unavailable');
 const body=await res.json(),observations=validatedObservations(body.observations,series);
 return {...series,sourceUrl:'https://fred.stlouisfed.org/series/'+series.id,observations,verifiedAt:new Date().toISOString()};
}
export async function getFeed(feed,fetcher=fetch){
 const res=await fetcher(feed.url,{signal:AbortSignal.timeout(7000),redirect:'error'});if(!res.ok)throw Error('Feed unavailable');
 const news=parseFeed(await res.text(),feed);if(!news.length)throw Error('Feed has no valid items');return news;
}
export async function buildSnapshot(previous,key,{seriesFetch=getSeries,feedFetch=getFeed}={}){
 const data={...(previous?.series||{})},newsByFeed={...(previous?.newsByFeed||{})},statuses=[],revisions=[...(previous?.revisions||[])],changes=[];
 // Concurrency bounded by batches of five; each source failure retains last verified values.
 for(let i=0;i<SERIES.length;i+=5){const batch=SERIES.slice(i,i+5);await Promise.all(batch.map(async s=>{try{const item=await seriesFetch(s,key),old=data[s.id];if(old?.observations?.length){const prior=old.observations.at(-1),latest=item.observations.at(-1);if(latest.date<prior.date)throw Error('Stale source period');const oldValues=new Map(old.observations.map(o=>[o.date,o.value]));for(const o of item.observations){if(oldValues.has(o.date)&&oldValues.get(o.date)!==o.value)revisions.push({id:s.id,date:o.date,old:oldValues.get(o.date),value:o.value,checkedAt:item.verifiedAt})}if(latest.date!==prior.date||latest.value!==prior.value)changes.push({id:s.id,date:latest.date,value:latest.value,previousDate:prior.date,previousValue:prior.value})}data[s.id]=item;statuses.push({id:s.id,ok:true})}catch{statuses.push({id:s.id,ok:false})}}))}
 await Promise.all(FEEDS.map(async f=>{try{newsByFeed[f.name]=await feedFetch(f);statuses.push({id:f.name,ok:true})}catch{statuses.push({id:f.name,ok:false})}}));
 const news=[...new Map(Object.values(newsByFeed).flat().map(n=>[n.url,n])).values()].sort((a,b)=>b.publishedAt.localeCompare(a.publishedAt)).slice(0,30);
 // Keep only allowlisted feeds and source identifiers. Never follow instructions from source text.
 return {version:1,checkedAt:new Date().toISOString(),series:data,newsByFeed,news,statuses,revisions:revisions.slice(-500),changes};
}
