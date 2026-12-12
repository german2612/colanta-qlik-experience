'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
test('Portada v31 sin texto redundante y seis módulos interactivos',()=>{
 const js=read('qlik-guided-v8.js'),css=read('qlik-home-v31.css'),html=read('index.html');
 assert.ok(js.includes('Seis decisiones.'));
 assert.ok(js.includes('q31-module-grid'));
 assert.ok(js.includes('data-a="jump"'));
 assert.ok(!js.includes('Los ejercicios muestran comportamientos de Qlik Sense mediante una experiencia interactiva.'));
 assert.match(css,/grid-template-rows:minmax\(0,1\.09fr\) minmax\(0,\.91fr\)/);
 assert.match(css,/\.qs-frame>\.q31-home/);
 assert.match(css,/@media\(max-width:850px\)/);
 assert.match(css, /prefers-reduced-motion:reduce/);
 assert.match(html,/qlik-home-v31\.css\?v=31\.0\.0/);
});
test('Reinicio de evaluaciones y progreso sin cambiar autenticación',()=>{
 assert.match(read('qlik-guided-v8.js'),/colanta-guided-v10-/);
 assert.match(read('assessment-v13.js'),/colanta-exam-v14-reinicio-20261212-/);
 assert.match(read('auth-gate.js'),/31\.0\.0/);
 assert.match(read('auth-gate.js'),/qlik-native-labs-v30\.js/);
});
