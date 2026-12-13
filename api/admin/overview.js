import { json, method, requireUser, sql, fail } from '../../lib/server.js';

// Exclusivo del administrador. No devuelve respuestas, contraseñas ni tokens.
export default async function handler(req,res){
 if(!method(req,['GET'],res))return;
 try{
  const admin=await requireUser(req,res,true);if(!admin)return;
  res.setHeader('Cache-Control','private, no-store, max-age=0');
  const db=sql();
  const [users,exams,visits,partials]=await Promise.all([
   db.query("SELECT id,username,display_name,is_active,last_login_at FROM app_users WHERE role='participant' ORDER BY display_name,username LIMIT 500"),
   db.query("SELECT a.user_id,a.module_id,COUNT(*)::int AS attempts,MAX(a.score)::int AS best_score,BOOL_OR(a.passed) AS passed,"+
    "(ARRAY_AGG(a.score ORDER BY a.submitted_at DESC))[1] AS last_score,MAX(a.submitted_at) AS last_at "+
    "FROM assessments a JOIN app_users u ON u.id=a.user_id WHERE u.role='participant' "+
    "AND CASE WHEN jsonb_typeof(a.criteria)='array' THEN jsonb_array_length(a.criteria)=10 ELSE false END "+
    "AND a.criteria @> '[{\"kind\":\"quiz-v14\"}]'::jsonb GROUP BY a.user_id,a.module_id"),
   db.query("SELECT DISTINCT ON (e.user_id) e.user_id,e.module_id,e.detail,e.created_at "+
    "FROM activity_events e JOIN app_users u ON u.id=e.user_id WHERE u.role='participant' "+
    "AND e.event_type='stage' ORDER BY e.user_id,e.created_at DESC LIMIT 500"),
   db.query("SELECT DISTINCT ON (e.user_id,e.module_id) e.user_id,e.module_id,e.detail,e.created_at "+
    "FROM activity_events e JOIN app_users u ON u.id=e.user_id WHERE u.role='participant' "+
    "AND e.event_type='quiz_progress' ORDER BY e.user_id,e.module_id,e.created_at DESC LIMIT 10000")
  ]);
  const byUser=new Map();
  for(const u of users){
   const participant={username:u.username,displayName:u.display_name,isActive:u.is_active,
    lastLoginAt:u.last_login_at,modules:Array.from({length:6},(_,moduleId)=>({
     moduleId,attempts:0,bestScore:null,lastScore:null,passed:false,lastAt:null,answered:0,progressAt:null
    })),lastVisit:null};
   byUser.set(String(u.id),participant);
  }
  for(const e of exams){
   const participant=byUser.get(String(e.user_id)),i=Number(e.module_id);
   if(!participant||!Number.isInteger(i)||i<0||i>5)continue;
   participant.modules[i]={moduleId:i,attempts:Number(e.attempts||0),
    bestScore:Number(e.best_score),lastScore:Number(e.last_score),passed:Boolean(e.passed),lastAt:e.last_at};
  }
  for(const e of visits){
   const participant=byUser.get(String(e.user_id)),i=Number(e.module_id),step=Number(e.detail?.step);
   if(participant&&Number.isInteger(i)&&i>=0&&i<6)
    participant.lastVisit={moduleId:i,step:Number.isInteger(step)?step:0,at:e.created_at};
  }
  for(const e of partials){
   const participant=byUser.get(String(e.user_id)),i=Number(e.module_id);
   if(!participant||!Number.isInteger(i)||i<0||i>5)continue;
   const answered=Number(e.detail?.answered);
   participant.modules[i].answered=Number.isInteger(answered)?Math.max(0,Math.min(10,answered)):0;
   participant.modules[i].progressAt=e.created_at;
  }
  return json(res,200,{participants:[...byUser.values()]});
 }catch(e){return fail(res,e);}
}