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
const code=(head,body)=>window.QLIK_CODE_VIEW_V27(head,body);
const panel=(type,body)=>'<section class="q26-panel '+(type?"is-good":"is-risk")+'"><div class="q26-panel-head">'+(type?"CRITERIO PROPUESTO":"SITUACIÓN CON RIESGO")+'</div>'+body+'</section>';
const pair=(mode,risk,proposal)=>'<div class="q26-pair'+(mode==="compare"?" is-compare":"")+'">'+(mode==="explore"?'<section class="q26-panel is-good"><div class="q26-panel-head">RESULTADO DEL ESCENARIO</div>'+proposal+'</section>':(mode==="risk"||mode==="compare"?panel(false,risk):"")+(mode==="proposal"||mode==="compare"?panel(true,proposal):""))+'</div>';
const select=(items,v)=>'<div class="q26-controls"><strong>Cambia el escenario</strong><div>'+items.map((x,i)=>'<button class="q26-option'+(i===v?' is-current':'')+'" type="button" data-a="visualPick" data-v="'+i+'" aria-pressed="'+(i===v)+'">'+e(x)+'</button>').join("")+'</div></div>';
const add=(m,c,title,what,risk,decision,example,id,choices)=>{
 Object.assign(modules[m].concepts[c],{title,what,risk,decision,example});
 scenes[m+"-"+c]={kind:"workshop",variant:"audit261-"+id,title,description:example,choices,teaching:{situation:what,problem:risk,solution:decision}};
};
add(0,1,"Marca de agua y cambios tardíos",
"Una factura antigua puede corregirse después del corte. FechaFactura no sustituye a FechaModificacion para detectar novedades.",
"Filtrar por fecha comercial deja fuera cambios en documentos de períodos anteriores o procesa sin control límites de extracción.",
"Registrar watermark, manejar igualdad de límites e idempotencia, y consolidar versiones por la clave de negocio.",
"Compara qué recuperas si buscas novedades por fecha de factura o fecha de modificación.","watermark",["FechaFactura","FechaModificacion"]);
add(0,3,"Dependencias y consistencia de cortes",
"Ventas y productos se generan en tareas distintas, pero el consumidor debe recibir un conjunto con corte compatible.",
"Si productos falla y ventas se actualiza, el consumidor puede mostrar atributos antiguos junto a importes nuevos.",
"Condicionar la publicación al éxito y conciliación de cada componente; conservar el último conjunto completo si falla uno.",
"Decide si publicar el corte nuevo cuando Productos B falla y cuando se recupera.","dependency",["Productos B falla","Productos B se recupera"]);
add(1,1,"Familia histórica y vigencias",
"Un producto puede cambiar de familia y conservar ventas anteriores. La categoría histórica exige vigencias sin huecos ni superposiciones.",
"Un JOIN solo por ProductoID multiplica ventas cuando hay dos versiones, y una vigencia solapada puede asignar dos categorías a una factura.",
"Relacionar producto y fecha con un único intervalo válido, diferenciar familia actual de histórica y bloquear intervalos ambiguos.",
"Selecciona la fecha de venta para determinar la categoría vigente de P01.","history",["15 de junio","15 de julio","Solapamiento","Fecha sin cobertura"]);
add(2,1,"Fechas, números y ausencias",
"Interpretar un texto como fecha o número no equivale a darle formato. Los registros vacíos tampoco equivalen necesariamente a cero.",
"Aplicar Date() o Num() sin interpretar previamente una cadena puede producir campos nulos o resultados inesperados.",
"Usar Date#, Timestamp# y Num# para interpretar según máscara, y Date/Num para presentación; controlar rechazos.",
"Selecciona registros con tipos diferentes y revisa la conversión propuesta.","types",["Fecha de texto","Fecha y hora","Número con coma","Importe vacío","Nulo de origen","Importe inválido"]);
add(2,3,"Controles y resultado de recarga",
"Un control de calidad debe impedir publicar datos deficientes y comunicar el resultado a la tarea que orquesta consumidores.",
"Un TRACE o evitar STORE no garantiza que el planificador interprete la ejecución como fallo.",
"Ejecutar validaciones, bloquear el STORE y configurar un mecanismo probado que registre el resultado no publicable.",
"Simula datos válidos, duplicados y faltantes para determinar si puede publicarse el QVD.","checks",["Datos correctos","Cliente duplicado","Origen incompleto"]);
add(3,1,"Calcular una tabla solo cuando se necesita",
"La tabla de facturas puede esperar a que el usuario seleccione un centro, en lugar de calcular todo el detalle al abrir la hoja.",
"Sin una condición de cálculo, la tabla puede consumir recursos aunque nadie necesite verla todavía.",
"Usar la condición solo cuando tiene sentido para el análisis. Si el usuario selecciona un centro y la tabla tarda, medir su tiempo de respuesta y revisar el objeto.",
"Compara una tabla de facturas sin centro y con Bogotá seleccionado.","performance",["Sin elegir centro","Con Bogotá seleccionado"]);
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


