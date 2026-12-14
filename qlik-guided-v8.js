(function guidedStudio(){
"use strict";
const course=window.QLIK_LEARNING;
if(!course?.modules||course.modules.length!==6){document.body.textContent="No fue posible cargar el contenido de las prácticas.";return;}
// Auditoría editorial v28: frases de capacitación claras, sin cambiar las fórmulas ni datos.
const editorialV28={
 "1.2": {
  "what": "Una factura de noviembre puede corregirse en diciembre. Si revisas solo FechaFactura, esa corrección no aparecerá en la siguiente carga.",
  "risk": "Si la carga incremental busca por fecha de venta, puede ignorar cambios recientes en facturas antiguas.",
  "decision": "Busca las novedades por FechaModificacion, controla el último corte y actualiza cada factura sin duplicarla."
 },
 "1.4": {
  "what": "Ventas y productos se recargan por separado. El tablero debe recibir datos de un mismo corte validado.",
  "decision": "Publica solo cuando ambas tareas terminen correctamente y pasen los controles. Si alguna falla, conserva el último corte completo."
 },
 "1.5": {
  "decision": "Usa la fecha de modificación para encontrar los cambios y conserva una sola versión vigente por factura. Incluye las anulaciones y comprueba que el total coincida con el origen."
 },
 "2.1": {
  "what": "Qlik relaciona las tablas por campos que tienen el mismo nombre. Cuando eliges un producto, las demás visualizaciones muestran los datos asociados, sin tener que unir físicamente todas las tablas."
 },
 "2.2": {
  "what": "Si un producto cambia de familia en julio, sus ventas de junio deben seguir mostrando la familia que tenía en junio.",
  "risk": "Un JOIN solo por ProductoID puede asignar dos familias históricas a una venta y duplicar su importe.",
  "decision": "Relaciona producto y fecha con las vigencias del maestro. Comprueba que cada venta encuentre exactamente una familia."
 },
 "2.4": {
  "risk": "Si ventas y devoluciones comparten varios campos, Qlik puede crear asociaciones que no buscas. Un JOIN puede multiplicar filas si no respeta el detalle de cada hecho.",
  "decision": "Mantén ventas y devoluciones separadas. Si usas una tabla de enlace, construye una clave estable y comprueba que las cifras no cambien."
 },
 "2.6": {
  "what": "Si un valor aparece excluido después de filtrar, no significa que se haya borrado. Qlik está mostrando qué datos se relacionan con tu selección.",
  "decision": "Antes de sospechar que faltan datos, revisa qué combinaciones existen y cómo están relacionadas las tablas."
 },
 "3.1": {
  "what": "Separar el script en archivos QVS facilita reutilizar conexiones, transformaciones y controles sin copiar el mismo código en cada aplicación.",
  "risk": "Cuando rutas, conexiones y reglas quedan en un solo archivo, cambiar de ambiente exige tocar código de negocio.",
  "decision": "Crea un archivo QVS por responsabilidad y usa Must_Include en el script principal. Mantén conexiones y rutas configurables por ambiente."
 },
 "3.2": {
  "what": "Una fecha guardada como texto no se convierte en fecha simplemente cambiando el formato. Con los números pasa lo mismo, y un valor vacío no siempre equivale a cero.",
  "decision": "Primero interpreta el valor con Date#, Timestamp# o Num#. Después aplica el formato de presentación y revisa los registros que no se pudieron convertir."
 },
 "3.3": {
  "what": "No siempre necesitas un JOIN. Según el caso, puedes unir tablas, buscar un atributo, limitar registros o relacionar una fecha con un período de vigencia.",
  "risk": "Usar JOIN para todo puede duplicar importes, perder registros o asignar costos que no correspondían a la fecha de la venta.",
  "decision": "Primero define qué debe pasar con las filas y las claves. Después elige entre JOIN, KEEP, Mapping o IntervalMatch.",
  "example": "Compara cuatro casos y revisa cómo cambia la relación entre los datos."
 },
 "3.4": {
  "what": "Una recarga puede terminar sin errores y aun así producir datos incorrectos. Los controles deben decidir si el QVD está listo para publicarse.",
  "decision": "Comprueba registros, claves e importes antes del STORE. Si un control falla, evita la publicación y confirma cómo recibe ese estado el planificador."
 },
 "3.6": {
  "what": "Preceding LOAD y RESIDENT permiten transformar datos, pero trabajan de forma distinta: uno encadena cargas y el otro parte de una tabla que ya está en memoria.",
  "decision": "Compara ambos scripts con los mismos datos. Usa RESIDENT cuando necesites trabajar con una tabla intermedia u ordenar registros."
 },
 "4.2": {
  "what": "Una condición de cálculo evita mostrar un objeto antes de que exista el contexto necesario. Pero si la expresión es lenta, seguirá siéndolo cuando se cumpla esa condición."
 },
 "4.3": {
  "what": "Un campo con millones de valores distintos o con más precisión de la necesaria puede aumentar el tamaño del modelo. Revisa si todo ese detalle se usa realmente.",
  "decision": "Revisa cuántos valores diferentes hay, qué precisión necesitas y qué campos no se utilizan. Mide la memoria antes y después de cambiar el modelo."
 },
 "4.5": {
  "decision": "Comprueba cuánto cuesta calcular la medida en el objeto y cuánto costaría prepararla en la carga. Si la regla cambia con las selecciones, no la precalcules como si fuera fija."
 },
 "5.1": {
  "what": "Con nombres y carpetas consistentes, otro desarrollador puede entender el proyecto sin tener que adivinar qué hace cada archivo QVS o cada tabla.",
  "decision": "Define cómo se nombran tablas, campos, conexiones y variables. Usa esa misma convención en todos los ambientes y deja evidencia de los cambios."
 },
 "5.3": {
  "what": "Que una recarga termine bien no basta para publicar una aplicación. También hay que comprobar los datos, los permisos y las pruebas funcionales."
 },
 "5.4": {
  "what": "Cuando cambias una regla de negocio, necesitas saber qué cambió, qué pruebas se hicieron, quién lo aprobó y cómo volver a la versión anterior.",
  "decision": "Guarda el cambio en control de versiones, adjunta las pruebas y define cómo revertirlo antes de publicarlo."
 },
 "5.5": {
  "what": "Dar acceso a una aplicación no significa que cada persona vea solo las filas autorizadas. Para restringir datos por usuario, Qlik dispone de Section Access, que exige pruebas con identidades reales.",
  "decision": "Separa los permisos para abrir la app de la reducción de datos por fila. Prueba Section Access con cada perfil autorizado, según uses Qlik Cloud o Qlik Sense on Windows."
 },
 "5.6": {
  "what": "Una recarga reciente no garantiza que los datos del ERP también sean recientes. Puede que la app haya leído un archivo desactualizado.",
  "decision": "Revisa la hora de la recarga, la última actualización del origen, el corte publicado y el horario acordado. Así puedes distinguir un atraso de un día sin movimientos."
 },
 "6.4": {
  "what": "La misma hoja no tiene por qué mostrar todo al mismo tiempo en escritorio y móvil. Lo importante es que la información principal siempre sea fácil de encontrar."
 },
 "6.6": {
  "what": "Para comparar las ventas de dos meses, primero hay que saber qué períodos y filtros se aplican a cada cifra. Este ejercicio se centra en esa comparación, no en revisar facturas una por una.",
  "risk": "Si los KPI usan meses distintos sin indicarlo, una variación puede parecer buena aunque la comparación sea incorrecta.",
  "decision": "Indica el año y el mes de cada medida, calcula el cambio y compara con el presupuesto para decidir dónde investigar."
 }
};
for(const [id,changes] of Object.entries(editorialV28)){
 const [moduleIndex,conceptIndex]=id.split('.').map(x=>Number(x)-1);
 const entry=course.modules[moduleIndex]?.concepts?.[conceptIndex];
 if(entry)Object.assign(entry,changes);
}
// Remediación de ejemplos heredados v29: contenido y acción deben coincidir.
// Ejemplo reducido 01.05: en 12 líneas se muestra la sustitución por clave.
// El QVD Novedades.qvd ya fue generado por FechaModificacion en el paso anterior.
{
 const c=course.modules[0].concepts[4];
 Object.assign(c,{
  what:"Una carga incremental trae las facturas nuevas o modificadas desde el corte y conserva del histórico solo las que no cambiaron.",
  risk:"Si las novedades se anexan sin revisar la clave, una factura corregida queda duplicada y las ventas dejan de conciliar.",
  decision:"Cargar las novedades primero; después añadir únicamente las facturas antiguas cuya clave no llegó en el delta. Validar el resultado antes de publicar.",
  example:"El QVD tenía FV-104 ($120.000) y FV-105 ($90.000). El delta trae FV-104 corregida ($125.000) y FV-106 nueva ($80.000). El resultado correcto son tres facturas por $295.000.",
  before:[
   "// QVD anterior: FV-104=$120.000; FV-105=$90.000.",
   "Facturas:",
   "LOAD FacturaID, VentaNeta",
   "FROM [lib://QVD/Facturas.qvd] (qvd);",
   "",
   "// Delta: FV-104 corregida y FV-106 nueva.",
   "CONCATENATE (Facturas)",
   "LOAD FacturaID, VentaNeta",
   "FROM [lib://QVD/Novedades.qvd] (qvd);",
   "// Error: FV-104 aparece dos veces."
  ].join("\n"),
  after:[
   "// Novedades.qvd viene del corte por FechaModificacion.",
   "Facturas:",
   "LOAD FacturaID, VentaNeta",
   "FROM [lib://QVD/Novedades.qvd] (qvd);",
   "",
   "// Del histórico, traer solo facturas SIN cambios.",
   "CONCATENATE (Facturas)",
   "LOAD FacturaID, VentaNeta",
   "FROM [lib://QVD/Facturas.qvd] (qvd)",
   "WHERE NOT Exists(FacturaID);",
   "",
   "// Validar claves y totales antes del STORE.",
   "STORE Facturas INTO [lib://QVD/FacturasActualizadas.qvd] (qvd);"
  ].join("\n"),
  codeRisk:"El append agrega FV-104 corregida sin retirar la antigua: quedan cuatro filas y $415.000 en lugar de tres facturas vigentes.",
  techWhy:"Novedades.qvd aporta FV-104 corregida y FV-106 nueva. WHERE NOT Exists(FacturaID) conserva únicamente FV-105 del QVD previo. Así quedan tres claves y $295.000; la lectura histórica con WHERE es estándar, no optimizada.",
  codeRiskLine:7,
  codeFixLine:10,
  validation:"Comprobar tres FacturaID únicos (FV-104=$125.000, FV-105=$90.000, FV-106=$80.000), total $295.000 y controles antes de publicar. Este patrón simple cubre altas y actualizaciones; las anulaciones y borrados requieren tratamiento adicional."
 });
}
course.modules[5].concepts[1].after="// Primero configura los estados alternos Grupo_A y Grupo_B.\n// Asigna a cada filtro de centro su propio estado.\n// KPI del Grupo A:\n=Sum({Grupo_A} VentaNeta)\n\n// KPI del Grupo B:\n=Sum({Grupo_B} VentaNeta)\n\n// Alternativa dependiente de la selección global ($):\n=Sum({$} VentaNeta)\n// No sirve para comparar grupos que deben ser independientes.\n\n// En Qlik verifica el estado asignado a los objetos,\n// los filtros y la expresión de cada medida.";
course.modules[5].concepts[1].validation="Comprobar que seleccionar Centro en Grupo_A no modifica el valor de la medida Grupo_B y viceversa.";
course.modules[1].concepts[4].after="// Conservar la granularidad de cada hecho.\nVentasRaw:\nLOAD FacturaID,CentroID,MesNum,VentaNeta\nFROM [lib://QVD/Ventas.qvd] (qvd);\nFactVentas:\nNoConcatenate LOAD FacturaID,VentaNeta,\n    Hash128(CentroID,MesNum) AS %CentroMes\nRESIDENT VentasRaw;\nDimCentroMes:\nLOAD DISTINCT CentroID,MesNum,\n    Hash128(CentroID,MesNum) AS %CentroMes\nRESIDENT VentasRaw;\nDROP TABLE VentasRaw;\n\nPresupuestoRaw:\nLOAD CentroID,MesNum,Presupuesto\nFROM [lib://QVD/Presupuesto.qvd] (qvd);\nFactPresupuesto:\nNoConcatenate LOAD\n    Hash128(CentroID,MesNum) AS %CentroMes,\n    Presupuesto\nRESIDENT PresupuestoRaw;\nDROP TABLE PresupuestoRaw;\n// Comprobar que FactPresupuesto tenga una fila por %CentroMes.\n// No unir presupuesto físicamente a cada transacción.";
course.modules[2].concepts[2].after="// Datos preparados: facturas y dos vigencias de P01.\nFacturas:\nLOAD FacturaID,ProductoID,\n     Date(Date#(FechaTexto,'YYYY-MM-DD')) AS FechaFactura\nINLINE [\nFacturaID,ProductoID,FechaTexto\nFV-101,P01,2026-06-15\nFV-102,P01,2026-07-15\n];\nCostosHistoricos:\nLOAD ProductoID,\n     Date(Date#(Inicio,'YYYY-MM-DD')) AS VigDesde,\n     Date(Date#(Fin,'YYYY-MM-DD')) AS VigHasta,\n     Costo\nINLINE [\nProductoID,Inicio,Fin,Costo\nP01,2026-01-01,2026-06-30,48\nP01,2026-07-01,2026-12-31,53\n];\n\n// 1. Relacionar fecha con intervalo y producto.\nVigenciasPorFactura:\nIntervalMatch (FechaFactura,ProductoID)\nLOAD VigDesde,VigHasta,ProductoID\nRESIDENT CostosHistoricos;\n\n// 2. Asociar el costo a la vigencia encontrada.\nLEFT JOIN (VigenciasPorFactura)\nLOAD ProductoID,VigDesde,VigHasta,Costo\nRESIDENT CostosHistoricos;\n\n// 3. Buscar solapes para el mismo producto y fecha.\nControlVigencias:\nLOAD FechaFactura,ProductoID,Count(*) AS Coincidencias\nRESIDENT VigenciasPorFactura\nGROUP BY FechaFactura,ProductoID;\nSolapes:\nLOAD FechaFactura,ProductoID\nRESIDENT ControlVigencias WHERE Coincidencias>1;\nLET vSolapes = NoOfRows('Solapes');\nDROP TABLE ControlVigencias,Solapes;\n\n// 4. Vincular el costo a cada factura y verificar cobertura.\nLET vAntes = NoOfRows('Facturas');\nLEFT JOIN (Facturas)\nLOAD FechaFactura,ProductoID,Costo\nRESIDENT VigenciasPorFactura;\nLET vDespues = NoOfRows('Facturas');\nSinCosto:\nLOAD FacturaID RESIDENT Facturas WHERE IsNull(Costo);\nLET vSinCosto = NoOfRows('SinCosto');\nDROP TABLE SinCosto,VigenciasPorFactura,CostosHistoricos;\n\nIF $(vSolapes)>0 OR $(vSinCosto)>0 OR $(vAntes)<>$(vDespues) THEN\n    Exit Error 'Vigencias inconsistentes: revisar costos';\nEND IF;\n// FV-101: costo 48; FV-102: costo 53.";
course.modules[2].concepts[2].validation='Asegura una sola vigencia por factura y verifica que el COSTO se incorpore antes de publicar; rechaza huecos y solapes.';


const names=["Arquitectura","Modelo asociativo","Scripts de carga","Rendimiento","Estándares","Visualización"];
const icons=["database","network","terminal","gauge","shield","chart"];
const caseInfo=[
{head:"Tres aplicaciones consultan el mismo ERP",short:"La misma información, tres resultados",intro:"Ventas, margen y distribución extraen productos y facturas por separado. Cada equipo transforma los datos con reglas distintas. ¿Cómo evitarlo sin perder trazabilidad?",decision:"Centralizar la extracción y publicar conjuntos QVD reutilizables, con responsables y validaciones.",risk:"Extracciones repetidas, reglas divergentes y dificultad para rastrear el origen de una cifra.",success:"Una sola extracción, una regla compartida de ventas netas y aplicaciones que leen los mismos datos preparados.",core:0},
{head:"El presupuesto creció sin vender más",short:"Una relación alteró el cumplimiento",intro:"Las ventas suman $5.000.000. El presupuesto aprobado es $6.500.000, pero el dashboard muestra $10.500.000. El problema está en cómo se combinan hechos de distinta granularidad.",decision:"Conservar hechos por su granularidad y construir asociaciones intencionales, sin replicar el presupuesto por factura.",risk:"El JOIN replica importes del presupuesto cuando existen varias facturas del mismo producto.",success:"Ventas $5.000.000, presupuesto $6.500.000 y cumplimiento 76,92 %.",core:4},
{head:"La recarga terminó, pero los datos siguen mal",short:"Una carga incremental incompleta",intro:"Una factura fue anulada, otra corrigió su importe y llegó una nueva. El proceso agregó filas sin reconciliar los cambios: el total dejó de representar los registros vigentes.",decision:"Controlar inserciones, actualizaciones, anulaciones y conciliación; instrumentar el proceso con evidencias.",risk:"Un INSERT sin control conserva registros anulados y versiones anteriores.",success:"Dos facturas vigentes: F002 $125.000 y F003 $90.000. Total $215.000.",core:0},
{head:"La aplicación es lenta. Pero, ¿en dónde?",short:"Tres síntomas, tres mediciones",intro:"La recarga tarda, la memoria sube y un gráfico responde lentamente. Reducir campos sin medir la causa puede mejorar un síntoma y no otro.",decision:"Establecer medidas separadas y una línea base comparable para recarga, memoria y objetos.",risk:"Confundir tamaño de archivo, memoria y latencia genera conclusiones sin evidencia.",success:"Diagnóstico medible y comparable; sin atribuir mejoras que no se han medido.",core:0},
{head:"Dos desarrolladores, dos ventas netas",short:"Falta una definición certificada",intro:"Una hoja usa venta bruta y otra descuenta ajustes. Ambas se llaman «Ventas netas». Nadie sabe cuál cifra representa la regla comercial vigente.",decision:"Certificar las métricas, asignar propietarios, controlar cambios y probar resultados y permisos.",risk:"KPIs inconsistentes y publicaciones imposibles de auditar o mantener.",success:"Métrica maestra, responsable, controles de calidad y evidencias de publicación.",core:1},
{head:"¿Qué centro está más lejos de su meta?",short:"Ventas y presupuesto · Jul – Dic 2026",intro:"El cumplimiento global resume los cuatro centros. Compara las barras de ventas y presupuesto. ¿El centro con menos ventas tiene también la mayor brecha en pesos?",decision:"Priorizar contexto, comparación y detalle; permitir encontrar una desviación sin instrucciones.",risk:"Gráficos redundantes, escalas confusas y selecciones cuyo contexto no es visible.",success:"Un tablero claro: contexto visible, desviaciones comparables y detalle para actuar.",core:0}
];
const stopLabels=["Detectar","Comprender","Verificar"];
const money=n=>"$"+new Intl.NumberFormat("es-CO",{maximumFractionDigits:0}).format(n);
const shortMoney=n=>"$"+(n/1e6).toFixed(1).replace(".",",")+" M";
const percent=n=>(n*100).toFixed(1).replace(".",",")+" %";
const escapeHtml=v=>String(v??"").replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
const btn=(act,text,val="",cl="")=>{const pressed=act==="techMode"?String(state.techMode===val):act==="concept"?String(state.selectedConcept===Number(val)):null;return `<button type="button" data-a="${act}" data-v="${escapeHtml(val)}" class="${cl}"${pressed===null?"":` aria-pressed="${pressed}"`}>${text}</button>`;};
const surfaces=["Norte","Antioquia","Occidente","Costa"];
const groups=["Leches","Quesos","Yogures","Fermentados"];
const products=[["Leche entera",0],["Queso campesino",1],["Yogur natural",2],["Kumis",3],["Leche deslactosada",0],["Queso doble crema",1],["Yogur griego",2],["Bebida fermentada",3]];
const sales=[];
for(let region=0;region<4;region++)for(let month=1;month<=6;month++)for(let p=0;p<8;p++){
 const value=1250000+(region*191000)+(p*71000)+(month*97000)+((region+p+month)%5)*13000;
 const budget=Math.round(value*(region===2?1.25:region===1?1.12:region===3?1.17:1.09));
 sales.push({region,month,product:p,family:products[p][1],value,budget});
}
const defaultState=()=>({
 home:true,adminView:false,unit:0,step:0,flowVersion:3,completed:[false,false,false,false,false,false],
 edits:{arch:"direct",model:"join",script:{replace:false,delete:false,validate:false},perf:{reload:false,memory:false,object:false},gov:{owner:false,metric:false,test:false,access:false},ux:"clutter",region:"Todos",family:"Todas"},
 quality:Array.from({length:6},()=>({choice:"",ran:false})),
 library:false,selectedConcept:0,code:"before",error:"",journey:false,visualChoices:{}
});
const storageUser=String(window.ColantaCurrentUser?.username||"invitado").toUpperCase().replace(/[^A-Z0-9_.-]/g,"");
const storageKey="colanta-guided-v10-"+storageUser;
try {
 for(let i=localStorage.length-1;i>=0;i--){
  const oldKey=localStorage.key(i);
  if(oldKey&&oldKey.startsWith("colanta-guided-")&&oldKey.endsWith("-"+storageUser)&&oldKey!==storageKey)localStorage.removeItem(oldKey);
 }
}catch(e){}
let state=defaultState();
let conceptChanged=false;
try{
 const x=JSON.parse(localStorage.getItem(storageKey)||"null");
 if(x&&Array.isArray(x.completed)&&x.completed.length===6&&x.edits){
   state={...state,...x,completed:x.completed.map(Boolean),
     edits:{...state.edits,...x.edits,script:{...state.edits.script,...x.edits.script},perf:{...state.edits.perf,...x.edits.perf},gov:{...state.edits.gov,...x.edits.gov}},
     quality:Array.from({length:6},(_,i)=>({choice:typeof x.quality?.[i]?.choice==="string"?x.quality[i].choice:"",ran:!!x.quality?.[i]?.ran}))};
   state.unit=Math.max(0,Math.min(5,+state.unit||0));
   // Convert saved four-step routes without repeating the conversion on future visits.
   if(x.flowVersion!==3)state.step=(Number(x.step)>=3?2:Math.min(1,Number(x.step)||0));
   state.step=Math.max(0,Math.min(2,+state.step||0));
   state.flowVersion=3;
 }
}catch(e){}
const store=()=>{try{localStorage.setItem(storageKey,JSON.stringify(state));}catch(e){}};
const adminAccess=window.ColantaCurrentUser?.role==="admin";
const summaryForAccess=()=>window.ColantaEvaluation?.saved()||[];
const wasAssessed=i=>Number(summaryForAccess()[i]?.attempts||0)>0;
const passedAssessment=i=>Boolean(summaryForAccess()[i]?.passed);
const canOpenModule=index=>adminAccess||Array.from({length:index},(_,i)=>i).every(wasAssessed);
const done=()=>Array.from({length:6},(_,i)=>i).filter(wasAssessed).length;
const nextPending=()=>Math.max(0,Array.from({length:6},(_,i)=>i).findIndex(i=>!wasAssessed(i)));
const current=()=>caseInfo[state.unit];
const unit=()=>course.modules[state.unit];
function icon(key,size=20){
 const p={
 database:'<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 2 16 2 16 0V5M4 12c0 3 16 3 16 0"/>',
 network:'<rect x="2" y="3" width="8" height="6" rx="1"/><rect x="14" y="15" width="8" height="6" rx="1"/><rect x="2" y="15" width="8" height="6" rx="1"/><path d="M6 9v6M6 12h12v3"/>',
 terminal:'<rect x="2" y="3" width="20" height="18" rx="2"/><path d="m6 8 4 4-4 4M12 16h5"/>',
 gauge:'<path d="M5 17a9 9 0 1 1 14 0M12 13l5-5M8 19h8"/>',
 shield:'<path d="M12 22s8-3.3 8-10V5l-8-3-8 3v7c0 6.7 8 10 8 10Z"/><path d="m9 12 2 2 4-5"/>',
 chart:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7 16v-3m5 3V8m5 8v-5"/>',
 arrow:'<path d="M5 12h14m-6-6 6 6-6 6"/>',
 back:'<path d="M19 12H5m6 6-6-6 6-6"/>',
 check:'<path d="m4 12 5 5L20 6"/>',
 wrench:'<path d="M14 6a5 5 0 0 0 6 6l-9 9-7-7 9-9a5 5 0 0 0 6 6"/>',
 info:'<circle cx="12" cy="12" r="10"/><path d="M12 11v6M12 7h.01"/>',
 search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
 book:'<path d="M4 3h16v18H4a3 3 0 0 1 0-6h16M4 3v12"/>',
 file:'<path d="M5 3h10l4 4v14H5zM15 3v5h4M8 13h8m-8 4h6"/>',
 link:'<path d="M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-2 2M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l2-2"/>',
 lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
 close:'<path d="m5 5 14 14M19 5 5 19"/>',
 layers:'<path d="m12 2 10 6-10 6L2 8l10-6Zm-10 11 10 6 10-6m-20 5 10 6 10-6"/>'
 };
 return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p[key]||p.info}</svg>`;
}
const root=`<div class="qs-app">
 <aside class="qs-side" aria-label="Recorrido de aprendizaje">
  <div class="qs-brand"><div class="qs-brand-logo"><img src="assets/colanta-logo.svg" alt="Colanta"></div><div><strong>Qlik Studio</strong><span>BUENAS PRÁCTICAS</span></div></div>
  <div class="qs-side-title">EL RECORRIDO</div>
  <nav class="qs-modules" id="qs-modules"></nav>
  ${adminAccess?`<div class="qa35-side-admin"><span>ADMINISTRACIÓN</span><button type="button" class="qs-nav qa35-nav-admin" data-a="adminOverview" aria-label="Abrir seguimiento de participantes"><span class="qs-nav-index">${icon("chart",17)}</span><span class="qs-nav-label"><b>Seguimiento</b><small>Calificaciones y avance</small></span></button></div>`:""}
  <div class="qs-side-bottom"><div class="qs-side-progress" id="qs-side-progress"></div><div class="qs-side-meter"><i id="qs-side-meter"></i></div><div class="qs-side-powered" aria-label="Powered by GPStrategy by Mercanza"><span>Powered by</span><img src="assets/gpstrategy-logo.svg" width="140" height="33" alt="GPStrategy by Mercanza"></div></div>
 </aside>
 <div class="qs-main">
  <header class="qs-top"><div class="qs-breadcrumb"><span>COLANTA</span><b>/</b><strong id="qs-breadcrumb">Visión general</strong></div><div class="qs-top-right"><span class="qs-mock-tag"><i></i> ANÁLISIS COMERCIAL</span><button type="button" class="qs-top-home" data-a="home">Vista general</button></div></header>
  <div id="qs-frame" class="qs-frame"></div>
 </div>
 </div>`;
// Preserve the animated preparation screen until authentication and curriculum initialization finish.
const preparationScreen=document.querySelector('.ce-preload');
if(preparationScreen){
 document.body.insertAdjacentHTML('beforeend',root);
 const stagedApp=document.body.querySelector('.qs-app');
 if(stagedApp)stagedApp.style.display='none';
}else document.body.innerHTML=root;
function sidebar(){
 const nav=document.getElementById("qs-modules");
 nav.innerHTML=names.map((n,i)=>{
  const locked=!canOpenModule(i),assessed=wasAssessed(i),passed=passedAssessment(i);
  const status=locked?"Bloqueado · evalúa el anterior":passed?"Evaluación aprobada":assessed?"Evaluación presentada":i===state.unit&&!state.home?"En desarrollo":"Disponible";
  const caption=locked?`Módulo ${i+1} bloqueado. Presenta la evaluación del módulo anterior.`:`Ir al módulo ${i+1}: ${n}`;
  return `<button type="button" class="qs-nav ${!state.home&&state.unit===i?"is-active":""} ${locked?"is-locked":""}" data-a="jump" data-v="${i}" ${locked?"disabled aria-disabled=\"true\"":""} aria-label="${escapeHtml(caption)}" ${!locked&&!state.home&&state.unit===i?'aria-current="step"':""}><span class="qs-nav-index">${locked?icon("lock",15):assessed?icon("check",16):String(i+1).padStart(2,"0")}</span><span class="qs-nav-label"><b>${n}</b><small>${status}</small></span></button>`;
 }).join("");
 document.getElementById("qs-side-progress").innerHTML=`<span>MÓDULOS EVALUADOS</span><strong>${done()}/6</strong>`;
 document.getElementById("qs-side-meter").style.width=(done()/6*100)+"%";
 document.getElementById("qs-breadcrumb").textContent=adminAccess&&state.adminView?"Seguimiento":state.home?"Visión general":state.journey?"Resultado":names[state.unit];
 const adminNav=document.querySelector(".qa35-nav-admin");
 if(adminNav){adminNav.classList.toggle("is-active",Boolean(state.adminView));adminNav.setAttribute("aria-current",state.adminView?"page":"false");}
}
function metric(label,val,sub="",className=""){return `<div class="qs-metric ${className}"><small>${label}</small><strong>${val}</strong>${sub?`<span>${sub}</span>`:""}</div>`;}
function flow(nodes,variant=""){
return `<div class="qs-flow ${variant}">${nodes.map((node,i)=>`<div class="qs-flow-node"><small>${String(i+1).padStart(2,"0")}</small><strong>${escapeHtml(node[0])}</strong><span>${escapeHtml(node[1])}</span></div>${i<nodes.length-1?`<div class="qs-flow-arrow">${icon("arrow",20)}</div>`:""}`).join("")}</div>`;
}
function salesDataset(){
 return sales.filter(r=>(state.edits.region==="Todos"||surfaces[r.region]===state.edits.region)&&(state.edits.family==="Todas"||groups[r.family]===state.edits.family));
}
function dashboard(guided=false,overview=false){
 if(window.COLANTA_QLIK_NATIVE_LABS)return window.COLANTA_QLIK_NATIVE_LABS.dashboard(guided);
 const all=salesDataset();
 const sum=all.reduce((t,r)=>({value:t.value+r.value,budget:t.budget+r.budget}),{value:0,budget:0});
 const byRegion=surfaces.map((name,i)=>{
 const rows=all.filter(r=>r.region===i);const revenue=rows.reduce((a,r)=>a+r.value,0);const budget=rows.reduce((a,r)=>a+r.budget,0);
 return {name,revenue,budget,ratio:budget?revenue/budget:0};
 }).filter(r=>r.budget>0).sort((a,b)=>a.ratio-b.ratio);
 const maxBudget=Math.max(1,...byRegion.map(r=>r.budget));
 const selectors=`<div class="qs-chips"><span>REGIÓN</span>${["Todos",...surfaces].map(x=>btn("region",escapeHtml(x),x,x===state.edits.region?"chosen":"")).join("")}</div><div class="qs-chips"><span>FAMILIA</span>${["Todas",...groups].map(x=>btn("family",escapeHtml(x),x,x===state.edits.family?"chosen":"")).join("")}</div>`;
 const kpis=guided?`<div class="qs-dashboard-kpis">${metric("VENTAS · ENE–JUN",shortMoney(sum.value),"COP · enero–junio")}${metric("PRESUPUESTO",shortMoney(sum.budget),"Mismo universo de selección")}${metric("CUMPLIMIENTO",sum.budget?percent(sum.value/sum.budget):"—","Ventas / presupuesto")}</div>`:`<div class="qs-clutter-grid">${["Ventas","Total","Facturación","Meta","Valor","Cumpl.","Importe","Registros","Var.","Vol.","Margen","General"].map((x,i)=>`<div><small>${x}</small><strong>${i%3===0?shortMoney(sum.value):i%3===1?shortMoney(sum.budget):percent(sum.budget?sum.value/sum.budget:0)}</strong></div>`).join("")}</div>`;
 const bars=`<div class="qs-dashboard-bars"><div class="qs-bars-heading"><b>${guided?"¿Dónde se concentra la desviación?":"Comparativo regional"}</b><small>${guided?"Ordenado por cumplimiento ascendente":"Enero–junio · COP"}</small></div>${byRegion.map(r=>`<div class="qs-bar-row"><span>${r.name}</span><div class="qs-bar-track"><i style="width:${Math.max(2,r.revenue/maxBudget*100)}%"></i></div><strong>${guided?percent(r.ratio):shortMoney(r.revenue)}</strong></div>`).join("")}</div>`;
 return `<div class="qs-dashboard ${guided?"qs-dashboard-good":"qs-dashboard-bad"}"><div class="qs-dashboard-title"><div><span class="qs-kicker">EXPLORADOR COMERCIAL · VENTAS</span><h3>${guided?"Cumplimiento presupuestal por región":"Ventas Dashboard 1"}</h3>${guided?"<p>Enero–junio de 2026 · importes en COP</p>":""}</div><span class="qs-dash-state">${guided?"ANÁLISIS GUIADO":"PANTALLA ACTUAL"}</span></div>
 <div class="qs-dashboard-selector">${selectors}</div>${kpis}${bars}${guided&&byRegion.length?`<div class="qs-answer-row"><span>MENOR CUMPLIMIENTO EN LA SELECCIÓN ACTUAL</span><strong>${byRegion[0].name} · ${percent(byRegion[0].ratio)}</strong></div>`:""}</div>`;
}
function visualFor(unitIndex,good=false){
 if(unitIndex===0)return `<div class="qs-visual"><div class="qs-visual-top"><span>MAPA DE DEPENDENCIAS</span><b>${good?"ARQUITECTURA PROPUESTA":"SITUACIÓN ACTUAL"}</b></div>${flow(good?[["ERP","1 extracción"],["QVD","Datos reutilizables"],["Modelo","Reglas únicas"],["Apps","3 consumidores"]]:[["ERP","3 conexiones"],["Consultas","Duplicadas"],["Reglas","Dispersas"],["Apps","Cifras distintas"]],good?"is-good":"is-bad")}<div class="qs-visual-bottom">${good?"Las reglas compartidas se mantienen fuera de los dashboards; cada capa puede auditarse.":"Tres consultas al ERP, tres definiciones del mismo producto y sincronización difícil."}</div></div>`;
 if(unitIndex===1){
 const wrong=!good;
 return `<div class="qs-visual qs-finance"><div class="qs-visual-top"><span>CONTROL DE TOTALES · NORTE / ENERO</span><b>${wrong?"PRESUPUESTO INFLADO":"RELACIÓN CONCILIADA"}</b></div>
 <div class="qs-budget-grid">${metric("VENTAS",money(5000000),"3 facturas")}${metric("PRESUPUESTO",money(wrong?10500000:6500000),wrong?"P01 duplicado por JOIN":"Grano producto/mes","qs-tinted")}${metric("CUMPLIMIENTO",((5000000/(wrong?10500000:6500000)*100).toFixed(2).replace(".",",")+" %"),wrong?"Indicador incorrecto":"Resultado válido")}</div><div class="qs-budget-evidence"><div><span>FACTURAS</span><code>F001 → P01 · $2 M</code><code>F002 → P01 · $1 M</code><code>F003 → P02 · $2 M</code></div><div><span>PRESUPUESTOS</span><code>P01 → $4 M</code><code>P02 → $2,5 M</code><code>${wrong?"JOIN: P01 se repite 2 veces":"TOTAL: P01 + P02 = $6,5 M"}</code></div></div></div>`;
 }
 if(unitIndex===2){
 return `<div class="qs-visual"><div class="qs-visual-top"><span>LIBRO DE FACTURAS · CAMBIOS PENDIENTES</span><b>${good?"ESTADO VIGENTE":"CARGA SOLO POR ANEXO"}</b></div>
 <table class="qs-transaction"><thead><tr><th>FACTURA</th><th>EVENTO</th><th>ESTADO</th><th>IMPORTE</th></tr></thead><tbody>
 ${[["F001","Anulación",good?"Excluida":"Conservada",good?"—":"$220.000"],["F002","Corrección",good?"Actualizada":"Versión antigua",good?"$125.000":"$120.000"],["F003","Alta","Vigente","$90.000"]].map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td></tr>`).join("")}</tbody></table><div class="qs-total"><span>TOTAL DE FACTURAS VIGENTES</span><strong>${good?"$215.000":"$430.000"}</strong></div></div>`;
 }
 if(unitIndex===3)return `<div class="qs-visual"><div class="qs-visual-top"><span>OBSERVACIÓN DEL SISTEMA</span><b>${good?"PROTOCOLO DE MEDICIÓN":"SÍNTOMAS SIN DIAGNÓSTICO"}</b></div>
 ${good?`<div class="qs-perf-measures">${[["Recarga del modelo","Duración por etapa · origen/QVD/modelo"],["Memoria del motor","Huella del modelo y cardinalidad"],["Latencia de objeto","Tiempo de respuesta con selecciones iguales"]].map(([name,label])=>`<div><strong>${name}</strong><span>${label}</span><b>—</b></div>`).join("")}</div>`:`<div class="qs-perf-bars">${[["Recarga del modelo",82,"Carga lenta"],["Memoria del motor",67,"Uso elevado"],["Latencia de objeto",93,"Gráfico lento"]].map(([name,v,label])=>`<div><span>${name}</span><div><i style="width:${v}%"></i></div><small>${label}</small></div>`).join("")}</div>`}
 <div class="qs-visual-bottom">${good?"Aún no hay cifras medidas. Registra las líneas base reales y compara bajo las mismas condiciones.":"Las barras indican síntomas de manera ilustrativa; no representan una medición de Qlik."}</div></div>`;
 if(unitIndex===4)return `<div class="qs-visual"><div class="qs-visual-top"><span>CONTROL DEL INDICADOR</span><b>${good?"DEFINICIÓN CERTIFICADA":"DEFINICIONES INCOMPATIBLES"}</b></div>
 <div class="qs-definition">${(good?[["Ventas netas","Sum(Venta) - Sum(Descuento)","Métrica maestra"],["Responsable","Líder de datos","Aprobado"]]:[["Hoja comercial","Sum(Venta)","Sin ajustes"],["Hoja gerencial","Sum(Venta)-Sum(Descuento)","Otra definición"]]).map(r=>`<div><small>${r[0]}</small><strong>${escapeHtml(r[1])}</strong><span>${r[2]}</span></div>`).join("")}</div></div>`;
 return dashboard(good,true);
}
function home(){
 const allDone=done()===6;
 const next=nextPending();
 return `<div class="qs-scroll qs-home q31-home">
   <section class="q31-intro" aria-labelledby="q31-intro-title">
     <div class="q31-intro-copy">
       <span class="q31-eyebrow"><i aria-hidden="true"></i> QLIK STUDIO <span class="q31-eyebrow-divider">/</span> DATA INTELLIGENCE EXPERIENCE</span>
       <h1 id="q31-intro-title">Seis decisiones.<br><em>Una mejor aplicación.</em></h1>
       <p>Una aplicación puede funcionar y aun así tener problemas de arquitectura, datos o experiencia. Descubre qué cambia cuando aplicas las buenas prácticas de Qlik Sense.</p>
       <div class="q31-hero-actions">
         ${btn(allDone?"summary":"start",`${allDone?"Ver resultados":done()?`Continuar recorrido`:"Comenzar la experiencia"} ${icon("arrow",18)}`,next,"qs-primary q31-main-cta")}
         <span class="q31-action-hint">Aprende · Experimenta · Comprueba</span>
       </div>
       <div class="q31-hero-facts" aria-label="Contenido del recorrido"><span><b>06</b> módulos</span><span><b>36</b> fundamentos</span><span><b>60</b> preguntas</span></div>
     </div>


     <div class="q31-case q32-live-case" aria-label="Ejemplo interactivo de cómo una relación incorrecta entre datos puede aumentar el presupuesto mostrado">
       <div class="q31-case-head">
         <span class="q31-case-label"><i aria-hidden="true"></i> UNA IDEA EN ACCIÓN</span>
       </div>
       <div class="q31-case-title">El mismo presupuesto.<br>Dos resultados.</div>
       <div class="q32-engine" aria-hidden="true">
         <div class="q32-engine-mesh"></div>
         <div class="q32-engine-node q32-engine-from"><span class="q32-node-icon">${icon("database",17)}</span><b>DATOS</b><small>Ventas y presupuesto</small></div>
         <div class="q32-stream q32-stream-in"><i></i><i></i></div>
         <div class="q32-engine-core">
           <span class="q32-core-halo"></span><span class="q32-core-orbit"></span>
           <span class="q32-core-name">CRUCE</span><small class="q32-core-caption">DE DATOS</small>
         </div>
         <div class="q32-stream q32-stream-out"><i></i><i></i></div>
         <div class="q32-engine-node q32-engine-to"><span class="q32-node-icon">${icon("chart",17)}</span><b>TABLERO</b><small>Resultado visible</small></div>
       </div>
       <div class="q31-case-values">
         <div class="q31-case-wrong"><small>ANTES · CON REPETICIONES</small><strong>$10.500.000</strong><span class="q33-difference">+$4.000.000 por encima</span></div>
         <div class="q31-case-arrow" aria-hidden="true">${icon("arrow",17)}</div>
         <div class="q31-case-right"><small>DESPUÉS · SIN REPETICIONES</small><strong>$6.500.000</strong><span>Presupuesto correcto</span></div>
       </div>
       <div class="q32-status" role="status" aria-live="polite">Una parte del presupuesto se contó más de una vez y el total quedó inflado.</div>
       <div class="q31-case-footer">
         <span class="q33-footer-guide">Observa cómo cambia el resultado</span>
         <button type="button" data-a="homeDemo" class="q32-toggle" aria-pressed="false"><span class="q32-toggle-text">Ver la corrección</span> ${icon("arrow",14)}</button>
       </div>
     </div>
   </section>
   <section class="q31-route" aria-labelledby="q31-route-title">
     <div class="q31-route-head"><div><span class="q31-route-overline">TU RECORRIDO EN QLIK SENSE</span><h2 id="q31-route-title">Seis retos. Un estándar de calidad.</h2></div><span class="q31-route-hint">Selecciona un módulo para explorar</span></div>
     <div class="q31-module-grid">${caseInfo.map((p,i)=>{
       const locked=!canOpenModule(i),assessed=wasAssessed(i),passed=passedAssessment(i);
       const stateLabel=locked?"Bloqueado":passed?"Aprobado":assessed?"Evaluado":"Explorar módulo";
       const help=locked?`Disponible al presentar la evaluación del módulo ${i}.`:`Abrir módulo ${i+1}: ${names[i]}`;
       return `<button type="button" class="q31-module ${assessed?"is-done":""} ${locked?"is-locked":""}" data-a="jump" data-v="${i}" ${locked?'disabled aria-disabled="true"':""} aria-label="${escapeHtml(help)}" title="${escapeHtml(help)}"><span class="q31-module-top"><span class="q31-module-index">${String(i+1).padStart(2,"0")}</span><span class="q31-module-icon">${locked?icon("lock",16):icon(icons[i],18)}</span></span><strong>${escapeHtml(names[i])}</strong><small>${escapeHtml(locked?"Presenta la evaluación anterior para continuar.":p.short)}</small><span class="q31-module-foot">${stateLabel} ${locked?icon("lock",13):icon(assessed?"check":"arrow",15)}</span></button>`;
     }).join("")}</div>
   </section>
 </div>`;
}
function stepHeader(){
 return `<div class="qs-lesson-title"><div class="qs-lesson-overline"><span>MÓDULO ${String(state.unit+1).padStart(2,"0")} / 06</span><span class="qs-lesson-category">${names[state.unit]}</span></div><h1>${current().head}</h1><p>${current().short}</p></div>
 <div class="qs-journey-steps" aria-label="Avance de la práctica">${stopLabels.map((label,i)=>`<div class="${i===state.step?"is-current":i<state.step?"is-previous":""}"><span>${i<state.step?icon("check",13):String(i+1)}</span><strong>${label}</strong></div>`).join("")}</div>`;
}
function actionRow(content,back=true){
 return `<div class="qs-lesson-actions">${back?btn("back",`${icon("back",16)} Volver`,"","qs-secondary"):'<span class="qs-action-caption">Un paso a la vez. Lo importante es entender la decisión.</span>'}<div class="qs-action-next">${content}</div></div>`;
}
function detect(){
 return `${stepHeader()}<div class="qs-presentation"><div class="qs-present-copy"><span class="qs-section-n">01 · OBSERVA</span><h2>${state.unit===5?"Observa la distancia<br>entre las barras.":"Primero, identifica<br>qué no está funcionando."}</h2><p>${escapeHtml(current().intro)}</p><div class="qs-question"><span>LA PREGUNTA CLAVE</span><strong>${escapeHtml(unit().question)}</strong></div></div><div class="qs-present-visual">${visualFor(state.unit,false)}</div></div>
 ${actionRow(btn("forward",`Entender la causa ${icon("arrow",18)}`,"","qs-primary"),false)}`;
}
function codeTokens(raw){
 const rex=/(\/\/.*$|--.*$|'(?:''|[^'])*'|\$\([^)]+\)|\b(?:LOAD|SQL|SELECT|FROM|WHERE|RESIDENT|NoConcatenate|CONCATENATE|LEFT|JOIN|INNER|OUTER|KEEP|DROP|TABLE|FIELD|STORE|INTO|INLINE|MAPPING|SET|LET|TRACE|IF|THEN|ELSE|END|EXIT|SCRIPT|LIB|CONNECT|TO|AS|ORDER|BY|GROUP|DISTINCT|Count|Sum|Num|Date|Floor|ApplyMap|NoOfRows|Peek|Round|Now|Null|GetSelectedCount|GetFieldSelections|If)\b|\b\d+(?:[.,]\d+)?\b)/gim;
 let html="",last=0,m;
 while((m=rex.exec(raw))){
  html+=escapeHtml(raw.slice(last,m.index));
  const text=m[0];
  const cls=text.startsWith("//")||text.startsWith("--")?"comment":text.startsWith("'")?"string":text.startsWith("$(")?"variable":/^\d/.test(text)?"number":/^(Sum|Count|Num|Date|Floor|ApplyMap|NoOfRows|Peek|Round|Now|Null|GetSelectedCount|GetFieldSelections|If)$/i.test(text)?"function":"keyword";
  html+='<span class="qs-syntax-'+cls+'">'+escapeHtml(text)+'</span>';
  last=rex.lastIndex;
 }
 return html+escapeHtml(raw.slice(last));
}

