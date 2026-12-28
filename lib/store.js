export const KEY='americapulse:verified-snapshot:v1', LOCK=KEY+':lock';
export function storageConfigured(){return !!(process.env.UPSTASH_REDIS_REST_URL&&process.env.UPSTASH_REDIS_REST_TOKEN)}
export async function redis(...command){
 const url=process.env.UPSTASH_REDIS_REST_URL,token=process.env.UPSTASH_REDIS_REST_TOKEN;if(!url||!token)throw Error('Storage not configured');
 const target=new URL(url);if(target.protocol!=='https:'||!target.hostname.endsWith('.upstash.io'))throw Error('Storage endpoint must be approved Upstash HTTPS');
 const res=await fetch(target.href,{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(command),signal:AbortSignal.timeout(7000),redirect:'error'});
 if(!res.ok)throw Error('Storage request failed');const data=await res.json();if(data.error)throw Error('Storage command failed');return data.result;
}
export async function getSnapshot(){const raw=await redis('GET',KEY);if(!raw)return null;return JSON.parse(raw)}