/* Casos 01.02 y 01.04 — lectura clara del problema, decisión y consecuencia.
   Son ilustraciones sin consultas al motor: los demás laboratorios no se alteran. */
const watermarkCut="2026-12-09";
const watermarkInvoices=[
 {id:"FV-101",issued:"2026-12-02",modified:"2026-12-10",kind:"Factura antigua corregida"},
 {id:"FV-102",issued:"2026-12-10",modified:"2026-12-10",kind:"Factura nueva"}
];
const shortDecDate=value=>Number(value.slice(-2))+" dic";
const choiceButton=(value,label,selected,extra="")=>
 '<button type="button" class="q42-choice'+(selected?' is-current':'')+'" data-a="visualPick" data-v="'+value+'" aria-pressed="'+selected+'">'+e(label)+extra+'</button>';
function watermark(n){
 const usingModification=n===1;
 const pickedField=usingModification?"modified":"issued";
 const included=watermarkInvoices.filter(row=>row[pickedField]>watermarkCut);
 const rows=watermarkInvoices.map(row=>{
  const found=included.some(x=>x.id===row.id);
  return '<div class="q42-invoice '+(found?'is-included':'is-missing')+'">'+
   '<div class="q42-invoice-main"><strong>'+e(row.id)+'</strong><small>'+e(row.kind)+'</small></div>'+
   '<div class="q42-invoice-dates"><span>Fecha factura <b>'+shortDecDate(row.issued)+'</b></span>'+
    '<span>Última modificación <b>'+shortDecDate(row.modified)+'</b></span></div>'+
   '<span class="q42-invoice-status">'+(found?'✓ Recuperada':'✕ No recuperada')+'</span>'+
   '</div>';
 }).join("");
 const title=usingModification?'La carga detecta ambas novedades.':'La corrección de FV-101 se queda por fuera.';
 const explanation=usingModification
   ?'FV-101 se creó el 2 de diciembre, pero se corrigió el 10. Buscar por <strong>FechaModificacion</strong> recupera esa corrección y la nueva FV-102.'
   :'Buscar solo por <strong>FechaFactura</strong> recupera FV-102 porque nació el 10, pero omite FV-101 porque fue emitida antes del corte, aunque cambió después.';
 return '<div class="q42-exercise q42-watermark">'+
  '<div class="q42-story"><span class="q42-story-step">01 · CONTEXTO</span>'+
   '<p>El <strong>9 de diciembre</strong> terminó la última carga. El día 10, una factura antigua se corrige y otra se crea.</p></div>'+
  '<div class="q42-choice-heading"><span class="q42-story-step">02 · PRUEBA DOS CRITERIOS</span>'+
   '<strong>¿Con qué fecha buscarías los cambios posteriores al corte?</strong></div>'+
  '<div class="q42-choice-group" role="group" aria-label="Campo para identificar novedades">'+
   choiceButton(0,"Fecha de factura",!usingModification)+choiceButton(1,"Fecha de modificación",usingModification)+
  '</div>'+
  '<div class="q42-invoice-list" aria-live="polite">'+rows+'</div>'+
  '<div class="q42-verdict '+(usingModification?'is-good':'is-risk')+'" aria-live="polite">'+
   '<div class="q42-verdict-count"><strong>'+included.length+' de 2</strong><span>recuperadas</span></div>'+
   '<div><strong class="q42-verdict-title">'+title+'</strong><p>'+explanation+'</p></div>'+
  '</div>'+
  '<p class="q42-rule"><b>Qué debe quedar claro:</b> la fecha de emisión no cambia al corregir una factura. En una carga incremental se detectan modificaciones y se actualiza por <strong>IdFactura</strong>, sin duplicar documentos; también deben controlarse anulaciones y límites del corte.</p>'+
 '</div>';
}
const dependencyStates=[
 {productsOk:false,title:"NO PUBLICAR EL CORTE B",published:"El consumidor sigue con Ventas A + Productos A.",
  why:"Ventas B está lista, pero Productos B falló. No se debe combinar Ventas B con Productos A: quedarían mezclados dos cortes."},
 {productsOk:true,title:"PUBLICAR EL CORTE B",published:"El consumidor recibe Ventas B + Productos B.",
  why:"La recarga de Productos B se recuperó y ambos conjuntos B pasaron sus controles. Ahora pueden habilitarse juntos."}
];
function dependency(n){
 const d=dependencyStates[n===1?1:0];
 return '<div class="q42-exercise q42-dependency">'+
  '<div class="q42-story"><span class="q42-story-step">01 · CONTEXTO</span>'+
   '<p>La aplicación consume <strong>Ventas</strong> y <strong>Productos</strong>. El <strong>corte A</strong> es la última versión completa y validada. Ahora se prepara el <strong>corte B</strong>.</p></div>'+
  '<div class="q42-choice-heading"><span class="q42-story-step">02 · CAMBIA UNA SOLA CONDICIÓN</span>'+
   '<strong>¿Qué sucede con la recarga de Productos B?</strong></div>'+
  '<div class="q42-choice-group" role="group" aria-label="Resultado de Productos B">'+
   choiceButton(0,"Productos B falla",!d.productsOk)+choiceButton(1,"Productos B se recupera",d.productsOk)+
  '</div>'+
  '<div class="q42-flow" aria-label="Estado del corte que se pretende publicar" aria-live="polite">'+
   '<div class="q42-flow-card is-good"><span>VENTAS · CORTE B</span><strong>✓ Recarga y controles correctos</strong><small>Disponible para publicación</small></div>'+
   '<div class="q42-flow-card '+(d.productsOk?'is-good':'is-risk')+'"><span>PRODUCTOS · CORTE B</span>'+
   '<strong>'+(d.productsOk?'✓ Recarga y controles correctos':'✕ La recarga falló')+'</strong>'+
   '<small>'+(d.productsOk?'Disponible para publicación':'Solo permanece el corte A anterior')+'</small></div>'+
  '</div>'+
  '<div class="q42-verdict '+(d.productsOk?'is-good':'is-risk')+'" aria-live="polite">'+
   '<div class="q42-verdict-icon">'+(d.productsOk?'✓':'!')+'</div>'+
   '<div><strong class="q42-verdict-title">'+d.title+'</strong><p>'+d.why+'</p>'+
    '<div class="q42-published"><span>LO QUE VE EL USUARIO</span><strong>'+d.published+'</strong></div></div>'+
  '</div>'+
  '<p class="q42-rule"><b>Regla de arquitectura:</b> publica un conjunto consistente solo cuando todas sus dependencias estén listas y validadas. La orquestación debe conservar A si B falla y coordinar la activación de los QVD B; Qlik no hace atómica esa publicación por sí solo.</p>'+
 '</div>';
}
function history(n,mode){
 const date=["2026-06-15","2026-07-15","2026-07-15","2027-02-15"][n];
 const ranges=n===2?[["Leches","2026-01-01","2026-07-20"],["Bebidas","2026-07-01","2026-12-31"]]:[["Leches","2026-01-01","2026-06-30"],["Bebidas","2026-07-01","2026-12-31"]];
 const active=ranges.filter(x=>date>=x[1]&&date<=x[2]);
 return pair(mode,tab(["Producto","Familia","Desde","Hasta"],ranges.map(x=>["P01",...x]))+
 note("Si haces JOIN solo por ProductoID, una misma venta puede quedar relacionada con dos familias históricas."),
 stats([["Fecha factura",date],["Vigencias coincidentes",active.length],["Familia resultante",active.length===1?active[0][0]:active.length===0?"Sin cobertura":"Ambigua"]])+
 note(active.length===1?"La venta queda asociada a la familia que tenía el producto en esa fecha. Conserva la familia actual por separado si también la necesitas.":"Esta fecha encuentra varias vigencias o no encuentra ninguna. Corrige el maestro antes de asignar la familia histórica.") );
}
const conversions=[
 [
  "2026-12-10",
  "Date(Date#(FechaTexto,'YYYY-MM-DD'),'DD/MM/YYYY')",
  "10/12/2026",
  "Interpreta la fecha y después aplica el formato de visualización."
 ],
 [
  "2026-12-10 08:30:00",
  "Timestamp(Timestamp#(FechaTexto,'YYYY-MM-DD hh:mm:ss'),'DD/MM/YYYY hh:mm:ss')",
  "10/12/2026 08:30:00",
  "Interpreta fecha y hora sin confundirlas con una cadena de texto."
 ],
 [
  "1.234,50",
  "Num#(ValorTexto,'#.##0,00',',','.')",
  "1234,5",
  "El número se interpreta usando coma decimal y punto de miles."
 ],
 [
  "",
  "If(Len(Trim(ValorTexto))=0,Null(),Num#(ValorTexto,'#.##0,00',',','.'))",
  "Null()",
  "Un valor vacío no debe convertirse automáticamente en cero."
 ],
 [
  null,
  "If(IsNull(ValorTexto),Null(),Num#(ValorTexto,'#.##0,00',',','.'))",
  "Null()",
  "El nulo del origen conserva su significado: dato ausente."
 ],
 [
  "abc-123",
  "If(IsNull(Num#(ValorTexto,'#.##0,00',',','.')),'RECHAZAR','VALIDAR')",
  "RECHAZAR",
  "Si el importe no se interpreta, registra la fila para revisión."
 ]
];
function types(n,mode){
 const [raw,expr,result,meaning]=conversions[n];
 const label=raw===null?"(nulo)":raw===""?"(vacío)":raw;
 return pair(mode,stats([["Valor recibido",label],["Posible problema","El tipo no se interpreta automáticamente"]])+
  note("Cambiar el formato de presentación no convierte una cadena en fecha o número."),
  code("Expresión Qlik completa",expr)+stats([["Resultado esperado",result],["Interpretación",meaning]])+
  note("Utiliza los nombres de campo reales de tu modelo; comprueba las máscaras y contabiliza los valores que no se puedan interpretar."));
}
function checks(n,mode){
 const cases=[
  {name:"Datos válidos",rows:"F01,120\nF02,80\nF03,60",duplicates:0,received:3,expected:3},
  {name:"Factura duplicada",rows:"F01,120\nF02,80\nF02,60",duplicates:1,received:3,expected:3},
  {name:"Faltan facturas",rows:"F01,120\nF02,80",duplicates:0,received:2,expected:3}
 ];
 const c=cases[n],fails=c.duplicates>0||c.received!==c.expected;
 const script="FacturasPrueba:\nLOAD * INLINE [\nFacturaID,VentaNeta\n"+c.rows+"\n];\n\n"+
 "ControlClaves:\nLOAD FacturaID, Count(FacturaID) AS Repeticiones\nRESIDENT FacturasPrueba GROUP BY FacturaID;\n"+
 "Duplicados:\nLOAD FacturaID RESIDENT ControlClaves WHERE Repeticiones > 1;\n"+
 "LET vDuplicados = NoOfRows('Duplicados');\nLET vFilas = NoOfRows('FacturasPrueba');\n"+
 "LET vFilasEsperadas = 3; // Contrato del ejercicio\nDROP TABLE Duplicados, ControlClaves;\n\n"+
 "IF $(vDuplicados) > 0 OR $(vFilas) <> $(vFilasEsperadas) THEN\n"+
 "    TRACE Controles fallidos. No publicar QVD;\n"+
 "    Exit Error 'Validación no superada';\n"+
 "END IF;\n\n"+
 "STORE FacturasPrueba INTO [lib://QVD_Ejercicio/FacturasPrueba.qvd] (qvd);\n";
 const verdict='<div class="q27-decision '+(fails?'is-blocked':'is-good')+'" role="status">'+
  (fails?'Publicación bloqueada':'Datos aprobados para publicar')+'</div>';
 const result=verdict+stats([["Duplicados",String(c.duplicates)],["Filas recibidas",String(c.received)],["Filas esperadas",String(c.expected)]])+
  tab(["Comprobación","Resultado"],[["FacturaID",c.duplicates?"Hay una clave repetida":"Claves únicas"],["Conciliación",c.received===c.expected?"Coincide":"Falta una factura"],["STORE",fails?"No se ejecuta":"Puede ejecutarse"]])+
  '<details class="q27-detail"><summary>Ver script completo del escenario</summary><div class="q27-detail-body">'+
  code("Controles y publicación · Qlik Cloud",script)+
  note("El ejercicio requiere una conexión de carpeta QVD_Ejercicio. Exit Error marca el fallo en Qlik Cloud; valida el mecanismo correspondiente en tu versión de Qlik Sense on Windows. Exit Script detiene la ejecución pero no equivale a una recarga fallida.")+'</div></details>';
 return pair(mode,stats([["Escenario",c.name],["Resultado sin validación","Podría publicar un QVD incorrecto"]])+
  note("Que el script termine no demuestra que los datos sean correctos."),result);
}