function technicalData(){
 const core=window.QLIK_TECH_CASES?.[state.unit];
 if(core&&core.concept===state.selectedConcept)return {...core,detailed:true};
 const c=unit().concepts[state.selectedConcept]||unit().concepts[0];
 const kind=c.audit?.kind==="expression"?"Expresión de objeto":c.audit?.kind==="ux"?"Diseño UX":"Script de carga";
 const fileType=c.audit?.kind==="expression"?"Expresion.txt":c.audit?.kind==="ux"?"Configuracion.txt":"Carga.qvs";
 return {
  id:"concept-"+state.unit+"-"+state.selectedConcept,
  module:state.unit,concept:state.selectedConcept,detailed:false,
  title:c.title,
  context:"",
  kind,
  badge:c.audit?.status==="conservado"?"Ejemplo auditado":"Caso técnico revisado",
  assumption:c.audit?.assumption||"",
  references:[["Documentación oficial Qlik","https://help.qlik.com/en-US/cloud-services/"]],
  risk:{files:[{name:"Actual_"+fileType,code:c.before||"// Patrón a revisar"}],findings:[{file:0,line:c.codeRiskLine||1,title:"Revisión de código",detail:c.codeRisk||c.risk}]},
  solution:{files:[{name:"Corregido_"+fileType,label:"Propuesta",code:c.after||"// Consultar la documentación"}],
   phases:[{file:0,line:c.codeFixLine||1,title:"Cambio propuesto",why:c.techWhy||c.decision}],
   checks:[c.validation],
   metrics:[],
   conclusion:c.decision}
 };
}

