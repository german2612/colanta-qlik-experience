import { json, method, input, requireUser, sql, passwordHash, safeString, fail } from '../../lib/server.js';
export default async function handler(req,res){
 if(!method(req,['GET','POST'],res))return;
 try{
  const admin=await requireUser(req,res,true);if(!admin)return;
  const db=sql();
  if(req.method==='GET'&&req.query?.check==='qlik'){
    let stage='import';try{const {qlikSession}=await import('../../lib/qlik-session.js');
    stage="db";const rows=await db.query("select app_user_id,qlik_user_id from qlik_participant_links where verified_at is not null order by app_user_id limit 2");
    const results=[];
    for(const row of rows){
      stage='session';const [code,body]=await qlikSession({headers:{origin:'https://colanta-qlik-experience-k1eq.vercel.app','x-qlik-session':'1'},query:{qlik:'token'}},null,{id:row.app_user_id,role:'participant'},db,(_,code,data)=>[code,data]);
      if(!body?.access_token){results.push({code,ok:false});continue}
      const read=async path=>fetch('https://preventagpstrategy.us.qlikcloud.com/api/v1/'+path,{headers:{Authorization:'Bearer '+body.access_token},redirect:'manual',signal:AbortSignal.timeout(5000)});
      stage="me";const who=await read('users/'+encodeURIComponent(row.qlik_user_id));
      stage="identity "+who.status;const match=who.ok&&(await who.json()).id===row.qlik_user_id;
      stage="apps";const apps=match?await Promise.all(['8fe6a5cd-7fe0-41fb-83b3-4cde35911413','1c1c8f46-dd6b-46a8-b2fa-4ca6a554c881'].map(async id=>(await read('apps/'+id)).status)):[];
      results.push({code,match,apps,who:who.status});
    }
    return json(res,200,{results});}catch(e){return json(res,200,{results:[{stage,type:e.name}]})}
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
