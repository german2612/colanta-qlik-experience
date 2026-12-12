import { json, method, input, requireUser, sql, passwordHash, safeString, fail } from '../../lib/server.js';
export default async function handler(req,res){
 if(!method(req,['GET','POST'],res))return;
 try{
  const admin=await requireUser(req,res,true);if(!admin)return;
  const db=sql();
  if(req.query?.qlik==='provision'){
    const { provision }=await import('../../lib/qlik-provision.js');
    return await provision(req,res,db,json);
  }
  if(req.method==='GET'){
    const users=await db.query('SELECT id,username,display_name,role,is_active,created_at,last_login_at FROM app_users ORDER BY created_at');
    return json(res,200,{users});
  }
  const data=await input(req,res,6000);if(!data)return;
  const rawUsername=safeString(data.username,64);
  const username=rawUsername.includes('@')?rawUsername.toLowerCase():rawUsername.toUpperCase();
  const displayName=safeString(data.displayName,120);
  const password=typeof data.password==='string'?data.password:'';
  if(!/^(?:[A-Z0-9_.-]{3,64}|[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,})$/i.test(username)||!displayName||password.length<10||password.length>128)
    return json(res,400,{error:'Usuario válido, nombre y contraseña de mínimo 10 caracteres requeridos'});
  const count=await db.query('SELECT count(*)::int AS n FROM app_users');
  if(Number(count[0].n)>=500)return json(res,429,{error:'Límite de usuarios alcanzado'});
  const hashed=await passwordHash(password);
  const result=await db.query("INSERT INTO app_users(username,display_name,password_hash,role) VALUES($1,$2,$3,'participant') ON CONFLICT(username) DO NOTHING RETURNING id,username,display_name,role",
    [username,displayName,hashed]);
  if(!result.length)return json(res,409,{error:'Ese usuario ya está registrado'});
  return json(res,201,{user:result[0]});
 }catch(e){return fail(res,e);}
}
