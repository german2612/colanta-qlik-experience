'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const js=read('qlik-guided-v8.js'),evalJS=read('assessment-v13.js'),css=read('qlik-experience-v34.css'),html=read('index.html');
test('Los módulos 02-06 se desbloquean por evaluación presentada, nunca por nota',()=>{
 assert.match(js,/const wasAssessed=i=>Number\(summaryForAccess\(\)\[i\]\?\.attempts\|\|0\)>0/);
 assert.match(js,/const canOpenModule=index=>adminAccess\|\|/);
 assert.match(js,/if\(!canOpenModule\(requested\)\)return/);
 assert.match(js,/locked\?'disabled aria-disabled="true"'/);
 assert.match(js,/advance\.disabled=!mayAdvance\(\)/);
 assert.match(js,/function mayAdvance\(\)\{return adminAccess\|\|wasAssessed\(state\.unit\);\}/);
 assert.match(js,/state\.completed=summary\.map\(item=>Number\(item\?\.attempts\|\|0\)>0\)/);
});
test('La evaluación suspensa deja avanzar y sigue mostrando errores y explicaciones',()=>{
 assert.match(evalJS,/Puedes continuar al siguiente módulo aunque no hayas aprobado/);
 assert.match(evalJS,/metric\.explanation/);
 assert.match(evalJS,/metric\.correctOption/);
 assert.match(evalJS,/Array\.isArray\(data\?\.attempts\)/);
 assert.match(js,/function advanceLabel/);
});
test('Experiencia visual para los seis comienzos de módulo, sin solapamiento en la portada',()=>{
 assert.match(js,/qs-module-intro/);
 assert.match(css,/\.q31-home \.q32-live-case\{/);
 assert.match(css,/display:grid!important/);
 assert.match(css,/grid-template-rows:auto auto minmax\(65px,1fr\) auto auto auto/);
 assert.match(css,/\.qs-module-intro:not\(\.qs-observa-ventas\) \.qs-lesson-title/);
 assert.match(css,/\.qs-module-intro\.qs-observa-ventas \.qs-lesson-title/);
 assert.match(css,/@media\(prefers-reduced-motion:reduce\)/);
 assert.ok(!js.slice(js.indexOf('function home(){'),js.indexOf('function stepHeader(){')).includes('> INTERACTIVO</span>'));
 assert.match(html,/qlik-experience-v34\.css\?v=34\.0\.0/);
});
