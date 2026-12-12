const origin = 'https://colanta-qlik-experience-k1eq.vercel.app';
const endpoint = 'https://preventagpstrategy.us.qlikcloud.com/oauth/token';

export async function qlikSession(req,res,user,db,json) {
  const instructor = user.role==='admin' && user.username==='GPSTRATEGY' && !!user.id;
  if (req.headers.origin !== origin || req.headers['x-qlik-session'] !== '1' ||
      (!instructor && user.role !== 'participant')) return json(res,403,{available:false});
  const client_id = process.env.QLIK_USER_CLIENT_ID;
  const client_secret = process.env.QLIK_USER_CLIENT_SECRET;
  if (!client_id || !client_secret) return json(res,503,{available:false});
  try {
    const [link] = instructor ? await db.query(
      `SELECT l.qlik_subject FROM qlik_instructor_link l
       JOIN app_users u ON u.id=l.app_user_id
       WHERE u.id=$1 AND u.is_active AND u.role='admin' AND u.username='GPSTRATEGY'
       AND l.enabled AND NOT EXISTS (SELECT 1 FROM qlik_participant_links p
         WHERE p.qlik_user_id=l.qlik_user_id OR p.app_user_id=u.id OR p.qlik_subject=l.qlik_subject)`, [user.id])
      : await db.query(
      `SELECT l.qlik_subject FROM qlik_participant_links l
       JOIN app_users u ON u.id=l.app_user_id
       WHERE u.id=$1 AND u.is_active AND u.role='participant'
       AND lower(u.username)=l.login_snapshot AND l.login_snapshot LIKE '%@colanta.com.co'
       AND l.verified_at IS NOT NULL AND l.qlik_user_id IS NOT NULL`, [user.id]);
    if (!link?.qlik_subject || (!instructor && !/^qsc-[a-f0-9-]{36}$/.test(link.qlik_subject))) return json(res,200,{available:false});
    if (req.query?.qlik==='status') return json(res,200,{available:true,clientId:client_id});
    if (req.query?.qlik!=='token') return json(res,400,{available:false});
    const response = await fetch(endpoint,{
      method:'POST', redirect:'error', signal:AbortSignal.timeout(9000),
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({client_id,client_secret,scope:'user_default',
        grant_type:'urn:qlik:oauth:user-impersonation',
        user_lookup:{field:'subject',value:link.qlik_subject}})
    });
    if (response.ok) {
      const {access_token}=await response.json();
      if (typeof access_token==='string' && access_token) return json(res,200,{access_token});
    }
  } catch { /* Never expose OAuth errors or secrets to the client. */ }
  return json(res,502,{available:false});
}