function codeEditor(file,annotated,mode,activeLine,markers=[]){
 const source=String(file?.code||"");
 const lines=source.replace(/\r\n/g,"\n").split("\n");
 const visibleHeight=Math.min(510,Math.max(130,lines.length*26+30));
 const readMode=(state.unit===0&&state.selectedConcept===2)
  ?`<span class="qs-qvd-readmode ${mode==="risk"?"is-standard":"is-optimized"}">${mode==="risk"?"QVD · LECTURA ESTÁNDAR":"QVD · LECTURA OPTIMIZADA"}</span>`
  :"";
 return `<div class="qs-code-editor ${mode==="risk"?"is-risk":"is-solution"}">
  <div class="qs-code-editor-head"><span class="qs-code-file-icon">{···}</span><strong>${escapeHtml(file?.name||"Ejemplo.txt")}</strong><span>${lines.length} líneas</span>${readMode}${btn("techCopy",`${icon("file",13)} Copiar`,mode,"qs-code-copy")}</div>
  <div class="qs-code-scroll" style="height:${visibleHeight}px" tabindex="0" aria-label="Código ${mode==="risk"?"para revisar":"propuesto"}">
   <div class="qs-code-lines">${lines.map((line,i)=>{const n=i+1;const marked=markers.includes(n);const focused=activeLine===n;return `<div class="qs-code-line ${marked?"qs-has-finding":""} ${focused?"qs-line-active":""}"><span class="qs-line-number">${String(n).padStart(2,"0")}</span><span class="qs-line-source">${codeTokens(line)||" "}</span><span class="qs-line-marker">${marked?"●":""}</span></div>`}).join("")}</div>
  </div>
 </div>`;
}

