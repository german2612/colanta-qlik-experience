'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const js=read('qlik-guided-v8.js'),css=read('qlik-home-v32.css');
const home=js.slice(js.indexOf('function home(){'),js.indexOf('function stepHeader(){'));
const controller=js.slice(js.indexOf('case "homeDemo":'),js.indexOf('case "start":case "jump":'));
test('La portada es una experiencia independiente de los módulos',()=>{
 for(const phrase of ['SIMULACIÓN DIDÁCTICA','DATOS SINTÉTICOS','SIN GRANO','P01','MODELO ASOCIATIVO','Ir al laboratorio','CASE 02','JOIN']){
  assert.ok(!home.includes(phrase),'Sin etiqueta: '+phrase);
 }
 assert.match(home,/UNA IDEA EN ACCIÓN/);
 assert.match(home,/El mismo presupuesto/);
 assert.match(home,/Ver la corrección/);
 assert.ok(!home.includes('class="q32-duplicate"'),'El importe flotante anterior no existe');
 assert.ok(!home.includes('class="q31-case-open"'),'No hay botón hacia el laboratorio');
 assert.ok(!css.includes('.q32-duplicate'),'No hay estilos para el importe flotante');
});
test('La comparación sigue siendo interactiva y sin jerga al corregir',()=>{
 assert.ok(home.includes("+$4.000.000 por encima"));
 assert.ok(home.includes("$6.500.000"));
 assert.match(home,/data-a="homeDemo"/);
 assert.ok(controller.includes('classList.toggle("is-fixed")'));
 for(const phrase of ['P01','SIN GRANO','JOIN','granularidad','módulo 02'])assert.ok(!controller.includes(phrase));
 assert.ok(controller.includes('setAttribute("aria-pressed"'));
});