function performance(n,mode){
 const selected=Number(n)===1;
 const current=selected?"Bogotá":"Ninguno";
 const result=selected?"Se calcula la tabla":"La tabla espera";
 const guidance=selected
  ?"Ahora sí se muestra el detalle. Si tarda demasiado, mide cuánto demora y revisa sus expresiones."
  :"No se calcula el detalle hasta que alguien elija un centro. Se evita trabajo innecesario al abrir la hoja.";
 const markup='<div class="q48-calc-demo">'+
  '<div class="q48-calc-context"><div><span>CENTRO SELECCIONADO</span><strong>'+e(current)+'</strong></div>'+
  '<span class="q48-calc-indicator '+(selected?'is-active':'is-paused')+'">'+(selected?'Condición cumplida':'Esperando selección')+'</span></div>'+
  '<div class="q48-calc-result"><div class="q48-calc-symbol '+(selected?'is-active':'is-paused')+'" aria-hidden="true">'+(selected?'✓':'⏸')+'</div>'+
  '<div><span>¿QUÉ HACE QLIK?</span><h4>'+e(result)+'</h4><p>'+e(guidance)+'</p></div></div>'+
  '<div class="q48-calc-teaching"><strong>Lo importante</strong><p>La condición evita calcular sin selección, pero no acelera automáticamente una tabla que sigue siendo lenta cuando se utiliza.</p></div>'+
  '<details class="q48-calc-code"><summary>Ver la condición usada en Qlik Sense</summary>'+
  code("Propiedad · condición de cálculo","=GetSelectedCount(CentroID)>0")+'</details>'+
  '</div>';
 return pair("explore","",markup);
}
const qa=[
 ["Paso","Aprobada","Completa","Aprobada","Promover"],
 ["Fallo","Diferencia $150.000","Completa","Rechazada","No promover"],
 ["Pendiente","Conciliación aprobada","Sin evidencia","Pendiente","No promover"]
];
function acceptance(n,mode){
 const d=qa[n];return pair(mode,
 stats([["Solicitud",d[0]],["Riesgo","Publicar desde DEV"]])+
 note("Que la aplicación recargue sin errores no significa que esté lista para producción. También debe pasar las pruebas funcionales y de acceso."),
 tab(["Evidencia","Resultado"],[["Conciliación",d[1]],["Prueba de permisos",d[2]],["Aprobación",d[3]]])+
 stats([["Decisión",d[4]]])+note("Antes de publicar, deja claro quién aprobó el cambio, qué se probó y cómo volver a la versión anterior si algo falla."));
}
function version(n,mode){
 const d=[
 ["Ventas netas", "Excluir anulaciones por estado", "Prueba por centro y mes", "Aprobado"],
 ["Margen", "Cambiar tratamiento de devoluciones", "Sin conciliación", "Bloqueado"],
 ["Presupuesto", "Cambiar calendario fiscal", "Validación y rollback documentados", "Aprobado con reversión"]
 ][n];
 return pair(mode,
 stats([["Cambio",d[0]],["Situación","Sin versionamiento"]])+note("Un TRACE con el número de versión no muestra qué cambió, quién lo aprobó ni qué pruebas se realizaron."),
 tab(["Entrega","Evidencia"],[["Regla modificada",d[1]],["Prueba",d[2]],["Resultado",d[3]]])+
 note("Conserva el cambio en control de versiones, su prueba, la aprobación y los pasos para revertirlo."));
}
function freshness(n,mode){
 const d=[
 ["12 dic 07:00","12 dic 06:45","12 dic","Cumple"],
 ["12 dic 07:00","10 dic 22:00","10 dic","Atrasado"],
 ["12 dic 07:00","12 dic 00:00","12 dic","Sin movimientos nuevos, verificar calendario"]
 ][n];return pair(mode,
 stats([["La app abre","Sí"],["Recarga",d[0]]])+note("El éxito de la recarga por sí solo no informa si la fuente está al día."),
 tab(["Señal","Valor"],[["Última modificación origen",d[1]],["Corte publicado",d[2]],["Diagnóstico",d[3]]])+
 note("Contrasta estas fechas con el horario de carga acordado. Un día sin ventas puede ser normal: no siempre indica un error."));
}
function responsive(n,mode){
 const device=["desktop","laptop","mobile"][n];
 const readings=[["Sep",86],["Oct",93],["Nov",100],["Dic",106]];
 const bars=readings.map(([label,value])=>'<div class="q27-trend-col"><i style="height:'+Math.round(value/110*75)+'%"></i><span>'+label+'</span></div>').join("");
 const summary='<div class="q27-preview-kpi"><small>Ventas · diciembre</small><strong>$106 M</strong></div>'+
  '<div class="q27-preview-kpi"><small>Presupuesto</small><strong>$110 M</strong></div>'+
  '<div class="q27-preview-kpi"><small>Cumplimiento</small><strong>96,4 %</strong></div>';
 const categories=[["Leches",42],["Quesos",32],["Yogures",19],["Fermentados",13]];
 const catBars=categories.map(([name,value])=>'<div class="q27-category-row"><span>'+name+'</span><div><i style="width:'+Math.round(value/42*100)+'%"></i></div><b>$'+value+' M</b></div>').join("");
 const detail='<div class="q27-preview-detail"><div class="q27-preview-subtitle">Detalle por familia</div>'+catBars+'</div>';
 const mobileDetail='<details class="q27-mobile-detail"><summary>Ver presupuesto y detalle</summary><div class="q27-mobile-extra"><strong>Presupuesto $110 M · Cumplimiento 96,4 %</strong>'+detail+'</div></details>';
 const sheet='<div class="q27-preview-sheet is-'+device+'" aria-label="Maqueta de tablero para '+["escritorio","portátil","móvil"][n]+'">'+
  '<div class="q27-preview-top"><span class="q27-qlik-emblem" aria-hidden="true">Q</span><strong>Ventas · Colanta</strong><span class="q27-preview-caption">MAQUETA</span></div>'+
  '<div class="q27-preview-filters"><span>2026</span><span>Centro: Bogotá</span><span>Mes: diciembre</span></div>'+
  '<div class="q27-preview-metrics">'+summary+'</div>'+
  '<div class="q27-preview-body"><section class="q27-preview-trend"><div class="q27-preview-subtitle">Ventas mensuales · millones COP</div><div class="q27-trend-bars">'+bars+'</div></section>'+detail+'</div>'+
  (n===2?mobileDetail:'')+'<div class="q27-preview-foot">Mismos datos · distinto orden de lectura</div></div>';
 const recommendation=note(["Escritorio: indicadores, tendencia y familias permanecen visibles en áreas diferenciadas.","Portátil: el detalle pasa debajo de la tendencia, sin perder ninguna medida.","Móvil: ventas y tendencia primero; presupuesto y detalle accesibles bajo demanda."][n]);
 const risk=note("Si todos los KPI y gráficos tienen el mismo protagonismo, cuesta identificar qué requiere atención.")+tab(["Elemento","Riesgo"],[["12 KPI","Sin jerarquía"],["5 gráficos","Compiten"],["Tabla de facturas","Detalle siempre visible"]]);
 const guide='<details class="q27-detail q29-native-guide"><summary>Cómo configurarlo dentro de Qlik Sense</summary><div class="q27-detail-body">'+
  '<ol class="q29-step-list"><li>Abre la hoja en modo edición y entra en sus propiedades.</li>'+
  '<li>En <strong>Sheet size</strong>, utiliza <strong>Responsive</strong> para que el tamaño se adapte.</li>'+
  '<li>Revisa <strong>Grid spacing</strong> y prioriza KPI y tendencia en la zona principal.</li>'+
  '<li>En <strong>Small screen layout</strong>, compara <strong>List view</strong> con <strong>Grid view</strong>. Grid view requiere una hoja responsive.</li>'+
  '<li>Prueba la hoja desde un móvil real: legibilidad, filtros, orden y acceso al detalle.</li></ol>'+
  '<p class="q29-official-help"><a href="https://help.qlik.com/en-US/cloud-services/Subsystems/Hub/Content/Sense_Hub/Sheets/changing-sheet-layout.htm" target="_blank" rel="noopener noreferrer">Documentación oficial: configurar el diseño de la hoja Qlik Cloud</a></p>'+
  '</div></details>';
 const native=window.COLANTA_QLIK_NATIVE_LABS;
 if(native){
  const trend=native.chart('summary',2,285),families=native.chart('analysis',0,285);
  const content=n===0?native.metrics()+native.row(trend,families):n===1?native.metrics()+trend+families:native.chart('summary',0,142)+trend+'<details><summary>Ver cumplimiento y detalle</summary>'+native.chart('summary',1,142)+families+'</details>';
  return pair(mode,risk,'<div style="width:100%;max-width:'+ [1280,780,370][n]+'px;margin:auto;min-width:0">'+content+'</div>'+note(['Escritorio · compara tendencia y familias.','Portátil · revisa la tendencia antes del detalle.','Móvil · despliega el detalle cuando lo necesites.'][n])+guide);
 }
 return pair(mode,risk,'<div class="q27-responsive-stage">'+sheet+'</div>'+recommendation+guide);
}

