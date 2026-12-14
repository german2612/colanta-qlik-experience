'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const read=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');

test('Solo GPSTRATEGY admin puede iniciar una sesión nueva',()=>{
 const login=read('api/auth/login.js');
 assert.match(login,/allowedAdmin\s*=\s*user\?\.is_active\s*&&\s*user\.role===\x27admin\x27/);
 assert.match(login,/String\(user\.username\)\.toUpperCase\(\)===\x27GPSTRATEGY\x27/);
 assert.match(login,/valid=allowedAdmin\?await verifyPassword\(password,user\.password_hash\):false/);
 assert.match(login,/if\(!valid\)/);
 assert.ok(!login.includes("createSession(req,res,user.id);\n  return json(res,200,{authenticated:true,user:{username:'participant'"));
});

test('Todas las sesiones previamente creadas son verificadas contra admin y actividad',()=>{
 const server=read('lib/server.js');
 assert.match(server,/s\.token_hash=\$1/);
 assert.match(server,/s\.revoked_at IS NULL/);
 assert.match(server,/u\.is_active/);
 assert.match(server,/u\.role=\x27admin\x27/);
 assert.match(server,/upper\(u\.username\)=\x27GPSTRATEGY\x27/);
 assert.match(server,/export async function requireUser/);
 assert.match(server,/const user=await currentUser\(req\)/);
});

test('API de contenido, resultados, progreso y Qlik utiliza la sesión verificada',()=>{
 const me=read('api/auth/me.js');
 assert.match(me,/await currentUser\(req\)/);
 assert.match(me,/if\(!user\)return json\(res,401/);
 for(const p of ['api/assessments.js','api/progress.js']){
  assert.match(read(p),/await requireUser\(req,res\)/,p);
 }
 for(const p of ['api/admin/users.js','api/admin/results.js','api/admin/overview.js','api/admin/bulk-users.js']){
  assert.match(read(p),/await requireUser\(req,res,true\)/,p);
 }
 assert.match(me,/qlikSession\(req,res,user,sql\(\),json\)/);
});

test('El formulario comunica que el acceso es exclusivo y conserva acceso al administrador',()=>{
 const auth=read('auth-gate.js'),index=read('index.html');
 assert.match(auth,/Acceso reservado a la cuenta administradora/);
 assert.match(auth,/Usuario administrador/);
 assert.match(auth,/Gestionar cuentas/);
 assert.match(index,/auth-gate\.js\?v=49\.0\.0/);
 assert.match(auth,/src===\x27qlik-remediation-v26.js\x27/);
 assert.doesNotMatch(index,/maintenance|disabled-all/);
});
