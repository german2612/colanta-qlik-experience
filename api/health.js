import { json, method, sql } from '../lib/server.js';
export default async function handler(req,res){
 if(!method(req,['GET'],res))return;
 if(!process.env.DATABASE_URL)return json(res,503,{status:'setup_required',database:false});
 try{
  const rows=await sql().query('SELECT 1 AS ready');
  return json(res,200,{status:rows[0]?.ready===1?'ready':'unavailable',database:rows[0]?.ready===1});
 }catch{
  return json(res,503,{status:'connection_failed',database:false});
 }
}