function codeWorkshop(){
 const visual=window.QLIK_VISUAL_LABS_V21;
 const scene=visual?.get(state.unit,state.selectedConcept);
 if(scene){
  const k=String(state.unit)+"-"+String(state.selectedConcept);
  const initial=scene.variant==="dependency"||scene.variant==="alternate"?1:scene.variant==="integrity"?4:0;
  return visual.render(scene,state.techMode,state.visualChoices?.[k]??initial,{escapeHtml,btn});
 }
 const data=technicalData();
 // En los ejemplos sin laboratorio visual, se muestran ambos enfoques directamente.
 const mode="compare";
 const rf=Math.max(0,Math.min(data.risk.files.length-1,Number(state.techRiskFile)||0));
 const sf=Math.max(0,Math.min(data.solution.files.length-1,Number(state.techFile)||0));
 const findings=data.risk.findings;
 const steps=data.solution.phases;
 const selectedFinding=Math.max(0,Math.min(findings.length-1,Number(state.techFinding)||0));
 const selectedPhase=Math.max(0,Math.min(steps.length-1,Number(state.techPhase)||0));
 const riskFiles=data.risk.files;
 const files=data.solution.files;
 const riskMarkers=findings.filter(x=>x.file===rf).map(x=>x.line);
 const activeRisk=findings[selectedFinding]?.file===rf?findings[selectedFinding].line:0;
 const activePhase=steps[selectedPhase]?.file===sf?steps[selectedPhase].line:0;
 const fileTabs=(which,arr,active)=>`<div class="qs-tech-file-tabs">${arr.map((file,i)=>btn(which,escapeHtml(file.label||file.name),i,i===active?"selected":"")).join("")}</div>`;
 const riskInfo=data.detailed
  ? `<div class="qs-tech-inspect-head"><span>REVISIÓN DEL CÓDIGO</span><h4>Puntos por revisar</h4></div>
    <div class="qs-tech-findings">${findings.map((finding,i)=>btn("techFinding",`<span class="qs-find-index">${String(i+1).padStart(2,"0")}</span><span><strong>${escapeHtml(finding.title)}</strong><small>${escapeHtml(data.risk.files[finding.file]?.name||"Fragmento")} · L${finding.line}</small></span>`,i,i===selectedFinding?"selected":"")).join("")}</div>
    <div class="qs-tech-explanation"><b>EN ESTA LÍNEA</b><p>${escapeHtml(findings[selectedFinding]?.detail||"")}</p></div>`
  : `<div class="qs-tech-inspect-head"><span>EN EL SCRIPT ACTUAL</span><h4>Qué está fallando</h4><p>${escapeHtml(findings[0]?.detail||"")}</p></div>`;
 const stepInfo=data.detailed
  ? `<div class="qs-tech-inspect-head"><span>CÓDIGO CORREGIDO</span><h4>Cómo se aplica el cambio</h4></div>
    <div class="qs-tech-steps">${steps.map((st,i)=>btn("techPhase",`<span class="qs-step-index">${String(i+1).padStart(2,"0")}</span><span><strong>${escapeHtml(st.title)}</strong><small>${escapeHtml(data.solution.files[st.file]?.label||"Propuesta")}</small></span>`,i,i===selectedPhase?"selected":"")).join("")}</div>
    <div class="qs-tech-explanation is-good"><b>EN ESTA LÍNEA</b><p>${escapeHtml(steps[selectedPhase]?.why||"")}</p></div>`
  : `<div class="qs-tech-inspect-head"><span>EN EL SCRIPT CORREGIDO</span><h4>Qué cambia</h4><p>${escapeHtml(steps[0]?.why||"")}</p></div>`;
 const riskEditor=`${fileTabs("techRiskFile",riskFiles,rf)}${codeEditor(riskFiles[rf],true,"risk",activeRisk,riskMarkers)}`;
 const solutionEditor=`${fileTabs("techFile",files,sf)}${codeEditor(files[sf],true,"proposal",activePhase,steps.filter(x=>x.file===sf).map(x=>x.line))}`;
 let body="";
 if(mode==="risk")body=`<div class="qs-tech-review-grid"><div class="qs-tech-code-col">${riskEditor}</div><aside class="qs-tech-inspector">${riskInfo}</aside></div>`;
 if(mode==="proposal")body=`<div class="qs-tech-review-grid"><div class="qs-tech-code-col">${solutionEditor}</div><aside class="qs-tech-inspector">${stepInfo}</aside></div>`;
 // Mantener los editores juntos y situar el análisis debajo, en un lienzo
 // independiente. Los mensajes no deben parecer ventanas superpuestas al código.
 const insightCard=(good,message,details)=>`<article class="q44-insight-card ${good?"is-good":"is-risk"}">
   <div class="q44-insight-top">
     <span class="q44-insight-symbol" aria-hidden="true">${good?"✓":"!"}</span>
     <div class="q44-insight-labels">
       <span class="q44-insight-kicker">${good?"02 · MEJORA":"01 · DIAGNÓSTICO"}</span>
       <h5>${good?"Qué mejora y por qué":"Qué está fallando"}</h5>
     </div>
   </div>
   <p class="q44-insight-message">${escapeHtml(message)}</p>
   ${details||""}
 </article>`;
 const riskDetail=data.detailed?`<details class="q44-insight-detail"><summary>Explorar los hallazgos</summary><div class="q44-insight-extra">${riskInfo}</div></details>`:"";
 const solutionDetail=data.detailed?`<details class="q44-insight-detail"><summary>Revisar los pasos de mejora</summary><div class="q44-insight-extra">${stepInfo}</div></details>`:"";
 if(mode==="compare")body=`
 <div class="qs-tech-comparison q44-code-compare">
   <section class="q44-code-column" aria-label="Código con riesgo">
     <div class="qs-tech-side-label is-risk">ANTES · PATRÓN CON RIESGO</div>${riskEditor}
   </section>
   <section class="q44-code-column" aria-label="Código con mejora">
     <div class="qs-tech-side-label is-good">DESPUÉS · PROPUESTA</div>${solutionEditor}
   </section>
 </div>
 <section class="q44-insight-section" aria-label="Lectura de los cambios del script">
   <div class="q44-insight-heading">
     <span>LECTURA DEL EJEMPLO</span>
     <h4>¿Qué cambió entre ambas versiones?</h4>
   </div>
   <div class="q44-insight-grid">
     ${insightCard(false,findings[selectedFinding]?.detail||findings[0]?.detail||"",riskDetail)}
     ${insightCard(true,steps[selectedPhase]?.why||steps[0]?.why||"",solutionDetail)}
   </div>
 </section>`;
 const exampleTitle=data.kind==="Diseño UX"?"Ejemplo de diseño en Qlik Sense":data.kind==="Expresión de objeto"?"Ejemplo de expresión Qlik":"Ejemplo de script Qlik";
 return `<section class="qs-technical-workbench" aria-label="Ejemplo técnico Qlik">
 <div class="qs-tech-top"><div class="qs-tech-top-left"><span class="qs-understand-section-index" aria-hidden="true">02</span><div class="qs-tech-title-content"><span class="qs-kicker">APLICACIÓN TÉCNICA</span><h3 id="qs-understand-heading-example">${exampleTitle}</h3></div></div></div>
 ${data.assumption?`<details class="qs-tech-assumption"><summary>Condiciones del ejemplo</summary><p>${escapeHtml(data.assumption)}</p></details>`:""}
 <div class="qs-tech-workspace">
 <p class="q43-specific-guide"><b>Compara las dos versiones.</b> Primero observa el cambio en el código. Debajo encontrarás dos explicaciones breves: por qué falla el patrón inicial y qué corrige la propuesta.</p>
 ${body}
 </div>
 </section>`;
}

