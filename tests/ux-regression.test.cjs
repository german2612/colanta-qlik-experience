'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const names=[
 'curriculum-v5.js','studio-v6-content.js','qlik-tech-cases-v1.js',
 'qlik-script-examples-audit-v15.js','qlik-editorial-v19.js',
 'qlik-code-style-v20.js','qlik-official-resources-v1.js',
 'qlik-visual-cases-v21.js','qlik-sense-cases-v24.js',
 'qlik-visual-labs-v21.js','qlik-visual-labs-v22.js',
 'qlik-visual-labs-v24.js','qlik-dar-v25.js',
 'qlik-remediation-v26.js','qlik-remediation-v26-1.js'
];
const w={},context={window:w,document:{addEventListener(){}},navigator:{clipboard:{writeText:()=>Promise.resolve()}},console,Intl};
names.forEach(file=>vm.runInNewContext(read(file),context,{filename:file,timeout:3000}));
const labs=w.QLIK_VISUAL_LABS_V21,helper={escapeHtml:x=>String(x),btn:(a,t,v,c)=>'<button data-a="'+a+'" data-v="'+v+'" class="'+c+'">'+t+'</button>'};
const all=[];for(let m=0;m<6;m++)for(let c=0;c<6;c++){const s=labs.get(m,c);if(s)all.push({m,c,s});}
const newer=all.filter(x=>String(x.s.variant||'').startsWith('audit26'));
test('Se conservan 6 módulos, 36 fundamentos y 18 laboratorios renovados',()=>{
 assert.equal(w.QLIK_LEARNING.modules.length,6);
 assert.equal(w.QLIK_LEARNING.modules.reduce((n,m)=>n+m.concepts.length,0),36);
 assert.equal(newer.length,18);
});
test('18 laboratorios: escenarios y modos sin error ni tarjetas duplicadas',()=>{
 for(const {m,c,s} of newer){
  assert.ok(s.choices.length>=2,'Opciones '+m+'.'+c);
  for(const i of new Set([0,Math.floor(s.choices.length/2),s.choices.length-1]))
   for(const mode of ['risk','proposal','compare']){
    const html=labs.render(s,mode,i,helper);
    assert.ok(html.includes('q26-lab'),'Laboratorio '+m+'.'+c);
    if(m===0&&(c===1||c===3)){
     // Casos v42: acciones directas y consecuencia explícita, sin tablas repetidas.
     assert.ok(html.includes('q42-teach-lab'),'Resultado '+m+'.'+c);
     assert.equal((html.match(/data-a="visualPick"/g)||[]).length,2);
     assert.equal((html.match(/aria-pressed="true"/g)||[]).length,1);
     assert.ok(html.includes('q42-verdict'),'Diagnóstico '+m+'.'+c);
     if(c===1)assert.equal((html.match(/class="q42-invoice /g)||[]).length,2);
     else assert.equal((html.match(/class="q42-flow-card /g)||[]).length,2);
    }else{
     assert.ok(html.includes('q26-workspace'),'Resultado '+m+'.'+c);
     assert.ok(html.includes('aria-pressed="true"'),'Selección activa '+m+'.'+c);
    }
    assert.ok(!html.includes('q26-explainer'),'Sin redundancia '+m+'.'+c);
    assert.ok(!/>\s*(undefined|NaN)\s*</.test(html),'Datos '+m+'.'+c);
   }
 }
});
test('El corte B no se publica parcialmente: se conserva A o se habilita B completo',()=>{
 const d=labs.get(0,3);
 assert.deepEqual(Array.from(d.choices),['Productos B falla','Productos B se recupera']);
 const risk=labs.render(d,'compare',0,helper);
 const good=labs.render(d,'risk',1,helper);
 assert.ok(risk.includes('NO PUBLICAR EL CORTE B'));
 assert.ok(risk.includes('Ventas A + Productos A'));
 assert.ok(good.includes('PUBLICAR EL CORTE B'));
 assert.ok(good.includes('Ventas B + Productos B'));
 assert.ok(!good.includes('NO PUBLICAR EL CORTE B'));
});
test('Responsive 6.4 utiliza los mismos datos para los tres dispositivos',()=>{
 const s=labs.get(5,3);
 ['desktop','laptop','mobile'].forEach((device,i)=>{
  const html=labs.render(s,'compare',i,helper);
  ['$106 M','$110 M','96,4 %','Centro: Bogotá','Mes: diciembre'].forEach(value=>assert.ok(html.includes(value),device+' '+value));
  assert.ok(html.includes('q27-preview-sheet is-'+device),'Maqueta '+device);
 });
 assert.ok(labs.render(s,'compare',2,helper).includes('Ver presupuesto y detalle'));
});
test('Temporal 6.6 conserva 12 estados usando siete opciones de filtro separadas',()=>{
 const scene=labs.get(5,5);
 assert.equal(scene.choices.length,12);
 const centers=['Bogotá','Antioquia','Occidente','Costa'];
 for(let i=0;i<12;i++){
  const html=labs.render(scene,'compare',i,helper);
  assert.ok(html.includes('q27-temporal-chart'));
  assert.ok(html.includes('Ver expresiones para Qlik Sense'));
  assert.ok(html.includes('q28-temporal-filters'));
  assert.equal((html.match(/class="q26-option/g)||[]).length,7,'cuatro centros y tres meses');
  assert.equal((html.match(/aria-pressed="true"/g)||[]).length,2,'un centro y un mes activos');
  assert.equal((html.match(/class="q26-stat"/g)||[]).length,3,'tres KPI prioritarios');
  assert.ok(html.includes('Centro={&#39;'+centers[Math.floor(i/3)]+'&#39;}'),'centro de la medida');
  assert.ok(html.includes('MesNum={'+(10+(i%3))+'}'),'mes elegido');
  assert.ok(html.includes('MesNum={'+(9+(i%3))+'}'),'mes anterior');
  assert.ok(html.includes(' Presupuesto)'),'medida de presupuesto');
  assert.ok(!html.includes('DATOS SINTÉTICOS'),'sin etiqueta redundante');
 }
});
test('Visualización 6.1 mantiene líneas y combinado proporcionados, con escalas comprensibles',()=>{
 const scene=labs.get(5,0);
 const trend=labs.render(scene,'proposal',1,helper);
 assert.ok(trend.includes('class="q28-plot-figure"'));
 assert.ok(trend.includes('Escala ampliada de 380 a 460 millones'));
 assert.ok(trend.includes('class="q24-svg-sales"'));
 const combo=labs.render(scene,'proposal',2,helper);
 assert.ok(combo.includes('class="q28-plot-figure"'));
 assert.ok(combo.includes('Ventas en barras con escala desde cero'));
 assert.ok(combo.includes('class="q24-svg-margin"'));
});
test('Editor uniforme: copiar, numerar y preservar código',()=>{
 const html=labs.render(labs.get(2,1),'compare',0,helper);
 assert.ok(html.includes('q27-code-view'));
 assert.ok(html.includes('data-q26-copy='));
 assert.ok(html.includes('q27-code-number'));
 assert.ok(html.includes('Date#'));
});
test('Las mejoras accesibles y adaptativas están enlazadas',()=>{
 const html=read('index.html'),js=read('qlik-guided-v8.js'),auth=read('auth-gate.js'),css=read('qlik-ux-v27.css');
 assert.match(html,/qlik-ux-v27\.css/);
 assert.match(js,/qs-fundamentals-nav" role="group"/);
 assert.match(js,/aria-pressed/);
 assert.match(auth,/aria-modal="true"/);
 assert.match(auth,/document\.removeEventListener\('keydown',onKey,true\)/);
 assert.match(auth,/id="ce-account-menu"/);
 assert.match(css,/container-type:inline-size/);
 assert.match(css,/@container qlik-lab/);
});
test('Los circulares 6.1 muestran colores idénticos en cada sector y su leyenda',()=>{
 const scene=labs.get(5,0);
 const palette=['#228e62','#63b08e','#9ccbb0','#d8c6a1','#83a9bc','#b3a0c8'];
 for(const [index,count] of [[0,4],[1,6]]){
  const html=labs.render(scene,'risk',index,helper);
  assert.ok(html.includes('class="q24-pie-area"'),'Contenedor de gráfico');
  assert.equal((html.match(/class="q24-pie-key-row"/g)||[]).length,count);
  for(let k=0;k<count;k++){
   assert.ok(html.includes(palette[k]+' '),'Sector '+k);
   assert.ok(html.includes('style="background:'+palette[k]+'"'),'Leyenda '+k);
  }
 }
});
test('El banco v14 mantiene exactamente 60 preguntas sin cambios',()=>{
 const bankCtx={window:{}};
 const script=read('lib/assessment-bank-v14.js').replace(/\bexport\s+(?=(?:const|function|class|let)\b)/g,'')+'\nwindow.bank=examBank;';
 vm.runInNewContext(script,bankCtx,{timeout:3000});
 const bank=bankCtx.window.bank;
 assert.equal(bank.length,6);
 assert.equal(bank.reduce((n,x)=>n+x.length,0),60);
});
