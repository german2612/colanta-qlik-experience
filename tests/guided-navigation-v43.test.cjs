'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const read=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');
const files=[
 'curriculum-v5.js','studio-v6-content.js','qlik-tech-cases-v1.js',
 'qlik-script-examples-audit-v15.js','qlik-editorial-v19.js',
 'qlik-code-style-v20.js','qlik-official-resources-v1.js',
 'qlik-visual-cases-v21.js','qlik-sense-cases-v24.js',
 'qlik-visual-labs-v21.js','qlik-visual-labs-v22.js',
 'qlik-visual-labs-v24.js','qlik-dar-v25.js',
 'qlik-remediation-v26.js','qlik-remediation-v26-1.js',
 'qlik-guided-labs-v43.js'
];
const window={};
const context={window,document:{addEventListener(){}},navigator:{clipboard:{writeText:()=>Promise.resolve()}},console,Intl};
files.forEach(file=>vm.runInNewContext(read(file),context,{filename:file,timeout:4500}));
const labs=window.QLIK_VISUAL_LABS_V21;
const helpers={escapeHtml:val=>String(val),btn:(a,t,v,c)=>'<button data-a="'+a+'" data-v="'+v+'" class="'+c+'">'+t+'</button>'};
const scenes=[];
for(let unit=0;unit<6;unit++)for(let concept=0;concept<6;concept++){
 const scene=labs.get(unit,concept);if(scene)scenes.push({unit,concept,scene});
}
const fixed=new Set(['alternate','audit26-temporal','integrity','audit261-watermark','audit261-dependency','clarity48-diagnosis','clarity48-repeatability']);
const fixedChoices={alternate:16,'audit26-temporal':12};
test('Los 36 fundamentos están cubiertos: 33 laboratorios y 3 ejemplos técnicos sin barra duplicada',()=>{
 assert.equal(scenes.length,33);
 assert.equal(window.QLIK_LEARNING.modules.length,6);
 assert.equal(window.QLIK_LEARNING.modules.reduce((n,m)=>n+m.concepts.length,0),36);
 assert.equal(labs.version,'43.0');
 assert.equal(window.COLANTA_GUIDED_LABS_V43.strategy,'single-next');
 const guided=read('qlik-guided-v8.js');
 assert.match(guided,/const mode="compare"/);
 assert.match(guided,/q44-insight-grid/);
 assert.match(guided,/q44-insight-card/);
 assert.doesNotMatch(guided,/class="q43-tech-explanation"/);
 assert.doesNotMatch(guided,/class="qs-tech-modebar"/);
});
test('Cada uno muestra una sola instrucción, sin la segunda barra Riesgos/Propuesta/Comparar',()=>{
 for(const {unit,concept,scene} of scenes){
  const html=labs.render(scene,'risk',0,helpers);
  assert.ok(html.includes('qs-technical-workbench'),'Falta laboratorio '+unit+'.'+concept);
  assert.match(html,/id="qs-understand-heading-example"/);
  assert.doesNotMatch(html,/q26-modes|q24-modebar|q21-modes|data-a="techMode"/,'Vista duplicada '+unit+'.'+concept);
  assert.doesNotMatch(html,/>Riesgos<\/button>|>Propuesta<\/button>|>Comparar<\/button>/);
  assert.doesNotMatch(html,/>\\s*(undefined|NaN)\\s*</);
 }
});
test('La comparación es automática para cada render; no depende de cambiar una vista',()=>{
 for(const {unit,concept,scene} of scenes){
  const risk=labs.render(scene,'risk',0,helpers);
  const compare=labs.render(scene,'compare',0,helpers);
  const proposal=labs.render(scene,'proposal',0,helpers);
  assert.equal(risk,compare,unit+'.'+concept);
  assert.equal(compare,proposal,unit+'.'+concept);
 }
});
test('Los escenarios genéricos se recorren con una sola acción visible',()=>{
 let guided=0;
 for(const {unit,concept,scene} of scenes){
  if(fixed.has(scene.variant))continue;
  const choices=scene.choices||scene.metrics?.map(m=>m.label)||scene.checks?.map(m=>m[0])||scene.scenario?.map(m=>m[0])||scene.questions?.map(m=>m.label)||scene.thresholds?.map(m=>"Menor que "+m+" %")||[];
  const html=labs.render(scene,'compare',0,helpers);
  if(choices.length<2)continue;
  guided++;
  assert.match(html,/class="q43-simple-guide"/,'Guía ausente '+unit+'.'+concept);
  assert.match(html,/PRUEBA GUIADA · 1 DE/);
  assert.equal((html.match(/class="q43-guide-next"/g)||[]).length,1);
  assert.match(html,/data-a="visualPick" data-v="1"/);
  assert.doesNotMatch(html,/class="q26-controls"|class="q22-options"|class="q21-options"|class="q24-controls"/);
  const last=labs.render(scene,'risk',choices.length-1,helpers);
  assert.match(last,/Volver al primer ejemplo/);
  assert.match(last,/class="q43-guide-next" data-a="visualPick" data-v="0"/);
 }
 assert.ok(guided>=18,'La mejora debe cubrir al menos 18 prácticas, no solo las capturas');
});
test('Están preservados los filtros que SÍ enseñan una comparación independiente',()=>{
 for(const [variant,required] of Object.entries(fixedChoices)){
  const lab=scenes.find(x=>x.scene.variant===variant);
  assert.ok(lab,variant);
  const h=labs.render(lab.scene,'compare',1,helpers);
  assert.doesNotMatch(h,/q43-simple-guide/);
  assert.match(h,/q43-specific-guide/);
  assert.equal((h.match(/data-a="visualPick"/g)||[]).length,variant==='alternate'?8:7);
  assert.doesNotMatch(h,/q26-modes|q24-modebar|q21-modes/);
  if(variant==='alternate')assert.equal(lab.scene.centers.length,4);
  else assert.ok(lab.scene.choices.length>=required,variant+' opciones');
 }
});
test('El caso de integridad mantiene la selección de facturas necesaria para analizar pérdidas',()=>{
 const lab=scenes.find(x=>x.scene.variant==='integrity');assert.ok(lab);
 const h=labs.render(lab.scene,'compare',0,helpers);
 assert.match(h,/q24-invoice-row/);
 assert.match(h,/Selecciona una factura en la tabla/);
 assert.doesNotMatch(h,/q24-modebar|q43-simple-guide/);
});
test('Elección de gráfico y reglas de color utilizan el mismo botón de recorrido',()=>{
 for(const variant of ['chart-choice','color-rule']){
  const lab=scenes.find(x=>x.scene.variant===variant);
  assert.ok(lab,variant+' debe estar disponible');
  const html=labs.render(lab.scene,'compare',0,helpers);
  assert.match(html,/q43-simple-guide/);
  assert.match(html,/q43-guide-next/);
  assert.doesNotMatch(html,/q24-controls|q24-modebar/);
 }
});
test('Los dos casos ya simplificados conservan sus controles y mensajes específicos',()=>{
 for(const key of ['audit261-watermark','audit261-dependency']){
  const lab=scenes.find(x=>x.scene.variant===key);assert.ok(lab,key);
  const h=labs.render(lab.scene,'compare',0,helpers);
  assert.match(h,/q42-teach-lab/);
  assert.equal((h.match(/data-a="visualPick"/g)||[]).length,2);
  assert.doesNotMatch(h,/q43-simple-guide|q26-modes/);
 }
});
test('Versiones, estilos, accesibilidad y preservación de navegación del curso',()=>{
 const html=read('index.html'),auth=read('auth-gate.js'),css=read('qlik-guided-labs-v43.css');
 assert.match(html,/qlik-guided-labs-v43\.css\?v=43\.0\.0/);
 const boot=html.includes('auth-gate.js?v=')?Number(html.split('auth-gate.js?v=')[1].split('.')[0]):NaN;
 assert.ok(Number.isInteger(boot)&&boot>=43,'El arranque debe conservar el curso y sus versiones vigentes');
 assert.match(auth,/src==='qlik-guided-labs-v43\.js'\?'43\.0\.0'/);
 assert.ok(auth.indexOf("'qlik-guided-labs-v43.js'")>auth.indexOf("'qlik-remediation-v26-1.js'"));
 assert.ok(auth.indexOf("'qlik-guided-labs-v43.js'")<auth.indexOf("'qlik-guided-v8.js'"));
 assert.match(css,/@media\(max-width:750px\)/);
 assert.match(css,/\.q43-guide-next:focus-visible/);
 assert.match(read('qlik-guided-v8.js'),/canOpenModule=index=>adminAccess/);
 assert.match(read('qlik-native-labs-v30.js'),/select:false/);
});