function officialDocs(){
 const docs=window.QLIK_OFFICIAL_RESOURCES?.modules?.[state.unit]||[];
 if(!docs.length)return "";
 const relevant=docs.filter(item=>Array.isArray(item.focus)&&item.focus.includes(state.selectedConcept));
 // En 5.5 deben destacar Section Access y reducción, no medidas o rendimiento.
 // En los demás fundamentos se conserva el orden editorial del catálogo.
 const ranked=state.unit===4&&state.selectedConcept===4?
  relevant.slice().sort((a,b)=>Number(/Section Access|Seguridad|Instrucción Section/i.test(b.title))-Number(/Section Access|Seguridad|Instrucción Section/i.test(a.title))):
  relevant;
 const primary=ranked.length?ranked.slice(0,3):docs.slice(0,3);
 const primaryUrls=new Set(primary.map(item=>item.url));
 const additional=docs.filter(item=>!primaryUrls.has(item.url));
 const c=unit().concepts[state.selectedConcept];
 const card=item=>`<a class="qs-topic-doc-card" href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer" aria-label="Abrir documentación oficial de Qlik: ${escapeHtml(item.title)}">
 <span class="qs-topic-doc-icon">${icon("book",17)}</span>
 <span class="qs-topic-doc-title"><strong>${escapeHtml(item.title)}</strong><small>${escapeHtml(item.description)}</small></span>
 <span class="qs-topic-doc-arrow">↗</span>
 </a>`;
 return `<details class="qs-topic-sources qs-understand-card qs-understand-card--docs" data-module="${state.unit}" data-concept="${state.selectedConcept}">
 <summary class="qs-topic-sources-toggle qs-understand-section-head">
   <span class="qs-understand-section-index" aria-hidden="true">03</span>
   <span class="qs-topic-toggle-title qs-understand-section-copy"><strong>Documentación oficial Qlik</strong></span>
   <span class="qs-topic-toggle-actions"><span class="qs-topic-toggle-count">${docs.length} recursos</span><span class="qs-topic-toggle-caption">Consultar enlaces</span><span class="qs-topic-toggle-chevron" aria-hidden="true">${icon("arrow",17)}</span></span>
 </summary>
 <div class="qs-topic-sources-content">
 <div class="qs-topic-sources-head"><div><h3>Profundiza en ${escapeHtml(c.title.toLowerCase())}</h3><p>Documentación relacionada con el fundamento y su implementación en Qlik Sense.</p></div></div>
 <div class="qs-topic-featured"><div class="qs-topic-source-label">RECOMENDADOS PARA ESTE FUNDAMENTO</div><div class="qs-topic-featured-grid">${primary.map(card).join("")}</div></div>
 <div class="qs-topic-more-sources"><div class="qs-topic-source-label">MÁS DOCUMENTACIÓN DEL MÓDULO</div><div class="qs-topic-doc-compact">${additional.map(d=>`<a href="${escapeHtml(d.url)}" target="_blank" rel="noopener noreferrer"><span>${escapeHtml(d.title)}</span><small>${escapeHtml(d.group)}</small><b>↗</b></a>`).join("")}</div></div>
 </div>
 </details>`;
}