const handlers={watermark,dependency,history,types,checks,performance,acceptance,version,freshness,responsive};
function render(scene,mode,choice,helpers){
 if(!String(scene?.variant||"").startsWith("audit261-"))return base.render(scene,mode,choice,helpers);
 const n=Math.min(scene.choices.length-1,Math.max(0,Number(choice)||0)),type=scene.variant.slice(9);
 const tasks={watermark:"Modifica el corte y compara qué facturas se recuperan.",dependency:"Elige las tareas y comprueba si se puede publicar.",history:"Selecciona la fecha y detecta vigencias válidas o ambiguas.",types:"Elige un valor y revisa su interpretación.",checks:"Simula controles y comprueba el estado de publicación.",performance:"¿Cuándo debe mostrarse la tabla de facturas?",acceptance:"Selecciona una entrega y examina la decisión de promoción.",version:"Elige un cambio y comprueba su evidencia de versionamiento.",freshness:"Revisa las fechas para determinar si el corte está actualizado.",responsive:"Selecciona un dispositivo y observa cómo se reorganiza la misma hoja."};
 const compare=["watermark","history","performance"].includes(type);
 const view=compare?(["risk","proposal","compare"].includes(mode)?mode:"compare"):"explore";
 if(type==="watermark"||type==="dependency"){
  const isWatermark=type==="watermark";
  const title=isWatermark
   ?"Una factura antigua cambió. ¿La carga la recupera?"
   :"¿Publicarías ventas nuevas si Productos falla?";
  return '<section class="q26-lab q42-teach-lab qs-technical-workbench" aria-label="'+e(scene.title)+'">'+
   '<header class="q26-head q27-compact-head"><small>PRÁCTICA GUIADA</small>'+
    '<h3 id="qs-understand-heading-example">'+title+'</h3></header>'+
    (isWatermark?watermark(n):dependency(n))+'</section>';
 }
 const body=handlers[type](n,view);
 return '<section class="q26-lab qs-technical-workbench" aria-label="'+e(scene.title)+'">'+
  '<header class="q26-head q27-compact-head"><small>PRÁCTICA GUIADA</small><h3 id="qs-understand-heading-example">'+e(tasks[type]||"Explora el escenario")+'</h3></header>'+
  select(scene.choices,n)+(compare?'<div class="q26-modes" role="group" aria-label="Vista del laboratorio">'+["risk","proposal","compare"].map((v,i)=>helpers.btn("techMode",["Riesgos","Propuesta","Comparar"][i],v,view===v?"selected":"")).join("")+'</div>':'')+
  '<div class="q26-workspace">'+body+'</div></section>';
}

window.QLIK_VISUAL_LABS_V21={...base,render,version:"26.1",remediatedCases:18};
window.QLIK_REMEDIATION_V261={version:"26.1",addedCases:10};
})();