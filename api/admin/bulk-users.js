import { json, method, input, requireUser, sql, passwordHash, safeString, fail } from '../../lib/server.js';

// Bulk registration is restricted to authenticated administrators. No plain-text
// passwords are persisted, returned, logged, or included in source control.
export default async function handler(req,res){
  if(!method(req,['POST'],res))return;
  try{
    const admin=await requireUser(req,res,true);
    if(!admin)return;
    const data=await input(req,res,26000);
    if(!data)return;
    const password=typeof data.password==='string'?data.password:'';
    const raw=Array.isArray(data.users)?data.users:[];
    if(password.length<10||password.length>128)
      return json(res,400,{error:'La contraseña inicial debe tener entre 10 y 128 caracteres.'});
    if(raw.length<1||raw.length>50)
      return json(res,400,{error:'La importación debe incluir entre 1 y 50 participantes.'});
    const users=[];
    const seen=new Set();
    for(let i=0;i<raw.length;i++){
      const row=raw[i];
      const username=safeString(row?.username,64).toLowerCase();
      const displayName=safeString(row?.displayName,120).replace(/\s+/g,' ').trim();
      if(!/^[a-z0-9._%+-]+@colanta\.com\.co$/.test(username)||displayName.length<3)
        return json(res,400,{error:'Fila '+(i+1)+': se requiere nombre y correo corporativo de Colanta válidos.'});
      if(seen.has(username))
        return json(res,400,{error:'La lista contiene un correo duplicado (fila '+(i+1)+').'});
      seen.add(username);
      users.push({username,displayName});
    }
    const db=sql();
    const count=await db.query('SELECT count(*)::int AS n FROM app_users');
    if(Number(count[0]?.n)+users.length>500)
      return json(res,429,{error:'Se excede el límite de participantes de la plataforma.'});

    // Unique 24-byte salts per person, using exactly the same algorithm as login.
    const prepared=await Promise.all(users.map(async row=>({
      username:row.username,
      display_name:row.displayName,
      password_hash:await passwordHash(password)
    })));
    // One atomic statement: duplicates are skipped, existing accounts and results
    // are never overwritten. Do not place the credentials into the SQL text.
    const inserted=await db.query(
      `INSERT INTO app_users(username,display_name,password_hash,role,is_active)
       SELECT x.username,x.display_name,x.password_hash,'participant',TRUE
       FROM jsonb_to_recordset($1::jsonb)
       AS x(username text,display_name text,password_hash text)
       ON CONFLICT(username) DO NOTHING RETURNING username`,
      [JSON.stringify(prepared)]
    );
    return json(res,201,{
      ok:true,received:users.length,created:inserted.length,
      skipped:users.length-inserted.length,
      createdUsers:inserted.map(x=>x.username)
    });
  }catch(err){return fail(res,err);}
}