function conceptLibrary(){return updatedConceptLibrary();}

function updatedConceptLibrary(){
 const concepts=unit().concepts;
 const c=concepts[state.selectedConcept]||concepts[0];
 const cue=unit().auditCue;
 return `<div class="qs-fundamentals">
 <article class="qs-concept-unified">
 <section class="qs-understand-card qs-understand-card--foundation" aria-labelledby="qs-understand-heading-foundations">
 <header class="qs-understand-section-head">
   <span class="qs-understand-section-index" aria-hidden="true">01</span>
   <div class="qs-understand-section-copy"><h3 id="qs-understand-heading-foundations">Fundamentos</h3></div>
   <span class="qs-understand-section-count">06 temas</span>
 </header>
 <div class="qs-fundamentals-nav" role="group" aria-label="Fundamentos de ${escapeHtml(names[state.unit])}">
 ${concepts.map((x,i)=>btn("concept",`<span class="qs-fundamental-num">${String(i+1).padStart(2,"0")}</span><span class="qs-fundamental-name">${escapeHtml(x.title)}</span><span class="qs-fundamental-indicator">${i===state.selectedConcept?"●":"↗"}</span>`,i,`qs-fundamental-button ${i===state.selectedConcept?"selected":""}`)).join("")}
 </div>
 <div class="qs-concept-lesson"><div class="qs-concept-path"><span>FUNDAMENTO ${String(state.selectedConcept+1).padStart(2,"0")} / 06</span><span>${escapeHtml(c.eyebrow)}</span></div>
 <h2>${escapeHtml(c.title)}</h2><p class="qs-concept-explanation">${escapeHtml(c.what)}</p>
 <div class="qs-concept-principles"><section><div class="qs-principle-label risk">${icon("info",16)} QUÉ DEBEMOS EVITAR</div><p>${escapeHtml(c.risk)}</p></section><section><div class="qs-principle-label positive">${icon("check",16)} BUENA PRÁCTICA</div><p>${escapeHtml(c.decision)}</p></section></div>
 <div class="qs-concept-application"><div><span>ASÍ SE VE EN EL CASO COMERCIAL</span><p>${escapeHtml(c.example)}</p></div><div class="qs-concept-application-icon">${icon("arrow",23)}</div></div>
 ${cue&&cue.concept===state.selectedConcept?`<aside class="qs-audit-cue" aria-label="Criterio técnico complementario"><span class="qs-audit-cue-top">${icon("check",15)} CRITERIO PARA APLICAR</span><h3>${escapeHtml(cue.title)}</h3><p>${escapeHtml(cue.text)}</p><code>${escapeHtml(cue.example)}</code></aside>`:""}
 </div>
 </section>
 <section class="qs-understand-card qs-understand-card--example" aria-labelledby="qs-understand-heading-example">
 ${codeWorkshop()}
 </section>

 ${officialDocs()}
 </article>
 </div>`;
}

