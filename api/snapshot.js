import {getSnapshot,storageConfigured} from '../lib/store.js';
export default async function handler(req,res){
 if(req.method!=='GET')return res.status(405).json({error:'Method not allowed'});
 res.setHeader('Cache-Control','public, s-maxage=300, stale-while-revalidate=600');
 if(!storageConfigured())return res.status(200).json({status:'not_configured',series:{},news:[]});
 try{const snapshot=await getSnapshot();if(!snapshot)return res.status(200).json({status:'awaiting_first_run',series:{},news:[]});
 const {checkedAt,series,news,statuses,changes}=snapshot;return res.status(200).json({status:'ready',checkedAt,series,news,statuses,changes});
 }catch{return res.status(503).json({status:'unavailable',series:{},news:[]})}
}
