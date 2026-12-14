import { sql, json, input, method, sha256, verifyPassword, createSession, safeString, fail } from '../../lib/server.js';
export default async function handler(req,res){
 if(!method(req,['POST'],res))return;
 const data=await input(req,res,3000);if(!data)return;
 const username=safeString(data.username,64).toUpperCase();
 const password=typeof data.password==='string'?data.password:'';
 if(!/^(?:[A-Z0-9_.-]{3,64}|[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,})$/i.test(username)||!password||password.length>256)return json(res,400,{error:'Ingresa usuario y contraseña'});
 try{
  const database=sql();
  const ip=String(req.headers['x-forwarded-for']||req.socket?.remoteAddress||'').split(',')[0].trim();
  const fingerprint=sha256(ip);
  const failures=await database.query("SELECT count(*)::int AS total FROM login_failures WHERE ip_hash=$1 AND happened_at>now()-interval '15 minutes'",[fingerprint]);
  if(Number(failures[0]?.total)>=8)return json(res,429,{error:'Demasiados intentos. Inténtalo más tarde.'});
  const rows=await database.query('SELECT id,username,display_name,role,password_hash,is_active FROM app_users WHERE upper(username)=$1 LIMIT 1',[username]);
  const user=rows[0];
  const allowedAdmin=user?.is_active && user.role==='admin' && String(user.username).toUpperCase()==='GPSTRATEGY';
  const valid=allowedAdmin?await verifyPassword(password,user.password_hash):false;
  if(!valid){
    await database.query('INSERT INTO login_failures(ip_hash,username) VALUES ($1,$2)',[fingerprint,username]);
    return json(res,401,{error:'Usuario o contraseña incorrectos'});
  }
  await database.query('UPDATE app_users SET last_login_at=now() WHERE id=$1',[user.id]);
  await createSession(req,res,user.id);
  return json(res,200,{authenticated:true,user:{username:user.username,display_name:user.display_name,role:user.role}});
 }catch(e){return fail(res,e);}
}