test('v48: tabla de facturas espera selección y conserva condición Qlik verificable',()=>{
 const scene=labs.get(3,1);
 assert.deepEqual(Array.from(scene.choices),['Sin elegir centro','Con Bogotá seleccionado']);
 for(const [n,phrase] of [[0,'La tabla espera'],[1,'Se calcula la tabla']]){
  const html=labs.render(scene,'compare',n,helpers);
  assert.match(html,/q48-calc-demo/);
  assert.ok(html.includes(phrase));
  assert.match(html,/GetSelectedCount\(CentroID\)&gt;0|GetSelectedCount\(CentroID\)>0/);
  assert.equal((html.match(/class="q48-calc-result"/g)||[]).length,1);
  assert.equal((html.match(/class="q26-panel is-good"/g)||[]).length,1);
  assert.match(html,/q43-simple-guide/);
  assert.doesNotMatch(html,/Condición false|Condición true|Expresión compleja|q26-modes/);
 }
});
test('v48: diagnóstico muestra tres medidas juntas y señala el gráfico lento',()=>{
 const scene=labs.get(3,0);
 assert.equal(scene.variant,'clarity48-diagnosis');
 for(const mode of ['risk','proposal','compare']){
  const html=labs.render(scene,mode,0,helpers);
  assert.match(html,/q48-perf-grid/);
  assert.equal((html.match(/class="q48-perf-card /g)||[]).length,3);
  for(const p of ['80 s','65 s','2,9 GB','7,1 s','7 s','Sigue lento'])assert.ok(html.includes(p),p);
  assert.match(html,/gráfico sigue tardando unos 7 segundos/i);
  assert.doesNotMatch(html,/q43-simple-guide|q21-options|q21-modes|q21-perf-track/);
 }
});
test('v48: comparación muestra medianas, mismas condiciones y cinco pruebas opcionales',()=>{
 const scene=labs.get(3,5);
 assert.equal(scene.variant,'clarity48-repeatability');
 const html=labs.render(scene,'compare',2,helpers);
 for(const p of ['120 s','98 s','22 segundos','Mismo QVD','Mismos recursos','Cinco ejecuciones','Ver las cinco ejecuciones'])assert.ok(html.includes(p),p);
 assert.equal((html.match(/class="q48-repeat-stat/g)||[]).length,2);
 assert.equal((html.match(/<tr>/g)||[]).length,6,'Cabecera y cinco ejecuciones');
 assert.doesNotMatch(html,/q43-simple-guide|q21-options|q21-modes|q21-perf-track/);
});
test('v48: estilos adaptativos y versiones consistentes de carga',()=>{
 const css=read('qlik-remediation-v26.css'),html=read('index.html'),auth=read('auth-gate.js');
 for(const p of ['.q48-calc-demo','.q48-perf-grid','.q48-repeat-grid','@media(max-width:650px)'])assert.ok(css.includes(p),p);
 assert.match(html,/qlik-remediation-v26\.css\?v=48\.0\.0/);
 const boot=html.match(/auth-gate\.js\?v=(\d+)\.\d+\.\d+/);
 assert.ok(boot&&Number(boot[1])>=48,'El arranque debe ser v48 o posterior');
 for(const p of ['qlik-remediation-v26-1.js','qlik-guided-labs-v43.js','qlik-visual-labs-v21.js','qlik-visual-cases-v21.js'])assert.ok(auth.includes(p),p);
});
