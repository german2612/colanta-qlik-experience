import { json, method, currentUser, fail } from '../../lib/server.js';
export default async function handler(req,res){
 if(!method(req,['GET'],res))return;
 try{
  const user=await currentUser(req);
  if(!user)return json(res,401,{authenticated:false});
  return json(res,200,{authenticated:true,user:{username:user.username,display_name:user.display_name,role:user.role}});
 }catch(e){return fail(res,e);}
}
