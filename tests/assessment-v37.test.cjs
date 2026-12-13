'use strict';
const test=require('node:test'), assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const EXPECTED_KEYS={
 m1q02:2,m1q03:2,m1q09:1,m1q10:3,
 m2q02:1,m2q03:2,m2q04:1,m2q07:2,m2q08:0,
 m3q03:2,m3q04:0,m3q05:3,m3q06:0,m3q08:1,
 m4q03:1,m4q04:0,m4q06:2,m4q07:0,m4q09:2,
 m5q03:1,m5q05:3,m5q07:0,
 m6q02:0,m6q03:3,m6q07:1,m6q08:0,m6q09:3
};
let loaded;
async function modules(){
 if(!loaded)loaded=Promise.all([
  import('../lib/assessment-bank-v14.js'),
  import('../lib/grading.js')
 ]);
 return loaded;
}
test('Se conservan 60 preguntas, 10 por módulo y 60 IDs diferentes',async()=>{
 const [{examBank}]=await modules();
 assert.equal(examBank.length,6);
 assert.ok(examBank.every(m=>m.length===10));
 const all=examBank.flat();
 assert.equal(all.length,60);
 assert.equal(new Set(all.map(q=>q.id)).size,60);
 all.forEach(q=>{
  assert.match(q.id,/^m[1-6]q(?:0[1-9]|10)$/);
  assert.ok(typeof q.stem==='string'&&q.stem.trim().length>30,q.id+' enunciado');
  assert.ok(Array.isArray(q.options)&&q.options.length===4,q.id+' opciones');
  assert.equal(new Set(q.options.map(x=>x.trim().toLocaleLowerCase('es'))).size,4,q.id+' opciones duplicadas');
  assert.ok(q.options.every(o=>typeof o==='string'&&o.trim().length>5),q.id+' texto de opciones');
  assert.ok(Number.isInteger(q.correct)&&q.correct>=0&&q.correct<4,q.id+' clave');
  assert.ok(typeof q.why==='string'&&q.why.trim().length>28,q.id+' explicación');
 });
});
test('Se validan exactamente las 27 claves aprobadas y las correcciones críticas',async()=>{
 const [{examBank}]=await modules();
 const byId=new Map(examBank.flat().map(q=>[q.id,q]));
 assert.equal(Object.keys(EXPECTED_KEYS).length,27);
 for(const [id,key] of Object.entries(EXPECTED_KEYS)){
  assert.equal(byId.get(id)?.correct,key,id+' clave propuesta');
 }
 const key=byId.get('m2q04');
 assert.match(key.stem,/IdProducto, Region y Mes/);
 assert.doesNotMatch(key.stem,/Región/);
 assert.match(key.options[key.correct],/AutoNumberHash128\(IdProducto, Region, Mes\)/);
 assert.match(key.options[key.correct],/ambas tablas/);
 assert.match(byId.get('m3q03').stem,/FV-51 por \$250\.000/);
 assert.match(byId.get('m3q03').stem,/anula FV-51/);
 assert.match(byId.get('m3q06').stem,/conexión de archivos Scripts_Colanta/);
 assert.match(byId.get('m5q03').options[1],/USER\.EMAIL/);
 assert.match(byId.get('m4q06').options[2],/GetSelectedCount\(IdCliente, True\(\)\)=1/);
 assert.match(byId.get('m6q03').options[3],/cada filtro su estado/);
});
test('El catálogo público nunca filtra la solución ni la explicación',async()=>{
 const [{examBank,publicExam}]=await modules();
 for(let i=0;i<6;i++){
  const catalog=publicExam(i);
  assert.equal(catalog.questions.length,10);
  assert.equal(catalog.passingScore,80);
  assert.equal(catalog.version,'v14');
  for(const q of catalog.questions){
   assert.deepEqual(Object.keys(q).sort(),['code','id','options','stem','topic']);
   const secret=examBank[i].find(x=>x.id===q.id);
   assert.ok(secret);
   assert.equal(q.stem,secret.stem);
   assert.equal(q.options.length,4);
  }
 }
});
test('Calificación efectiva del servidor: 0, 70, 80 y 100; 10 puntos por respuesta',async()=>{
 const [{examBank},{gradeAssessment}]=await modules();
 for(let i=0;i<6;i++){
  const questions=examBank[i];
  for(const hits of [0,7,8,10]){
   const responses=Object.fromEntries(questions.map((q,n)=>[q.id,n<hits?q.correct:(q.correct+1)%4]));
   const result=gradeAssessment(i,{version:'v14',responses});
   assert.equal(result.score,hits*10,'mod '+i+' aciertos '+hits);
   assert.equal(result.correctAnswers,hits);
   assert.equal(result.totalQuestions,10);
   assert.equal(result.passed,hits>=8);
   assert.equal(result.metrics.length,10);
   assert.equal(result.metrics.filter(x=>x.passed).length,hits);
   for(const metric of result.metrics){
    assert.ok(metric.explanation.length>28);
    assert.equal(metric.points,10);
    assert.ok([0,10].includes(metric.earned));
    assert.ok(Number.isInteger(metric.correctOption));
   }
  }
 }
});
test('El servidor rechaza módulos inválidos y cuestionarios incompletos',async()=>{
 const [{examBank},{gradeAssessment}]=await modules();
 const responses=Object.fromEntries(examBank[0].slice(0,9).map(q=>[q.id,q.correct]));
 assert.throws(()=>gradeAssessment(0,{version:'v14',responses}),/Debes responder las 10 preguntas/);
 assert.throws(()=>gradeAssessment(-1,{version:'v14',responses}),/Módulo inválido/);
 assert.throws(()=>gradeAssessment(6,{version:'v14',responses}),/Módulo inválido/);
 assert.throws(()=>gradeAssessment(0,{version:'v13',responses}),/Formato/);
});
test('Las seis aclaraciones están presentes en Comprender, sin modificar laboratorios Qlik',()=>{
 const content=read('studio-v6-content.js');
 const guided=read('qlik-guided-v8.js');
 const auth=read('auth-gate.js');
 const index=read('index.html');
 assert.equal((content.match(/concept:\d+,title:/g)||[]).length,6);
 for(const word of ['STORE','AutoNumberHash128','Date#','Memoria','USER.EMAIL','Grupo_A']){
  assert.ok(content.includes(word),word);
 }
 assert.match(guided,/unit\(\)\.auditCue/);
 assert.match(guided,/cue\.concept===state\.selectedConcept/);
 assert.match(guided,/qs-audit-cue/);
 assert.match(index,/qlik-audit-v37\.css\?v=37\.0\.0/);
 assert.match(auth,/studio-v6-content\.js/);
 assert.match(auth,/37\.0\.0/);
});
test('Se conservan bloqueo secuencial y acceso del administrador sin exigir aprobación',()=>{
 const app=read('qlik-guided-v8.js');
 assert.match(app,/const adminAccess=window\.ColantaCurrentUser\?\.role==="admin"/);
 assert.match(app,/const wasAssessed=i=>Number\(summaryForAccess\(\)\[i\]\?\.attempts\|\|0\)>0/);
 assert.match(app,/const canOpenModule=index=>adminAccess\|\|/);
 assert.match(app,/function mayAdvance\(\)\{return adminAccess\|\|wasAssessed\(state\.unit\);\}/);
 assert.match(app,/if\(!canOpenModule\(requested\)\)return/);
 const bankView=read('assessment-v13.js');
 assert.match(bankView,/colanta-draft-v37-archive/);
 assert.match(bankView,/migrateDraftsAfterAudit/);
 assert.match(bankView,/latest\[i\]=result/);
 assert.match(bankView,/q\.id==="m1q05"\?"REGLA DE NEGOCIO"/);
 assert.match(bankView,/bestScore=Math\.max/);
});
test('El tablero administrativo, los permisos y el API de resultados siguen vigentes',()=>{
 const admin=read('qlik-admin-v35.js');
 const api=read('api/admin/overview.js');
 const assess=read('api/assessments.js');
 assert.match(admin,/setInterval\(\(\)=>/);
 assert.match(admin,/5000\)/);
 assert.match(admin,/qa36-grid/);
 assert.match(api,/requireUser\(req,res,true\)/);
 assert.match(api,/COUNT\(\*\)::int AS attempts/);
 assert.match(assess,/INSERT INTO assessments/);
 assert.match(assess,/gradeAssessment/);
});
test('Los porcentajes por centro del caso visual se corresponden con la pregunta M6Q08',async()=>{
 const [{examBank}]=await modules();
 const sandbox={window:{}};
 vm.runInNewContext(read('qlik-visual-cases-v21.js'),sandbox);
 const example=sandbox.window.QLIK_VISUAL_CASES_V21['5-0'];
 assert.ok(example&&Array.isArray(example.scenario));
 const rows=new Map(example.scenario.map(x=>[x[0],x[1]]));
 for(const [name,value] of [['Antioquia',82],['Bogotá',93],['Occidente',74],['Costa',89]])assert.equal(rows.get(name),value);
 const q=examBank.flat().find(q=>q.id==='m6q08');
 for(const [name,value] of rows){assert.ok(q.stem.includes(name+' '+value+' %'),name)}
 assert.match(q.options[q.correct],/Antioquia, Occidente y Costa en rojo/);
});
