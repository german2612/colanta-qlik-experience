import { json, method, input, requireUser, sql, fail } from '../lib/server.js';

// Registra solo la última etapa visitada, bajo la sesión del participante.
export default async function handler(req,res){
 if(!method(req,['POST'],res))return;
 try{
  const user=await requireUser(req,res);if(!user)return;
  const payload=await input(req,res,500);if(!payload)return;
  const moduleId=payload.moduleId,step=payload.step;
  if(!Number.isInteger(moduleId)||moduleId<0||moduleId>5)
   return json(res,400,{error:'Módulo inválido'});
  const isQuiz=payload.type==='quiz_progress';
  if(isQuiz){
   const answered=payload.answered;
   if(!Number.isInteger(answered)||answered<0||answered>10)return json(res,400,{error:'Conteo de preguntas inválido'});
   await sql().query("INSERT INTO activity_events(user_id,module_id,event_type,detail) VALUES ($1,$2,'quiz_progress',$3::jsonb)",
    [user.id,moduleId,JSON.stringify({answered})]);
  }else{
   if(!Number.isInteger(step)||step<0||step>2)return json(res,400,{error:'Etapa de aprendizaje inválida'});
   await sql().query("INSERT INTO activity_events(user_id,module_id,event_type,detail) VALUES ($1,$2,'stage',$3::jsonb)",
    [user.id,moduleId,JSON.stringify({step})]);
  }
  res.setHeader('Cache-Control','private, no-store, max-age=0');
  return json(res,200,{recorded:true});
 }catch(e){return fail(res,e);}
}