function understand(){
 return `${stepHeader()}
 <div class="qs-concept-zone">${conceptLibrary()}</div>
 ${actionRow(btn("forward",`Ir a Verificar · examen integral ${icon("arrow",18)}`,"","qs-primary"))}`;
}
function qualityPassed(){return Boolean(window.ColantaEvaluation?.isPassed(state.unit));}
function mayAdvance(){return adminAccess||wasAssessed(state.unit);}
function advanceLabel(){return adminAccess&&!wasAssessed(state.unit)?"Continuar · acceso instructor":!wasAssessed(state.unit)?"Presenta la evaluación para continuar":qualityPassed()?"Evaluación aprobada · continuar":"Evaluación presentada · continuar";}
function verify(){
 return `${stepHeader()}
 <div class="ce-stage">${window.ColantaEvaluation?.render(state.unit)||"<p>La evaluación no está disponible.</p>"}</div>
 ${actionRow(`<button type="button" data-a="advance" class="qs-primary qs-qa-advance" ${mayAdvance()?"":"disabled"}>${advanceLabel()} ${icon("arrow",18)}</button>`)}`;
}
function lesson(){
 const screens=[detect,understand,verify];
 return `<div class="qs-scroll qs-lesson${state.step===0?" qs-module-intro":""}${state.unit===5&&state.step===0?" qs-observa-ventas":""}">${screens[state.step]() }
 <footer class="qs-lesson-footer"><button type="button" data-a="reset">Reiniciar recorrido</button></footer></div>`;
}
function resultScreen(){
 return `<div class="qs-scroll qs-result"><span class="qs-kicker">RESULTADO / EVOLUCIÓN DE LA APLICACIÓN</span><div class="qs-result-hero"><div><h1>De seis problemas<br>a seis criterios comprobables.</h1><p>El recorrido consolida los criterios aprendidos y evaluados sobre arquitectura, modelo, scripts, rendimiento, gobierno y experiencia de análisis.</p><div class="qs-result-actions">${btn("jump","Volver a una práctica",0,"qs-secondary")}${btn("home","Ir a la vista general",0,"qs-soft")}</div></div><div class="qs-result-score"><strong>${done()}/6</strong><span>MÓDULOS EVALUADOS</span></div></div>
 <div class="qs-result-grid">${caseInfo.map((v,i)=>`<button type="button" data-a="jump" data-v="${i}" class="${wasAssessed(i)?"complete":""}" ${canOpenModule(i)?"":'disabled aria-disabled="true"'}><span>${icon(canOpenModule(i)?icons[i]:"lock",24)}</span><strong>${names[i]}</strong><p>${escapeHtml(v.success)}</p><small>${passedAssessment(i)?"✓ Evaluación aprobada":wasAssessed(i)?"✓ Evaluación presentada":canOpenModule(i)?"Revisar esta práctica":"Pendiente · evalúa el módulo anterior"} ${icon(canOpenModule(i)?"arrow":"lock",15)}</small></button>`).join("")}</div>
 <div class="qs-result-dashboard"><span class="qs-kicker">EJEMPLO DE VISTA COMERCIAL CON BUENAS PRÁCTICAS</span>${dashboard(true,true)}</div>
 </div>`;
}
const frame=document.getElementById("qs-frame");
// Keep navigation in a separate dock outside the scrolling lesson content.
function dockLessonActions(){
 const scroller=frame.querySelector(".qs-scroll");
 const rail=scroller?.querySelector(".qs-lesson-actions");
 if(!rail)return;
 rail.classList.add("qs-action-dock");
 frame.appendChild(rail);
}
function render(newView=false){
 if(adminAccess&&state.adminView){
  sidebar();
  window.ColantaAdminDashboard?.show();
  store();
  return;
 }
 const focused=document.activeElement;
 const focusedAction=focused?.dataset?.a;
 const focusedValue=focused?.dataset?.v;
 function restoreFocus(){
   if(!focusedAction)return;
   const candidate=Array.from(frame.querySelectorAll("[data-a]")).find(el=>el.dataset.a===focusedAction&&el.dataset.v===focusedValue);
   if(candidate)try{candidate.focus({preventScroll:true})}catch(e){}
 }
 if(!newView){
   if(!state.home&&!state.journey&&state.step===1){
     const zone=frame.querySelector(".qs-concept-zone");
     if(zone){
       const reading=conceptChanged?0:(frame.querySelector(".qs-scroll")?.scrollTop||0);
       const activeScroll=frame.querySelector(".qs-code-scroll")?.scrollTop||0;
       const expandedDocs=zone.querySelector(".qs-topic-sources[open]");
       const keepDocsOpen=!!expandedDocs&&expandedDocs.dataset.module===String(state.unit)&&expandedDocs.dataset.concept===String(state.selectedConcept);
       zone.innerHTML=conceptLibrary();
       window.COLANTA_TERMINOLOGY_V46?.apply(zone);
       window.COLANTA_QLIK_NATIVE_LABS?.activate?.(zone);
       if(keepDocsOpen){const nextDocs=zone.querySelector(".qs-topic-sources");if(nextDocs)nextDocs.open=true;}
       const sc=frame.querySelector(".qs-scroll");
       if(sc)sc.scrollTop=reading;
       const newCode=zone.querySelector(".qs-code-scroll");
       if(newCode){
         if(state.techJump){
           const d=technicalData();
           const pos=state.techMode==="risk"?(d.risk.findings[state.techFinding]?.line||1):(d.solution.phases[state.techPhase]?.line||1);
           newCode.scrollTop=Math.max(0,(pos-4)*26);
         }else{newCode.scrollTop=activeScroll;}
       }
       state.techJump=false;conceptChanged=false;restoreFocus();store();return;
     }
   }
   if(!state.home&&!state.journey&&state.step===2){
     const workspace=frame.querySelector(".ce-stage");
     if(workspace){
       workspace.innerHTML=window.ColantaEvaluation?.render(state.unit)||"";
       window.COLANTA_TERMINOLOGY_V46?.apply(workspace);
       const advance=frame.querySelector('[data-a="advance"]');
       if(advance){
         advance.disabled=!mayAdvance();
         advance.innerHTML=advanceLabel()+" "+icon("arrow",18);
       }
       sidebar();restoreFocus();store();return;
     }
   }
   if(state.journey){
     const report=frame.querySelector(".qs-result-dashboard");
     if(report){report.innerHTML='<span class="qs-kicker">EJEMPLO DE VISTA COMERCIAL CON BUENAS PRÁCTICAS</span>'+dashboard(true,true);window.COLANTA_TERMINOLOGY_V46?.apply(report);restoreFocus();store();return;}
   }
 }
 sidebar();
 const priorPos=frame.querySelector(".qs-scroll")?.scrollTop||0;
 const next=state.home?home():state.journey?resultScreen():lesson();
 // Fixed app layout and header stay mounted; no View Transitions or scroll animations.
 frame.innerHTML=next;
 window.COLANTA_TERMINOLOGY_V46?.apply(frame);
 dockLessonActions();
 window.COLANTA_QLIK_NATIVE_LABS?.activate?.(frame);
 if(!newView){const view=frame.querySelector(".qs-scroll");if(view)view.scrollTop=priorPos;}
 restoreFocus();
 store();
 if(newView)recordParticipantStage();
}
function navigate(index){
 const requested=Math.max(0,Math.min(5,Number(index)||0));
 if(!canOpenModule(requested))return;
 state.unit=requested;
 state.home=false;state.journey=false;state.adminView=false;state.step=0;state.error="";state.library=false;
 state.selectedConcept=([0,4,0,0,1,0][state.unit]||0);state.techMode=String(window.QLIK_VISUAL_LABS_V21?.get(state.unit,state.selectedConcept)?.variant||"").startsWith("audit26")?"compare":"risk";state.techRiskFile=0;state.techFile=0;state.techFinding=0;state.techPhase=0;state.code="before";
 render(true);
}
function setStep(next){state.step=Math.max(0,Math.min(2,next));state.error="";state.library=false;render(true);}
document.addEventListener("click",event=>{
 const hit=event.target.closest("[data-a]");
 if(!hit||!document.body.contains(hit))return;
 const act=hit.dataset.a,v=hit.dataset.v;
 switch(act){
 case "homeDemo":{
   const card=hit.closest(".q31-case");
   if(!card)return;
   const fixed=card.classList.toggle("is-fixed");
   const setText=(selector,value)=>{const el=card.querySelector(selector);if(el)el.textContent=value;};
   setText(".q32-toggle-text",fixed?"Ver el resultado anterior":"Ver la corrección");
   setText(".q32-core-name",fixed?"CORRECTO":"CRUCE");
   setText(".q32-core-caption",fixed?"SIN REPETIR":"DE DATOS");
   setText(".q32-status",fixed
     ?"Ahora cada importe se cuenta una sola vez y el presupuesto vuelve a su valor correcto."
     :"Una parte del presupuesto se contó más de una vez y el total quedó inflado.");
   hit.setAttribute("aria-pressed",String(fixed));
   return;
 }
 case "adminOverview":
   if(!adminAccess)return;
   state.adminView=true;state.home=false;state.journey=false;render(true);return;
 case "start":case "jump":navigate(v);return;
 case "summary":state.home=false;state.journey=true;render(true);return;
 case "home":state.home=true;state.journey=false;state.adminView=false;state.error="";render(true);return;
 case "back":setStep(state.step-1);return;
 case "forward":setStep(state.step+1);return;
 case "arch":state.edits.arch=v;state.quality[state.unit]={choice:"",ran:false};state.completed[state.unit]=false;state.error="";break;
 case "model":state.edits.model=v;state.quality[state.unit]={choice:"",ran:false};state.completed[state.unit]=false;state.error="";break;
 case "script":{
   if(!["replace","delete","validate"].includes(v))return;
   if(v==="validate"&&!(state.edits.script.delete&&state.edits.script.replace))return;
   if(v!=="validate")state.edits.script.validate=false;
   state.edits.script[v]=!state.edits.script[v];
   state.quality[state.unit]={choice:"",ran:false};state.completed[state.unit]=false;
   state.error="";
   break;
 }
 case "perfPick":{state.quality[state.unit]={choice:"",ran:false};state.completed[state.unit]=false;const [field,choice]=v.split("|");if(!["reload","memory","object"].includes(field))return;state.edits.perf[field]=choice;state.error="";break;}
 case "govPick":{state.quality[state.unit]={choice:"",ran:false};state.completed[state.unit]=false;const [field,choice]=v.split("|");if(!["owner","metric","test","access"].includes(field))return;state.edits.gov[field]=choice;state.error="";break;}
 case "ux":state.edits.ux=v;state.quality[state.unit]={choice:"",ran:false};state.completed[state.unit]=false;state.error="";break;
 case "region":state.edits.region=v;state.error="";break;
 case "family":state.edits.family=v;state.error="";break;
 case "library":state.library=!state.library;break;
 case "concept":conceptChanged=true;state.selectedConcept=Math.max(0,Math.min(5,Number(v)||0));state.techMode=String(window.QLIK_VISUAL_LABS_V21?.get(state.unit,state.selectedConcept)?.variant||"").startsWith("audit26")?"compare":"risk";state.techRiskFile=0;state.techFile=0;state.techFinding=0;state.techPhase=0;state.code="before";break;
 case "code":state.code=v;break;
 case "techMode":state.techMode=v;state.techRiskFile=0;state.techFile=0;state.techFinding=0;state.techPhase=0;break;
 case "visualPick":{
  const scene=window.QLIK_VISUAL_LABS_V21?.get(state.unit,state.selectedConcept);
  if(!scene)return;
  const index=Number(v);
  if(!Number.isInteger(index)||index<0||index>20)return;
  const k=String(state.unit)+"-"+String(state.selectedConcept);
  state.visualChoices={...(state.visualChoices||{}),[k]:index};
  break;
 }
 case "techRiskFile":{const t=technicalData();state.techRiskFile=Number(v)||0;const i=t.risk.findings.findIndex(x=>x.file===state.techRiskFile);state.techFinding=i>=0?i:0;break;}
 case "techFile":{const t=technicalData();state.techFile=Number(v)||0;const i=t.solution.phases.findIndex(x=>x.file===state.techFile);state.techPhase=i>=0?i:0;break;}
 case "techFinding":{const t=technicalData();state.techFinding=Number(v)||0;state.techRiskFile=t.risk.findings[state.techFinding]?.file||0;state.techJump=true;break;}
 case "techPhase":{const t=technicalData();state.techPhase=Number(v)||0;state.techFile=t.solution.phases[state.techPhase]?.file||0;state.techJump=true;break;}
 case "techCopy":{
   const t=technicalData();
   const file=v==="risk"?t.risk.files[state.techRiskFile||0]:t.solution.files[state.techFile||0];
   const write=window.navigator?.clipboard?.writeText;
   if(!file||!write){hit.textContent="Copia no disponible";return;}
   window.navigator.clipboard.writeText(file.code).then(()=>{hit.textContent="Copiado ✓";})
     .catch(()=>{hit.textContent="No se pudo copiar";});
   return;
 }
 case "advance":
   if(state.step!==2||!mayAdvance())return;
   state.completed[state.unit]=wasAssessed(state.unit);
   if(state.unit===5){state.journey=true;state.home=false;render(true);}
   else navigate(state.unit+1);
   return;
 case "reset":
   if(!window.confirm("¿Reiniciar el recorrido local? Las evaluaciones guardadas en tu cuenta se conservarán."))return;
   state=defaultState();render(true);return;
 default:return;
 }
 render(false);
});
document.addEventListener("keydown",event=>{
 if(event.key==="Escape"&&state.library){state.library=false;render(false);}
});
let lastStageSent="";
function recordParticipantStage(){
 if(adminAccess||state.home||state.journey||state.adminView)return;
 const key=String(state.unit)+":"+String(state.step);
 if(key===lastStageSent)return;
 lastStageSent=key;
 try{
  void fetch("/api/progress",{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify({moduleId:state.unit,step:state.step})})
   .then(r=>{if(!r.ok)lastStageSent=""}).catch(()=>{lastStageSent=""});
 }catch(e){lastStageSent="";}
}
window.COLANTA_RENDER=()=>render(false);
window.COLANTA_SYNC_ASSESSMENTS=(summary)=>{
 if(!Array.isArray(summary)||summary.length!==6)return;
 // The sequential unlock depends on a submitted full exam, not on its grade.
 state.completed=summary.map(item=>Number(item?.attempts||0)>0);
 store();
 render(false);
};
render(true);
})();