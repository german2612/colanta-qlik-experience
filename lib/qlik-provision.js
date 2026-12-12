const site='https://colanta-qlik-experience-k1eq.vercel.app';
const tenant='https://preventagpstrategy.us.qlikcloud.com';
const page=`<!doctype html><html lang="es"><meta charset="utf-8"><title>Altas de Colanta</title>
<style>body{font:18px system-ui;max-width:640px;margin:12vh auto;padding:24px;color:#103b36}button{background:#08604d;color:white;padding:14px;border:0;border-radius:9px;font-size:16px}</style>
<h1>Altas de Colanta en Qlik</h1><p>Solo se procesarán los 30 perfiles registrados. No se enviarán invitaciones. Las cuentas quedarán pendientes de validar permisos.</p>
<button>Procesar perfiles pendientes</button><p role="status"></p>
<script>const button=document.querySelector('button'), statusText=document.querySelector('[role=status]');
button.onclick=async()=>{
 button.disabled=true;
 try{
 for(let n=0;n<30;n++){
 statusText.textContent='Consultando Qlik…';
 const r=await fetch(location.pathname+location.search,{method:'POST',headers:{'X-Colanta-Provision':'1'},redirect:'error',cache:'no-store'});
 const data=await r.json();
 if(!r.ok){statusText.textContent=data.error||'Revisa la sesión.';break}
 statusText.textContent='Identidades comprobadas: '+data.count+' de 30';
 if(data.count===30)break;
 }
 }catch{statusText.textContent='No se pudo confirmar la operación. Puedes reanudarla.'}
 finally{button.disabled=false}
};</script></html>`;

export async function provision(req,res,db,json){
 if(req.method==='GET'){
   res.setHeader('Cache-Control','no-store');
   res.setHeader('Content-Security-Policy',"default-src 'none'; frame-ancestors 'none'; connect-src 'self'; style-src 'unsafe-inline'; script-src 'unsafe-inline'");
   res.setHeader('Content-Type','text/html; charset=utf-8');
   return res.end(page);
 }
 const stop=(code,error)=>json(res,code,{error});
 if(req.method!=='POST'||req.headers.origin!==site||req.headers['x-colanta-provision']!=='1')return stop(403,'Origen no autorizado.');
 const {QLIK_ADMIN_CLIENT_ID:client_id,QLIK_ADMIN_CLIENT_SECRET:client_secret,QLIK_USER_CLIENT_ID,QLIK_USER_CLIENT_SECRET}=process.env;
 const absent=['QLIK_ADMIN_CLIENT_ID','QLIK_ADMIN_CLIENT_SECRET','QLIK_USER_CLIENT_ID','QLIK_USER_CLIENT_SECRET'].filter(key=>!process.env[key]?.trim());
 if(absent.length)return stop(503,'Faltan en producción: '+absent.join(', '));
 if(client_id.trim()===QLIK_USER_CLIENT_ID.trim())return stop(503,'Los dos clientes tienen el mismo ID.');
 const rows=await db.query(`SELECT l.app_user_id,l.qlik_subject,l.login_snapshot,u.display_name,l.qlik_user_id
 FROM qlik_participant_links l JOIN app_users u ON u.id=l.app_user_id
 WHERE u.role='participant' AND u.is_active AND lower(u.username)=l.login_snapshot
 AND l.login_snapshot LIKE '%@colanta.com.co' ORDER BY l.app_user_id`);
 if(rows.length!==30)return stop(409,'El listado de participantes cambió.');
 const pending=rows.filter(x=>!x.qlik_user_id);
 if(!pending.length)return json(res,200,{count:30});
 let stage='OAuth';
 try{
  const call=async(path,body,token)=>{
    const r=await fetch(tenant+path,{method:body?'POST':'GET',redirect:'error',signal:AbortSignal.timeout(7000),
      headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},
      body:body?JSON.stringify(body):undefined});
    if(!r.ok){stage+=' HTTP '+r.status;throw Error()}
    return r.json();
  };
  const {access_token}=await call('/oauth/token',{client_id,client_secret,grant_type:'client_credentials',scope:'admin.users'});
  if(!access_token)throw Error();
  let count=30-pending.length;
  for(const row of pending.slice(0,3)){
   const email=row.login_snapshot,subject=row.qlik_subject;
   if(!/^[^@\s]+@colanta\.com\.co$/.test(email)||!/^qsc-[a-f\d-]{36}$/.test(subject))return stop(409,'Identidad fuera del listado.');
   stage='Consulta de usuarios';
   const result=await call('/api/v1/users?filter='+encodeURIComponent('email eq '+JSON.stringify(email)),null,access_token);
   if(!Array.isArray(result.data)||result.data.length>1||result.links?.next)return stop(409,'La consulta de usuarios no es única.');
   stage='Alta sin invitación';
   const u=result.data[0]||await call('/api/v1/users',{subject,email,name:row.display_name},access_token);
   if(!u.id||u.subject!==subject||u.email?.toLowerCase()!==email||!['active','provisioned'].includes(u.status))return stop(409,'Revisar identidad o estado antes de continuar.');
   stage='Registro en Colanta';
   const updated=await db.query('UPDATE qlik_participant_links SET qlik_user_id=$1 WHERE app_user_id=$2 AND qlik_subject=$3 AND qlik_user_id IS NULL RETURNING app_user_id',[u.id,row.app_user_id,subject]);
   if(updated.length!==1)return stop(409,'Actualización concurrente. Reanuda la operación.');
   count++;
  }
  return json(res,200,{count});
 }catch{return stop(502,'Operación detenida en '+stage+'. Puedes reanudarla.')}
}
