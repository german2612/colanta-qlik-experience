import { qlikSession } from '../../lib/qlik-session.js';
import { sql, json, method, currentUser, fail } from '../../lib/server.js';
export default async function handler(req,res){
 if(!method(req,['GET','POST'],res))return;
 try{
  const user=await currentUser(req);
  if(!user)return json(res,401,{authenticated:false});
  if(req.method==='POST')return await qlikSession(req,res,user,sql(),json);
  return json(res,200,{authenticated:true,user:{username:user.username,display_name:user.display_name,role:user.role}});
 }catch(e){return fail(res,e);}
}
