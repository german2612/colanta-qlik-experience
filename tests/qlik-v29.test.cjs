'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const names=['curriculum-v5.js','studio-v6-content.js','qlik-tech-cases-v1.js','qlik-script-examples-audit-v15.js','qlik-editorial-v19.js','qlik-code-style-v20.js','qlik-official-resources-v1.js','qlik-visual-cases-v21.js','qlik-sense-cases-v24.js','qlik-visual-labs-v21.js','qlik-visual-labs-v22.js','qlik-visual-labs-v24.js','qlik-dar-v25.js','qlik-remediation-v26.js','qlik-remediation-v26-1.js'];
const w={},ctx={window:w,document:{addEventListener(){}},navigator:{clipboard:{writeText:()=>Promise.resolve()}},console,Intl};
names.forEach(p=>vm.runInNewContext(read(p),ctx,{filename:p,timeout:3000}));
const lab=w.QLIK_VISUAL_LABS_V21,h={escapeHtml:x=>String(x),btn:(a,t,v,c)=>'<button data-a="'+a+'" data-v="'+v+'" class="'+c+'">'+t+'</button>'};
const show=(m,c,v=0,mode='compare')=>lab.render(lab.get(m-1,c-1),mode,v,h);
const snippets=html=>[...html.matchAll(/data-q26-copy="([^"]+)"/g)].map(x=>decodeURIComponent(x[1]));
test('CT-01, CT-04: QVS con control de calidad, rutas por ambiente y publicación protegida',()=>{
 const options=Array.from({length:6},(_,i)=>snippets(show(3,1,i,'proposal')).join('\n'));
 assert.equal(options.length,6);
 assert.match(options[0],/vAmbiente/);assert.match(options[0],/vConexionERP/);
 assert.match(options[1],/vConexionERP/);assert.match(options[4],/vControlOK/);
 assert.match(options[4],/NoOfRows/);assert.match(options[4],/vDiferencia/);
 assert.match(options[5],/IF \$\(vControlOK\) <> 1 THEN[\s\S]*Exit Error[\s\S]*STORE/);
 assert.match(options[5],/vRutaQVD/);
});
test('CT-02, CT-03: tres resultados QA y seis conversiones válidas',()=>{
 assert.equal(lab.get(2,1).choices.length,6);
 for(let i=0;i<6;i++){
  const html=show(3,2,i),codes=snippets(html).join('\n');
  assert.ok(codes.length>12,'tipo '+i);
  assert.ok(!codes.includes('...'),'incompleto '+i);
  assert.ok(html.includes('Resultado esperado'));
 }
 for(let i=0;i<3;i++){
  const html=show(3,4,i),code=snippets(html).join('\n');
  assert.ok(code.includes('Exit Error'));
  assert.ok(code.includes('STORE'));
  assert.ok(code.indexOf('Exit Error')<code.indexOf('STORE'));
  assert.ok(html.includes(i===0?'Datos aprobados':'Publicación bloqueada'));
 }
});
test('CT-05, CT-06: IntervalMatch incorpora costo y RESIDENT limpia temporales',()=>{
 const code=snippets(show(3,3,3)).join('\n');
 for(const token of ['IntervalMatch','Costo','vSolapes','vSinCosto','vAntes','vDespues','Exit Error'])assert.ok(code.includes(token),token);
 const resident=show(3,6,1);
 assert.match(resident,/q29-optional-code/);
 assert.ok(snippets(resident).join('\n').includes('DROP TABLE Movimientos;'));
});
test('CT-07, UX-02: responsive nativo, precálculo progresivo y DAR móvil',()=>{
 for(let i=0;i<3;i++){const html=show(6,4,i);assert.match(html,/Small screen layout/);assert.match(html,/Sheet size/);}
 assert.match(show(4,5,2),/q29-optional-code/);
 const before=w.matchMedia;w.matchMedia=()=>({matches:true});
 try{assert.match(show(6,5,0),/q29-dar-collapsible/);}finally{w.matchMedia=before;}
});
test('CT-08, CT-09, CT-10: ejemplos y enlaces específicos heredados',()=>{
 const src=read('qlik-guided-v8.js');
 // En v45 el patrón incremental fue simplificado al ejemplo oficial
 // de novedades más histórico sin claves afectadas.
 for(const phrase of ['WHERE NOT Exists(FacturaID);','Novedades.qvd','Grupo_A','Grupo_B','Section Access|Seguridad|Instrucción Section'])
  assert.ok(src.includes(phrase),phrase);
 assert.match(src,/qs-topic-more-sources/);
});
test('UX-01/03/05: controles, ayuda única y estilos v29',()=>{
 const css=read('qlik-ux-v27.css'),script=read('qlik-guided-v8.js'),html=read('index.html');
 assert.match(css,/q29-learning-note/);assert.match(css,/font-size:13px/);
 assert.doesNotMatch(script,/Los ejercicios muestran comportamientos de Qlik Sense/);
 assert.match(script,/Seis decisiones/);
 assert.match(html,/qlik-home-v31\.css\?v=31\.0\.0/);
 assert.match(html,/v=30\.0/);
});
test('EV-01: banco de 60 preguntas sin cambios de estructura',()=>{
 const src=read('lib/assessment-bank-v14.js').replace(/\bexport\s+(?=(?:const|function|class|let)\b)/g,'');
 const bank=vm.runInNewContext(src+'\nexamBank;'),ids=new Set();
 assert.equal(bank.length,6);
 for(const qs of bank){assert.equal(qs.length,10);for(const q of qs){assert.equal(q.options.length,4);assert.ok(q.correct>=0&&q.correct<4);assert.ok(!ids.has(q.id));ids.add(q.id);}}
 assert.equal(ids.size,60);
});
