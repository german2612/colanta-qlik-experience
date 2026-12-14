'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const dependencies=[
 'curriculum-v5.js','studio-v6-content.js','qlik-tech-cases-v1.js',
 'qlik-script-examples-audit-v15.js','qlik-editorial-v19.js','qlik-code-style-v20.js',
 'qlik-official-resources-v1.js','qlik-visual-cases-v21.js','qlik-sense-cases-v24.js',
 'qlik-visual-labs-v21.js','qlik-visual-labs-v22.js','qlik-visual-labs-v24.js',
 'qlik-dar-v25.js','qlik-remediation-v26.js','qlik-remediation-v26-1.js',
 'qlik-guided-labs-v43.js','qlik-terminology-v46.js'
];
const w={};
const ctx={window:w,document:{addEventListener(){}},console,Intl};
for(const file of dependencies)vm.runInNewContext(read(file),ctx,{filename:file,timeout:5000});
const labs=w.QLIK_VISUAL_LABS_V21;
const helpers={btn:(name,text,value,cls)=>'<button data-a="'+name+'" data-v="'+value+'" class="'+cls+'">'+text+'</button>',escapeHtml:s=>String(s)};
const scene=labs.get(1,3);
const render=(n)=>labs.render(scene,'risk',n,helpers);

test('Los tres escenarios se llaman Link Table, Llave directa y Una sola tabla',()=>{
 assert.deepEqual(Array.from(scene.choices),['Link Table','Llave directa','Una sola tabla']);
 assert.match(scene.title,/Tablas de enlace/);
 for(let n=0;n<3;n++){
  const h=render(n);
  assert.match(h,/q43-simple-guide/);
  assert.match(h,/PRUEBA GUIADA · [123] DE 3/);
  assert.match(h,/Riesgo|RIESGO/i);
  assert.doesNotMatch(h,/Campos comunes|Enlace por clave|Alternativa simple/);
 }
});
test('Link Table dibuja una TABLA CENTRAL entre dos hechos, sin JOIN físico',()=>{
 const h=render(0);
 assert.match(h,/q46-diagram-link/);
 assert.match(h,/q46-model-node q46-link/);
 assert.match(h,/LinkTable/);
 assert.match(h,/FactVentas/);
 assert.match(h,/FactDevoluciones/);
 assert.equal((h.match(/q46-model-node /g)||[]).length,6); // tres riesgo + tres solución
 assert.match(h,/Dos hechos \+ una tabla de enlace/);
 assert.match(h,/Una sola fila por combinación|una sola combinación por Producto/i);
 assert.match(h,/Hash128\(ProductoID,CentroID,Fecha\) AS %LinkKey/);
 assert.match(h,/DROP TABLE Combinaciones,VentasRaw,DevolucionesRaw/);
 assert.doesNotMatch(h,/q46-diagram-direct|q46-diagram-single/);
});
test('Llave directa NO usa tabla de enlace: solo dos nodos y llave idéntica',()=>{
 const h=render(1);
 assert.match(h,/q46-diagram-direct/);
 assert.doesNotMatch(h,/q46-diagram-link|q46-diagram-single/);
 assert.match(h,/SIN TABLA INTERMEDIA/);
 assert.match(h,/No existe LinkTable/);
 assert.match(h,/AS %Relacion/);
 assert.equal((h.match(/q46-model-node /g)||[]).length,5);
 assert.doesNotMatch(h,/LinkTable:/);
 assert.match(h,/DROP TABLE VentasRaw,DevolucionesRaw/);
});
test('Concatenación enseña una sola tabla de movimientos',()=>{
 const h=render(2);
 assert.match(h,/q46-diagram-single/);
 assert.doesNotMatch(h,/q46-diagram-link|q46-diagram-direct/);
 assert.match(h,/FactMovimientos/);
 assert.match(h,/Movimientos:/);
 assert.match(h,/CONCATENATE \(Movimientos\)/);
 assert.match(h,/TipoMovimiento/);
 assert.match(h,/DROP TABLE VentasRaw,DevolucionesRaw/);
 assert.equal((h.match(/q46-model-node /g)||[]).length,4);
});
test('Todos los escenarios conservan riesgo original y conclusión correspondiente',()=>{
 const expected=['3 tablas','2 tablas','1 tabla'];
 for(let n=0;n<3;n++){
  const h=render(n);
  assert.match(h,/\$Syn 1/);
  assert.match(h,/q46-diagram-synthetic/);
  assert.match(h,/q46-model-result is-warning/);
  assert.match(h,/q46-model-result is-good/);
  assert.ok(h.includes(expected[n]),'Falta número de tablas '+n);
  assert.equal((h.match(/data-a="visualPick"/g)||[]).length,1);
  assert.match(h,/q26-workspace/);
  assert.doesNotMatch(h,/q26-modes|q26-controls/);
 }
});
test('La meta muestra una definición entendible, sin «Grano de metas»',()=>{
 const h=labs.render(labs.get(1,2),'compare',0,helpers);
 assert.match(h,/La meta se define por/);
 assert.match(h,/Asociación por centro y mes/);
 assert.doesNotMatch(h,/Grano de metas|Clave del grano compartido/);
});
test('El corrector cambia términos de datos, no expresiones idiomáticas',()=>{
 const n=w.COLANTA_TERMINOLOGY_V46.normalize;
 assert.equal(n('Clave sintética y claves compartidas.'),'Llave sintética y llaves compartidas.');
 assert.equal(n('Grano de la meta: Centro-Mes.'),'Nivel de detalle de la meta: Centro-Mes.');
 assert.equal(n('La idea clave es validar la llave.'),'La idea clave es validar la llave.');
 assert.equal(n('La pregunta clave es cómo resolver las claves.'),'La pregunta clave es cómo resolver las llaves.');
 assert.equal(n('Es clave para el negocio.'),'Es clave para el negocio.');
});
test('El editor Qlik no se modifica: se excluyen pre, código y variables de origen',()=>{
 const norm=read('qlik-terminology-v46.js');
 assert.match(norm,/qs-code-editor/);
 assert.match(norm,/pre,code,kbd,textarea/);
 assert.match(norm,/\.closest\(excluded\)/);
 assert.match(norm,/createTreeWalker/);
 const original=read('qlik-remediation-v26.js');
 const legacy=read('qlik-script-examples-audit-v15.js');
 assert.match(original,/ControlClaves/);
 assert.match(legacy,/AS Claves/);
});
test('El espacio lateral se aumenta en todo el curso y se adapta a móvil',()=>{
 const css=read('qlik-model-language-v46.css'),js=read('qlik-guided-v8.js');
 assert.match(css,/\.qs-app \.q43-specific-guide/);
 assert.match(css,/padding:clamp\(14px,1\.35vw,18px\) clamp\(20px,2\.5vw,34px\)/);
 assert.match(css,/@media\(max-width:650px\)/);
 assert.match(css,/\.q46-diagram-link/);
 assert.match(css,/\.q46-diagram-direct/);
 assert.match(css,/\.q46-diagram-single/);
 assert.match(js,/COLANTA_TERMINOLOGY_V46\?\.apply\(zone\)/);
 assert.match(js,/COLANTA_TERMINOLOGY_V46\?\.apply\(frame\)/);
 assert.match(js,/COLANTA_TERMINOLOGY_V46\?\.apply\(workspace\)/);
});
test('Se mantiene la navegación y las 60 preguntas originales',()=>{
 assert.equal(w.QLIK_LEARNING.modules.length,6);
 assert.equal(w.QLIK_LEARNING.modules.reduce((n,m)=>n+m.concepts.length,0),36);
 const bank=read('lib/assessment-bank-v14.js');
 assert.match(bank,/examBank/);
 assert.match(read('qlik-native-labs-v30.js'),/select:false/);
 const html=read('index.html'),auth=read('auth-gate.js');
 const boot=html.match(/auth-gate\.js\?v=(\d+)\.\d+\.\d+/);
 assert.ok(boot&&Number(boot[1])>=46,'El arranque mantiene versión 46 o posterior');
 assert.match(html,/qlik-model-language-v46\.css\?v=46\.0\.0/);
 assert.match(auth,/qlik-terminology-v46\.js/);
 assert.ok(auth.indexOf('qlik-terminology-v46.js')>auth.indexOf('qlik-guided-labs-v43.js'));
 assert.ok(auth.indexOf('qlik-terminology-v46.js')<auth.indexOf('qlik-guided-v8.js'));
 new Function(read('qlik-guided-v8.js'));
});

