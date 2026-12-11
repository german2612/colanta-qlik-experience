import { json, method, requireUser, sql, fail } from '../../lib/server.js';
export default async function handler(req,res){
 if(!method(req,['GET'],res))return;
 try{
  const user=await requireUser(req,res,true);if(!user)return;
  const db=sql();
  const rows=await db.query(
    'SELECT u.username,u.display_name,u.is_active,a.module_id,a.attempt_no,a.score,a.passed,a.answers,a.criteria,a.submitted_at FROM app_users u LEFT JOIN assessments a ON a.user_id=u.id ORDER BY u.username,a.submitted_at DESC LIMIT 3000'
  );
  return json(res,200,{results:rows});
 }catch(e){return fail(res,e);}
}
