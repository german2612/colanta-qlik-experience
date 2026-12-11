import { json, method, input, revokeSession, clearSessionCookie, fail } from '../../lib/server.js';
export default async function handler(req,res){
 if(!method(req,['POST'],res))return;
 if(!await input(req,res,1000))return;
 try{await revokeSession(req);clearSessionCookie(res);return json(res,200,{ok:true});}
 catch(e){return fail(res,e);}
}
