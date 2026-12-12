import { json, method, input, requireUser, sql, fail } from '../lib/server.js';
import { gradeAssessment, moduleNames } from '../lib/grading.js';
import { publicExam } from '../lib/assessment-bank-v14.js';
export default async function handler(req,res){
 if(!method(req,['GET','POST'],res))return;
 try{
  const user=await requireUser(req,res);if(!user)return;
  if(req.method==='GET'&&req.query?.catalog==='1')return json(res,200,{version:'v14',modules:moduleNames.map((_,i)=>publicExam(i))});
  const db=sql();
  if(req.method==='GET'){
    const rows=await db.query(
      "SELECT module_id,attempt_no,score,passed,criteria,submitted_at FROM assessments WHERE user_id=$1 ORDER BY submitted_at DESC LIMIT 120",
      [user.id]);
    const summary=moduleNames.map((name,moduleId)=>{
      // Legacy assessments are retained for audit, but cannot certify the new 10-question curriculum.
      const attempts=rows.filter(r=>r.module_id===moduleId&&Array.isArray(r.criteria)&&r.criteria.length===10&&r.criteria.every(m=>m?.kind==='quiz-v14'));
      const best=attempts.length?Math.max(...attempts.map(x=>Number(x.score))):null;
      return {moduleId,name,attempts:attempts.length,bestScore:best,passed:attempts.some(x=>x.passed)};
    });
    return json(res,200,{user:user.username,summary,attempts:rows});
  }
  const data=await input(req,res,14000);if(!data)return;
  const moduleId=Number(data.moduleId);
  const graded=gradeAssessment(moduleId,data.answers);
  const answersJSON=JSON.stringify(data.answers);
  if(answersJSON.length>9000)return json(res,413,{error:'Respuestas demasiado grandes'});
  const latest=await db.query(
    'SELECT COALESCE(MAX(attempt_no),0)::int AS n FROM assessments WHERE user_id=$1 AND module_id=$2',
    [user.id,moduleId]);
  if(Number(latest[0]?.n)>=1000)return json(res,429,{error:'Se alcanzó el límite de intentos'});
  const inserted=await db.query(
    'INSERT INTO assessments(user_id,module_id,attempt_no,answers,score,passed,criteria) VALUES($1,$2,$3,$4::jsonb,$5,$6,$7::jsonb) RETURNING id,attempt_no,submitted_at',
    [user.id,moduleId,Number(latest[0]?.n||0)+1,answersJSON,graded.score,graded.passed,JSON.stringify(graded.metrics)]);
  return json(res,200,{...graded,attempt:inserted[0].attempt_no,submittedAt:inserted[0].submitted_at});
 }catch(e){if(['Módulo inválido','Respuestas inválidas','Formato de evaluación inválido','Debes responder las 10 preguntas antes de enviar'].includes(String(e.message||'')))return json(res,400,{error:e.message});return fail(res,e);}
}
