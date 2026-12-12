/* Qlik Studio Colanta 26.1 — additional audit labs.
   Synthetic demonstrations; they do not execute Qlik reloads or chart expressions. */
(function(){
"use strict";
const modules=window.QLIK_LEARNING?.modules,scenes=window.QLIK_VISUAL_CASES_V21,base=window.QLIK_VISUAL_LABS_V21;
if(!modules||!scenes||!base)throw Error("Auditoría 26.0 debe cargarse antes de 26.1.");
const e=v=>String(v??"").replace(/[&<>"']/g,x=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[x]));
const f=n=>new Intl.NumberFormat("es-CO",{maximumFractionDigits:2}).format(n);
const note=x=>'<p class="q26-note">'+e(x)+'</p>';
const stat=(a,b)=>'<div class="q26-stat"><small>'+e(a)+'</small><strong>'+e(b)+'</strong></div>';
const stats=a=>'<div class="q26-stats">'+a.map(x=>stat(...x)).join("")+'</div>';
const tab=(heads,rows)=>'<div class="q26-table-scroll"><table class="q26-table"><thead><tr>'+heads.map(x=>'<th>'+e(x)+'</th>').join("")+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+e(x)+'</td>').join("")+'</tr>').join("")+'</tbody></table></div>';
const code=(head,body)=>'<section class="q26-code"><div class="q26-code-head"><strong>'+e(head)+'</strong></div><pre><code>'+e(body)+'</code></pre></section>';
const panel=(type,body)=>'<section class="q26-panel '+(type?"is-good":"is-risk")+'"><div class="q26-panel-head">'+(type?"CRITERIO PROPUESTO":"SITUACIÓN CON RIESGO")+'</div>'+body+'</section>';
const pair=(mode,risk,proposal)=>'<div class="q26-pair'+(mode==="compare"?" is-compare":"")+'">'+(mode==="risk"||mode==="compare"?panel(false,risk):"")+(mode==="proposal"||mode==="compare"?panel(true,proposal):"")+'</div>';
const select=(items,v)=>'<div class="q26-controls"><strong>Cambia el escenario</strong><div>'+items.map((x,i)=>'<button class="q26-option'+(i===v?' is-current':'')+'" type="button" data-a="visualPick" data-v="'+i+'" aria-pressed="'+(i===v)+'">'+e(x)+'</button>').join("")+'</div></div>';
const add=(m,c,title,what,risk,decision,example,id,choices)=>{
 Object.assign(modules[m].concepts[c],{title,what,risk,decision,example});
 scenes[m+"-"+c]={kind:"workshop",variant:"audit261-"+id,title,description:example,choices,teaching:{situation:what,problem:risk,solution:decision}};
};
add(0,1,"Marca de agua y cambios tardíos",
"Una factura antigua puede corregirse después del corte. FechaFactura no sustituye a FechaModificacion para detectar novedades.",
"Filtrar por fecha comercial deja fuera cambios en documentos de períodos anteriores o procesa sin control límites de extracción.",
"Registrar watermark, manejar igualdad de límites e idempotencia, y consolidar versiones por la clave de negocio.",
"Selecciona la marca de agua y revisa qué facturas deberían recuperarse.","watermark",["Corte 9 dic","Corte 10 dic","Corte 11 dic"]);
add(0,3,"Dependencias y consistencia de cortes",
"Ventas y productos se generan en tareas distintas, pero el consumidor debe recibir un conjunto con corte compatible.",
"Si productos falla y ventas se actualiza, el consumidor puede mostrar atributos antiguos junto a importes nuevos.",
"Condicionar la publicación al éxito y conciliación de cada componente; conservar el último conjunto completo si falla uno.",
"Simula un corte completo, un fallo de productos y la recuperación de la cadena.","dependency",["Corte A aprobado","Corte B: falla productos","Corte B: recuperado"]);
add(1,1,"Familia histórica y vigencias",
"Un producto puede cambiar de familia y conservar ventas anteriores. La categoría histórica exige vigencias sin huecos ni superposiciones.",
"Un JOIN solo por ProductoID multiplica ventas cuando hay dos versiones, y una vigencia solapada puede asignar dos categorías a una factura.",
"Relacionar producto y fecha con un único intervalo válido, diferenciar familia actual de histórica y bloquear intervalos ambiguos.",
"Selecciona la fecha de venta para determinar la categoría vigente de P01.","history",["15 de junio","15 de julio","Solapamiento","Fecha sin cobertura"]);
add(2,1,"Fechas, números y ausencias",
"Interpretar un texto como fecha o número no equivale a darle formato. Los registros vacíos tampoco equivalen necesariamente a cero.",
"Aplicar Date() o Num() sin interpretar previamente una cadena puede producir campos nulos o resultados inesperados.",
"Usar Date#, Timestamp# y Num# para interpretar según máscara, y Date/Num para presentación; controlar rechazos.",
"Selecciona registros con tipos diferentes y revisa la conversión propuesta.","types",["Fecha de texto","Timestamp de texto","Número con coma","Importe sin informar"]);
add(2,3,"Controles y resultado de recarga",
"Un control de calidad debe impedir publicar datos deficientes y comunicar el resultado a la tarea que orquesta consumidores.",
"Un TRACE o evitar STORE no garantiza que el planificador interprete la ejecución como fallo.",
"Ejecutar validaciones, bloquear el STORE y configurar un mecanismo probado que registre el resultado no publicable.",
"Simula datos válidos, duplicados y faltantes para determinar si puede publicarse el QVD.","checks",["Datos correctos","Cliente duplicado","Origen incompleto"]);
add(3,1,"Condición de cálculo frente a optimización",
"Una condición de cálculo evita ejecutar objetos sin contexto, pero no sustituye la optimización de expresiones lentas.",
"La tabla de detalle se calcula al abrir la hoja sin selección; incluso después de añadir la condición, puede seguir lenta cuando se usa.",
"Aplicar la condición únicamente cuando el caso de uso lo justifique y medir la latencia del objeto bajo selecciones reales.",
"Compara estados sin selección, con selección y con expresión compleja.","performance",["Sin seleccionar centro","Centro seleccionado","Expresión compleja"]);
add(4,2,"Puerta de aceptación DEV · QA · PROD",
"Una recarga técnicamente exitosa no equivale a una versión aprobada. La publicación requiere evidencias y responsables.",
"Promover directamente de DEV a PROD omite pruebas de claves, conciliación, acceso y regresión.",
"Definir criterios de aceptación en QA y promover solo cuando los controles obligatorios estén aprobados.",
"Revisa tres entregas y decide si cuentan con evidencia suficiente para publicación.","acceptance",["QA aprobada","Falla conciliación","Sin prueba de permisos"]);
add(4,3,"Control de versiones y reversión",
"Una actualización de reglas requiere diferencia de código, evidencia de prueba, aprobación y forma de revertir.",
"Registrar una versión en TRACE sin conservar cambios ni pruebas impide entender el origen de una cifra nueva.",
"Usar versiones revisables con diff, resultados conciliados, responsable y procedimiento de rollback.",
"Analiza tres cambios para decidir cuáles pueden liberarse.","version",["Cambio validado","Cambio sin pruebas","Cambio con reversión"]);
add(4,5,"Frescura, corte y monitoreo",
"Que una app esté disponible o tenga una recarga reciente no demuestra que el ERP haya entregado los datos esperados.",
"Max(FechaFactura) puede permanecer antiguo en días sin ventas, y un proceso exitoso puede consumir una extracción vieja.",
"Evaluar última ejecución, última modificación en origen, corte publicado, calendario, SLA y alertas.",
"Examina una recarga actualizada, una fuente atrasada y un día sin ventas.","freshness",["Actualizado","Fuente retrasada","Día sin movimientos"]);
add(5,3,"Responsive: prioridad de información",
"La disposición de los objetos debe responder a las tareas del usuario, además de utilizar el comportamiento responsive que ofrece Qlik.",
"Una hoja de 12 KPI, tablas y filtros puede resultar ilegible en pantallas pequeñas aunque los objetos se adapten.",
"Definir jerarquía: indicadores esenciales, tendencias y detalle según dispositivo, y probar legibilidad y navegación.",
"Compara escritorio, portátil y móvil con las mismas preguntas comerciales.","responsive",["Escritorio","Portátil","Móvil"]);
const invoice=[
 ["FV-101","2026-12-02","2026-12-10","Corregida"],
 ["FV-102","2026-12-10","2026-12-10","Nueva"],
 ["FV-103","2026-12-11","2026-12-11","Nueva"],
 ["FV-104","2026-11-29","2026-12-09","Corregida"]
];
function watermark(n,mode){
 const cutoff=["2026-12-09","2026-12-10","2026-12-11"][n];const bad=invoice.filter(x=>x[1]>=cutoff),good=invoice.filter(x=>x[2]>=cutoff);
 return pair(mode,stats([["Fecha usada","FechaFactura"],["Filas recuperadas",bad.length]])+tab(["Factura","Fecha comercial"],bad.map(x=>x.slice(0,2)))+note("La fecha comercial puede omitir correcciones. La inclusión del límite genera posibles relecturas; es necesario resolver duplicados por clave y versión."),
 stats([["Watermark de modificación",cutoff],["Filas recuperadas",good.length]])+tab(["Factura","Fecha modificación","Tipo"],good.map(x=>[x[0],x[2],x[3]]))+
 code("Filtro lógico del ERP","WHERE FechaModificacion >= '"+cutoff+"'")+
 note("Con límites inclusivos, vuelve a procesarse la frontera para evitar pérdidas; consolida por clave, guarda el nuevo corte solo después del éxito y controla zonas horarias."));
}
const stages=[
 {sales:"A",products:"A",status:"A aprobado",can:true},
 {sales:"B",products:"A",status:"B retenido",can:false},
 {sales:"B",products:"B",status:"B aprobado",can:true}
];
function dependency(n,mode){
 const d=stages[n];return pair(mode,
 stats([["Ventas disponibles",d.sales],["Productos disponibles",d.products],["Riesgo","Cortes distintos"]])+
 tab(["Tarea","Corte","Resultado"],[["Extracción ventas",d.sales,"Correcta"],["Transformación productos",d.products,n===1?"Falló":"Correcta"],["Consumidor","B",n===1?"Inconsistente si recarga":"Según publicación"]]),
 stats([["Publicación",d.can?"Permitida":"Bloqueada"],["Conjunto consumible",d.can?d.sales:"A completo"]])+
 tab(["Etapa","Condición","Decisión"],[["Ventas","Corte "+d.sales,"Validar"],["Productos","Corte "+d.products,n===1?"No validado":"Validar"],["Promoción","Ambos controles aprobados",d.can?"Promover":"Retener"]])+
 note("La política de promoción y las dependencias se configuran en las tareas y orquestación; un script aislado no publica transaccionalmente múltiples QVD."));
}
function history(n,mode){
 const date=["2026-06-15","2026-07-15","2026-07-15","2027-02-15"][n];
 const ranges=n===2?[["Leches","2026-01-01","2026-07-20"],["Bebidas","2026-07-01","2026-12-31"]]:[["Leches","2026-01-01","2026-06-30"],["Bebidas","2026-07-01","2026-12-31"]];
 const active=ranges.filter(x=>date>=x[1]&&date<=x[2]);
 return pair(mode,tab(["Producto","Familia","Desde","Hasta"],ranges.map(x=>["P01",...x]))+
 note("Si se hace JOIN únicamente por ProductoID, las dos versiones coinciden con la misma venta."),
 stats([["Fecha factura",date],["Vigencias coincidentes",active.length],["Familia resultante",active.length===1?active[0][0]:active.length===0?"Sin cobertura":"Ambigua"]])+
 note(active.length===1?"La venta se asigna a la familia vigente. La familia actual es un atributo distinto para otros análisis.":"Se detectó una anomalía de vigencias. Se debe resolver antes de asignar la familia histórica.") );
}
const conversions=[
 ["2026-12-10","Date#(FechaTexto, 'YYYY-MM-DD')","10/12/2026","Fecha interpretada"],
 ["2026-12-10 08:30:00","Timestamp#(FechaTexto, 'YYYY-MM-DD hh:mm:ss')","10/12/2026 08:30:00","Fecha-hora interpretada"],
 ["1.234,50","Num#(ValorTexto, '#.##0,00', ',', '.')","1234,5","Importe numérico"],
 ["","If(Len(Trim(ValorTexto))=0, Null(), Num#(...))","Null()","Ausencia conservada"]
];
function types(n,mode){
 const [raw,expr,result,meaning]=conversions[n];
 return pair(mode,stats([["Valor original",raw||"(vacío)"],["Riesgo","Tipo ambiguo"]])+note("Si un campo llega como texto, aplicar solo formato no garantiza interpretación numérica."),
 code("Conversión Qlik propuesta",expr)+stats([["Resultado didáctico",result],["Interpretación",meaning]])+
 note("Las máscaras deben validarse según el formato del origen. Valores inválidos requieren recuento y revisión, no coerción silenciosa."));
}
function checks(n,mode){
 const problems=[0,2,12][n],status=problems?"No publicable":"Validado";return pair(mode,
 stats([["Filas recibidas","12.000"],["Hallazgos",String(problems)],["Estado técnico","Script ejecutable"]])+
 note("La ejecución sin excepción y TRACE no prueban que el conjunto sea aceptable."),
 stats([["Validación",status],["Nuevo STORE",problems?"Bloqueado":"Habilitado"],["Dependientes",problems?"Retenidos":"Pueden ejecutarse"]])+
 tab(["Control","Resultado"],[["Unicidad ClienteID",n===1?"2 duplicados":"Correcto"],["Conciliación",n===2?"12 faltantes":"Correcto"],["Resultado operativo",problems?"Registrar fallo no publicable":"Registro conforme"]])+
 note("La señal de error a la tarea depende de la configuración real Qlik Cloud/Windows. Debe probarse en un entorno Qlik, no inventarse aquí."));
}
function performance(n,mode){
 const data=[
 ["Sin selección","Condición false","No iniciar detalle","Evita cálculo innecesario al entrar."],
 ["Centro seleccionado","Condición true","Calcular detalle","La latencia del objeto aún debe medirse."],
 ["Expresión compleja","Condición true","Diagnosticar expresión","Una condición no acelera su evaluación una vez satisfecha."]
 ][n];return pair(mode,
 stats([["Situación",data[0]],["Tabla de detalle","Sin control"]])+
 note("Cualquier cálculo costoso podría ejecutarse al entrar, aunque la persona no necesita ese detalle."),
 stats([["Condición",data[1]],["Comportamiento",data[2]]])+code("Propiedad · condición de cálculo","=GetSelectedCount(CentroID)>0")+note(data[3]));
}
const qa=[
 ["Paso","Aprobada","Completa","Aprobada","Promover"],
 ["Fallo","Diferencia $150.000","Completa","Rechazada","No promover"],
 ["Pendiente","Conciliación aprobada","Sin evidencia","Pendiente","No promover"]
];
function acceptance(n,mode){
 const d=qa[n];return pair(mode,
 stats([["Solicitud",d[0]],["Riesgo","Publicar desde DEV"]])+
 note("La versión puede funcionar técnicamente, pero eso no equivale a una aceptación funcional y de seguridad."),
 tab(["Evidencia","Resultado"],[["Conciliación",d[1]],["Prueba de permisos",d[2]],["Aprobación",d[3]]])+
 stats([["Decisión",d[4]]])+note("Registrar responsable, versión, evidencia y reversión antes de PROD. Los controles críticos no deben omitirse por presión de calendario."));
}
function version(n,mode){
 const d=[
 ["Ventas netas", "Excluir anulaciones por estado", "Prueba por centro y mes", "Aprobado"],
 ["Margen", "Cambiar tratamiento de devoluciones", "Sin conciliación", "Bloqueado"],
 ["Presupuesto", "Cambiar calendario fiscal", "Validación y rollback documentados", "Aprobado con reversión"]
 ][n];
 return pair(mode,
 stats([["Cambio",d[0]],["Situación","Sin versionamiento"]])+note("Un TRACE con número de versión no conserva el diff, las pruebas ni el responsable."),
 tab(["Entrega","Evidencia"],[["Regla modificada",d[1]],["Prueba",d[2]],["Resultado",d[3]]])+
 note("Mantener commit revisable, resultado de prueba, aprobación y procedimiento para volver a la versión anterior."));
}
function freshness(n,mode){
 const d=[
 ["12 dic 07:00","12 dic 06:45","12 dic","Cumple"],
 ["12 dic 07:00","10 dic 22:00","10 dic","Atrasado"],
 ["12 dic 07:00","12 dic 00:00","12 dic","Sin movimientos nuevos, verificar calendario"]
 ][n];return pair(mode,
 stats([["La app abre","Sí"],["Recarga",d[0]]])+note("El éxito de la recarga por sí solo no informa si la fuente está al día."),
 tab(["Señal","Valor"],[["Última modificación origen",d[1]],["Corte publicado",d[2]],["Diagnóstico",d[3]]])+
 note("Comparar con SLA y calendario operativo; un día sin ventas puede ser normal y no implica necesariamente fallo."));
}
function responsive(n,mode){
 const labels=["Escritorio","Portátil","Móvil"],l=labels[n];
 const before=tab(["Objetos en una hoja","Prioridad"],[["12 KPI","Sin jerarquía"],["5 gráficos","Compiten"],["Tabla de facturas","Siempre desplegada"]]);
 const after=[
 [["KPI principales","Resumen claro"],["Tendencia y familias","Lado a lado"],["Detalle","Bloque inferior"]],
 [["3 KPI esenciales","Primera fila"],["Comparaciones","Segunda fila"],["Detalle","Bajo demanda"]],
 [["2 KPI esenciales","Prioridad máxima"],["Gráfico central","Una columna"],["Detalle","Otra vista"]]
 ][n];
 return pair(mode,before+note("La cantidad de objetos dificulta lectura y navegación en "+l.toLowerCase()+"."),
 stats([["Dispositivo",l],["Criterio","Jerarquía de lectura"]])+tab(["Objeto","Ubicación"],after)+note("La maqueta muestra decisiones de diseño. Debe verificarse en hojas reales de Qlik y en resoluciones representativas."));
}
const handlers={watermark,dependency,history,types,checks,performance,acceptance,version,freshness,responsive};
function render(scene,mode,choice,helpers){
 if(!String(scene?.variant||"").startsWith("audit261-"))return base.render(scene,mode,choice,helpers);
 const n=Math.min(scene.choices.length-1,Math.max(0,Number(choice)||0));
 const view=["risk","proposal","compare"].includes(mode)?mode:"compare";
 const body=handlers[scene.variant.slice(9)](n,view);
 return '<section class="q26-lab qs-technical-workbench"><header class="q26-head"><small>LABORATORIO QLIK · DATOS DE PRÁCTICA</small><h3 id="qs-understand-heading-example">'+e(scene.title)+'</h3><p>'+e(scene.description)+'</p></header>'+
 '<div class="q26-explainer"><div><small>LA SITUACIÓN</small><p>'+e(scene.teaching.situation)+'</p></div><div><small>RIESGO</small><p>'+e(scene.teaching.problem)+'</p></div><div><small>DECISIÓN</small><p>'+e(scene.teaching.solution)+'</p></div></div>'+
 select(scene.choices,n)+'<div class="q26-modes">'+["risk","proposal","compare"].map((v,i)=>helpers.btn("techMode",["Riesgos","Propuesta","Comparar"][i],v,view===v?"selected":"")).join("")+'</div>'+
 '<div class="q26-workspace">'+body+'</div><p class="q26-foot">Simulación con datos sintéticos. Validar scripts y propiedades de objetos en la edición real de Qlik.</p></section>';
}
window.QLIK_VISUAL_LABS_V21={...base,render,version:"26.1",remediatedCases:18};
window.QLIK_REMEDIATION_V261={version:"26.1",addedCases:10};
})();