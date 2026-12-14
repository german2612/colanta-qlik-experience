import { neon } from '@neondatabase/serverless';
import { createHash, randomBytes, timingSafeEqual, pbkdf2 as pbkdf2Cb } from 'node:crypto';
import { promisify } from 'node:util';

const pbkdf2 = promisify(pbkdf2Cb);
const COOKIE_NAME = 'colanta_sid';
const SESSION_HOURS = 12;

export function sql() {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL no está configurada');
  return neon(process.env.DATABASE_URL);
}
export function sha256(value) {
  return createHash('sha256').update(value).digest('hex');
}
export async function passwordHash(value) {
  const salt = randomBytes(24);
  const derived = await pbkdf2(value, salt, 310000, 32, 'sha256');
  return ['pbkdf2_sha256','310000',salt.toString('base64url'),derived.toString('base64url')].join('$');
}
export async function verifyPassword(value, stored) {
  const parts = String(stored || '').split('$');
  if (parts.length !== 4 || parts[0] !== 'pbkdf2_sha256') return false;
  const count = Number(parts[1]);
  if (!Number.isInteger(count) || count < 100000 || count > 1000000) return false;
  try {
    const salt = Buffer.from(parts[2], 'base64url');
    const expected = Buffer.from(parts[3], 'base64url');
    if (salt.length < 16 || expected.length !== 32) return false;
    const actual = await pbkdf2(String(value), salt, count, expected.length, 'sha256');
    return timingSafeEqual(expected, actual);
  } catch { return false; }
}
export function json(res, status, value) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store, private, max-age=0');
  res.setHeader('X-Content-Type-Options','nosniff');
  return res.end(JSON.stringify(value));
}
export function method(req, methods, res) {
  if (!methods.includes(req.method)) { json(res, 405, {error:'Método no permitido'}); return false; }
  return true;
}
export function sameOrigin(req) {
  const origin = req.headers.origin;
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  const secFetch = req.headers['sec-fetch-site'];
  if (origin) {
    try { if (new URL(origin).host !== host) return false; } catch { return false; }
  }
  if (secFetch && !['same-origin','none'].includes(secFetch)) return false;
  return true;
}
export async function input(req, res, maxLength = 20000) {
  if (!sameOrigin(req)) { json(res, 403, {error:'Solicitud de origen no permitido'}); return null; }
  if (!String(req.headers['content-type']||'').toLowerCase().startsWith('application/json')) {
    json(res,415,{error:'Envía datos en formato JSON'}); return null;
  }
  const raw = req.body;
  if (raw && typeof raw === 'object') {
    if (JSON.stringify(raw).length > maxLength) { json(res,413,{error:'Solicitud demasiado grande'}); return null; }
    return raw;
  }
  if (typeof raw === 'string') {
    if (raw.length > maxLength) { json(res,413,{error:'Solicitud demasiado grande'}); return null; }
    try { return JSON.parse(raw); } catch {json(res,400,{error:'JSON inválido'});return null;}
  }
  json(res,400,{error:'Datos requeridos'}); return null;
}
function cookie(req) {
  const pair = String(req.headers.cookie || '').split(';').map(s=>s.trim()).find(s=>s.startsWith(COOKIE_NAME+'='));
  if (!pair) return '';
  const token = pair.slice(COOKIE_NAME.length + 1);
  return /^[a-f0-9]{64}$/.test(token) ? token : '';
}
export function setSessionCookie(res, token) {
  const attrs=['Path=/','HttpOnly','Secure','SameSite=Lax','Max-Age='+(SESSION_HOURS*3600)];
  res.setHeader('Set-Cookie',COOKIE_NAME+'='+token+'; '+attrs.join('; '));
}
export function clearSessionCookie(res) {
  res.setHeader('Set-Cookie',COOKIE_NAME+'=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0');
}
export async function createSession(req, res, userId) {
  const token=randomBytes(32).toString('hex');
  const agent=String(req.headers['user-agent']||'').slice(0,260);
  await sql().query('INSERT INTO app_sessions (user_id,token_hash,expires_at,user_agent) VALUES ($1,$2,now()+interval \'12 hours\',$3)',[userId,sha256(token),agent]);
  setSessionCookie(res,token);
}
export async function currentUser(req) {
  const token=cookie(req);
  if (!token) return null;
  const rows=await sql().query(
    'SELECT u.id,u.username,u.display_name,u.role FROM app_sessions s JOIN app_users u ON u.id=s.user_id WHERE s.token_hash=$1 AND s.expires_at>now() AND s.revoked_at IS NULL AND u.is_active AND u.role='admin' AND upper(u.username)='GPSTRATEGY' LIMIT 1',
    [sha256(token)]
  );
  return rows[0]||null;
}
export async function revokeSession(req) {
  const token=cookie(req);
  if (!token) return;
  await sql().query('UPDATE app_sessions SET revoked_at=now() WHERE token_hash=$1',[sha256(token)]);
}
export async function requireUser(req,res,admin=false) {
  const user=await currentUser(req);
  if (!user) {json(res,401,{error:'Inicia sesión para continuar'});return null;}
  if (admin && user.role!=='admin') {json(res,403,{error:'Acceso restringido'});return null;}
  return user;
}
export function fail(res,error) {
  console.error('Colanta API error:', error instanceof Error ? error.message : String(error));
  const msg=String(error?.message||'');
  return json(res,503,{error:msg.includes('DATABASE_URL')?'Servicio de datos pendiente de configuración':'No fue posible completar la operación'});
}
export function safeString(value,limit) {return typeof value==='string'?value.trim().slice(0,limit):'';}