test('Escenarios asociativos simples: dos centros, tres productos y estados verificables',()=>{
 const scene=labs.get(1,5);
 assert.deepEqual(Array.from(scene.choices),['Bogotá','Costa']);
 const cases=[
  {index:0,center:'Bogotá',possible:['Leche','Queso'],excluded:'Yogur'},
  {index:1,center:'Costa',possible:['Queso','Yogur'],excluded:'Leche'}
 ];
 for(const c of cases){
  const html=labs.render(scene,'compare',c.index,helpers);
  assert.match(html,/q47-assoc-demo/);
  assert.match(html,new RegExp('CENTRO SELECCIONADO</span><strong>'+c.center));
  assert.match(html,/Excluido no significa eliminado/);
  assert.equal((html.match(/class="q47-assoc-product is-possible"/g)||[]).length,2);
  assert.equal((html.match(/class="q47-assoc-product is-excluded"/g)||[]).length,1);
  assert.equal((html.match(/class="q47-assoc-product /g)||[]).length,3);
  assert.equal((html.match(/<tr>/g)||[]).length,5,'Cuatro combinaciones comprobables en detalles');
  for(const product of c.possible)assert.match(html,new RegExp('aria-label="'+product+': posible"'));
  assert.match(html,new RegExp('aria-label="'+c.excluded+': excluido"'));
  assert.doesNotMatch(html,/P01|P02|P03|P04|P99|Registros asociados|Venta asociada|Excluidos del resultado/);
 }
 const css=read('qlik-remediation-v26.css');
 assert.match(css,/\.q47-assoc-products\{display:grid/);
 assert.match(css,/@media\(max-width:650px\)/);
});
