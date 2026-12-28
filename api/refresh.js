import {randomUUID} from 'node:crypto';
import {authorized} from '../lib/guards.js';
import {buildSnapshot} from '../lib/ingest.js';
import {redis,getSnapshot,KEY,LOCK,storageConfigured} from '../lib/store.js';
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='GET'&&req.method!=='POST')return res.status(405).json({error:'Method not allowed'});
 if(!authorized(req.headers.authorization,process.env.CRON_SECRET))return res.status(401).json({error:'Unauthorized'});
 if(process.env.INGESTION_ENABLED!=='true')return res.status(503).json({error:'Ingestion disabled'});
 if(!process.env.FRED_API_KEY||!storageConfigured())return res.status(503).json({error:'Required credentials not configured'});
 const lease=randomUUID();let locked=false;
 try{
  locked=(await redis('SET',LOCK,lease,'NX','EX',120))==='OK';
  if(!locked)return res.status(409).json({error:'Refresh already in progress'});
  const previous=await getSnapshot(),snapshot=await buildSnapshot(previous,process.env.FRED_API_KEY);
  // Atomic compare-and-publish; a stale invocation cannot overwrite a newer run.
  const published=await redis('EVAL',"if redis.call('GET',KEYS[1]) == ARGV[1] then redis.call('SET',KEYS[2],ARGV[2]); return 1 else return 0 end",2,LOCK,KEY,lease,JSON.stringify(snapshot));
  if(published!==1)throw Error('Lost lease');
  const succeeded=snapshot.statuses.filter(s=>s.ok).length,failed=snapshot.statuses.length-succeeded;
  return res.status(failed?207:200).json({checkedAt:snapshot.checkedAt,succeeded,failed});
 }catch{return res.status(502).json({error:'Refresh failed; existing snapshot retained'})}
 finally{if(locked)try{await redis('EVAL',"if redis.call('GET',KEYS[1]) == ARGV[1] then return redis.call('DEL',KEYS[1]) else return 0 end",1,LOCK,lease)}catch{}}
}
