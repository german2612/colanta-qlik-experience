/* Qlik Studio Colanta 26.0 — auditoría pedagógica: laboratorios diferenciados.
   Datos completamente sintéticos. Las simulaciones NO ejecutan el motor Qlik. */
(function(){
"use strict";
const modules=window.QLIK_LEARNING?.modules;
const scenes=window.QLIK_VISUAL_CASES_V21;
const previous=window.QLIK_VISUAL_LABS_V21;
if(!modules||!scenes||!previous)throw Error("Cargue el currículo y los laboratorios antes de v26.");
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fmt=v=>new Intl.NumberFormat("es-CO",{maximumFractionDigits:2}).format(v);
const box=(label,value)=>'<div class="q26-stat"><small>'+esc(label)+'</small><strong>'+esc(value)+'</strong></div>';
const stats=items=>'<div class="q26-stats">'+items.map(x=>box(x[0],x[1])).join("")+'</div>';
const pre=(title,code)=>{
 const source=String(code??""),lines=source.replace(/\r\n/g,"\n").split("\n");
 return '<section class="q26-code q27-code-view" aria-label="'+esc(title)+'"><div class="q26-code-head"><strong>'+esc(title)+'</strong><span class="q27-code-count">'+lines.length+' líneas</span><button type="button" class="q26-copy" aria-live="polite" aria-label="Copiar código de '+esc(title)+'" data-q26-copy="'+encodeURIComponent(source)+'">Copiar código</button></div><pre tabindex="0" aria-label="Código Qlik: '+esc(title)+'"><code>'+lines.map((line,i)=>'<span class="q27-code-line"><span class="q27-code-number" aria-hidden="true">'+String(i+1).padStart(2,'0')+'</span><span class="q27-code-source">'+(esc(line)||' ')+'</span></span>').join("\n")+'</code></pre></section>';
};
window.QLIK_CODE_VIEW_V27=pre;
const table=(heads,rows)=>'<div class="q26-table-scroll"><table class="q26-table"><thead><tr>'+heads.map(x=>'<th>'+esc(x)+'</th>').join("")+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+esc(x)+'</td>').join("")+'</tr>').join("")+'</tbody></table></div>';
const note=txt=>'<p class="q26-note">'+esc(txt)+'</p>';
const pair=(mode,a,b)=>{
 const panel=(head,body,good)=>'<section class="q26-panel '+(good?"is-good":"is-risk")+'"><div class="q26-panel-head">'+esc(head)+'</div>'+body+'</section>';
 if(mode==="explore")return '<div class="q26-pair">'+panel("RESULTADO DEL ESCENARIO",b,true)+'</div>';
 return '<div class="q26-pair '+(mode==="compare"?"is-compare":"")+'">'+(mode!=="proposal"?panel("RIESGO / ENFOQUE INICIAL",a,false):"")+(mode!=="risk"?panel("PROPUESTA / CRITERIO",b,true):"")+'</div>';
};
const opt=(text,n,sel)=>'<button type="button" class="q26-option'+(sel===n?' is-current':'')+'" data-a="visualPick" data-v="'+n+'" aria-pressed="'+(sel===n)+'">'+esc(text)+'</button>';
function add(module,index,title,what,risk,decision,example,variant,labels){
 const c=modules[module].concepts[index];
 Object.assign(c,{title,what,risk,decision,example});
 scenes[module+"-"+index]={kind:"workshop",variant:"audit26-"+variant,title,description:example,choices:labels,teaching:{situation:what,problem:risk,solution:decision}};
}
add(1,3,"Tablas de enlace para múltiples hechos",
"Ventas y devoluciones son hechos distintos. Comparten producto, centro y fecha, pero cada uno conserva su propio identificador y medida.",
"Dejar las mismas tres dimensiones como campos comunes entre hechos puede crear una clave sintética no deseada; unir ambos hechos físicamente puede desdibujar su granularidad.",
"Evaluar un modelo de enlace con una clave conjunta estable, una tabla de combinaciones únicas y dimensiones que se asocien por el camino previsto.",
"Compara tres estructuras distintas para ventas y devoluciones: tabla de enlace, llave directa y hechos concatenados.","link",["Link Table","Llave directa","Una sola tabla"]);
add(1,5,"Comprender valores posibles y excluidos",
"Al seleccionar un centro, Qlik muestra como posibles los productos con registros asociados a ese centro. Los demás aparecen excluidos, pero siguen formando parte del modelo.",
"Un usuario interpreta que un producto excluido fue borrado, cuando en realidad no tiene registros relacionados con el centro seleccionado.",
"Antes de diagnosticar una pérdida de datos, revisar qué centro está seleccionado y qué productos tienen registros asociados.",
"Compara Bogotá y Costa para observar qué productos quedan posibles o excluidos.","associative",["Bogotá","Costa"]);
add(2,0,"Organizar scripts QVS reutilizables",
"Un desarrollo sostenible separa configuración, extracción, transformaciones, controles y publicación; los archivos incluidos tienen una responsabilidad explícita.",
"Un archivo monolítico mezcla conexiones, rutas, reglas comerciales y STORE. Cambiar de entorno obliga a editar el mismo código en varios lugares.",
"Separar responsabilidades mediante QVS y Must_Include, parametrizar conexiones por ambiente y asegurar que el fallo de un archivo obligatorio no pase inadvertido.",
"Selecciona uno de los seis archivos QVS, inspecciona su objetivo y observa cómo se ensambla el script principal.","modular",["Parámetros","Conexión","Extracción","Transformación","Controles","Publicación"]);
add(2,2,"Elegir JOIN, KEEP, Mapping o IntervalMatch",
"JOIN combina físicamente, KEEP conserva tablas separadas y restringe conjuntos, ApplyMap busca atributos por clave e IntervalMatch resuelve intervalos temporales.",
"Elegir una operación únicamente por costumbre puede duplicar importes, descartar registros importantes o dejar vigencias históricas ambiguas.",
"Determinar primero la granularidad, si se necesita un atributo o una relación, y si la coincidencia es exacta o temporal.",
"Analiza cuatro requisitos y selecciona el mecanismo que corresponda, observando qué ocurre con el número de filas.","operations",["Atributo por clave","Filtrar hechos relacionados","Unir detalle a cabecera","Costo por vigencia"]);
add(2,5,"Preceding LOAD frente a RESIDENT",
"Las dos técnicas permiten transformar datos. Preceding LOAD encadena sentencias sin tabla intermedia nombrada; RESIDENT procesa una tabla ya cargada.",
"Usar una misma comparación de QVD optimizado para ambos conceptos oculta sus diferencias funcionales, como la ordenación de registros.",
"Comparar scripts equivalentes sobre el mismo conjunto y utilizar RESIDENT cuando haga falta materializar u ordenar antes de una operación.",
"Selecciona la transformación estándar o la necesidad de ORDER BY y compara el código y las tablas intermedias.","resident",["Misma transformación","Ordenación requerida"]);
add(3,4,"Precalcular o resolver en el objeto",
"Una medida maestra administra una definición, pero no garantiza que el motor ejecute menos operaciones. Precalcular puede reducir cálculo de objetos a costa de recarga, memoria o flexibilidad.",
"Clasificar clientes mediante Aggr y condiciones en muchos gráficos puede ser costoso; mover la clasificación al script sin evaluar selecciones también puede cambiar su significado.",
"Comparar costos y semántica del cálculo con distintos volúmenes y requisitos; precalcular solo reglas que no dependan de las selecciones del usuario.",
"Evalúa cuándo conviene precalcular una clasificación y cuándo debe permanecer dinámica.","tradeoff",["Regla estable · alto volumen","Regla estable · bajo volumen","Clasificación por selección","Cardinalidad elevada"]);
add(4,0,"Convenciones y estructura de desarrollo",
"Los estándares técnicos ayudan a que otro desarrollador comprenda archivos QVS, nombres, variables, capas y responsables sin reconstruir el proyecto.",
"El proyecto mezcla nombres genéricos, rutas de producción en el código, campos ambiguos y tablas temporales sin control.",
"Definir reglas concretas de denominación, estructura de carpetas, configuración por ambiente y entrega de evidencias.",
"Audita cinco decisiones de un proyecto Qlik y compara cada antipatrón con una convención aplicable.","standards",["Tablas","Campos y claves","Carpetas y QVD","Variables y rutas","Documentación"]);
add(5,5,"Comparación temporal y decisiones con Set Analysis",
"Una variación necesita períodos comparables, contexto de selección explícito y medidas consistentes; comparar no equivale a recorrer facturas como en DAR.",
"Dos KPI comparan meses diferentes sin informar sus filtros. El porcentaje se interpreta como mejora aunque el presupuesto y el período no son comparables.",
"Definir año y mes para ventas actual, anterior y meta; calcular diferencias y localizar el centro que explica el cambio.",
"Selecciona centro y mes; el laboratorio recalcula ventas, meta, diferencia absoluta y variación porcentual.","temporal",["Bogotá · octubre","Bogotá · noviembre","Bogotá · diciembre","Antioquia · octubre","Antioquia · noviembre","Antioquia · diciembre","Occidente · octubre","Occidente · noviembre","Occidente · diciembre","Costa · octubre","Costa · noviembre","Costa · diciembre"]);
const linkData=[
 ["FV-01","P01","C01","2026-12-10",120000],
 ["FV-02","P02","C01","2026-12-10",180000],
 ["NC-01","P01","C01","2026-12-10",20000]
];
function link(choice,mode){
 const selected=Math.max(0,Math.min(2,Number(choice)||0));
 const linkNode=(title,detail,css="")=>'<div class="q46-model-node '+css+'"><b>'+esc(title)+'</b><small>'+esc(detail)+'</small></div>';
 const wire='<span class="q46-model-wire" aria-hidden="true"></span>';
 const diagram=(kind,nodes)=>'<div class="q46-model-diagram '+kind+'" role="img" aria-label="'+esc(nodes.map(x=>x[0]).join(" se relaciona con "))+'">'+
  nodes.map((node,i)=>(i?wire:"")+linkNode(node[0],node[1],node[2]||"")).join("")+'</div>';
 const baseline='<div class="q46-model-description"><strong>Dos hechos comparten tres campos.</strong>'+
  '<p>ProductoID, CentroID y Fecha aparecen en ambas tablas. Qlik puede crear una llave sintética automática ($Syn 1).</p></div>'+
  diagram("q46-diagram-synthetic",[
   ["FactVentas","ProductoID · CentroID · Fecha","q46-fact"],
   ["$Syn 1","Asociación automática","q46-synthetic"],
   ["FactDevoluciones","ProductoID · CentroID · Fecha","q46-fact"]
  ])+
  '<div class="q46-model-result is-warning"><b>Qué revisar</b><span>No dar por correcta la asociación solo porque Qlik conecta los campos. Comprueba el modelo y sus selecciones.</span></div>';
 const linkScript=[
  "// Dos hechos conservan identificadores y medidas.",
  "FactVentas:",
  "LOAD FacturaID, VentaNeta,",
  "     Hash128(ProductoID,CentroID,Fecha) AS %LinkKey",
  "RESIDENT VentasRaw;",
  "FactDevoluciones:",
  "LOAD NotaCreditoID, Devolucion,",
  "     Hash128(ProductoID,CentroID,Fecha) AS %LinkKey",
  "RESIDENT DevolucionesRaw;",
  "",
  "// Crear una sola combinación por Producto, Centro y Fecha.",
  "Combinaciones:",
  "LOAD ProductoID,CentroID,Fecha RESIDENT VentasRaw;",
  "CONCATENATE (Combinaciones)",
  "LOAD ProductoID,CentroID,Fecha RESIDENT DevolucionesRaw;",
  "LinkTable:",
  "LOAD DISTINCT Hash128(ProductoID,CentroID,Fecha) AS %LinkKey,",
  "     ProductoID,CentroID,Fecha RESIDENT Combinaciones;",
  "DROP TABLE Combinaciones,VentasRaw,DevolucionesRaw;"
 ].join("\n");
 const directScript=[
  "// Solo un campo común entre los dos hechos.",
  "FactVentas:",
  "LOAD FacturaID,VentaNeta,",
  "     Hash128(ProductoID,CentroID,Fecha) AS %Relacion",
  "RESIDENT VentasRaw;",
  "FactDevoluciones:",
  "LOAD NotaCreditoID,Devolucion,",
  "     Hash128(ProductoID,CentroID,Fecha) AS %Relacion",
  "RESIDENT DevolucionesRaw;",
  "DROP TABLE VentasRaw,DevolucionesRaw;"
 ].join("\n");
 const unifiedScript=[
  "// Ejemplo si ambos hechos comparten estructura.",
  "Movimientos:",
  "LOAD FacturaID AS DocumentoID,ProductoID,CentroID,Fecha,",
  "     VentaNeta AS ImporteNeto,'VENTA' AS TipoMovimiento",
  "RESIDENT VentasRaw;",
  "CONCATENATE (Movimientos)",
  "LOAD NotaCreditoID AS DocumentoID,ProductoID,CentroID,Fecha,",
  "     -Devolucion AS ImporteNeto,'DEVOLUCION' AS TipoMovimiento",
  "RESIDENT DevolucionesRaw;",
  "DROP TABLE VentasRaw,DevolucionesRaw;"
 ].join("\n");
 const options=[
  {label:"LINK TABLE · UNA TABLA CENTRAL",title:"Dos hechos + una tabla de enlace",
   explanation:"Las dimensiones compartidas viven en LinkTable. Cada hecho se conecta únicamente por %LinkKey, sin copiar las medidas entre tablas.",
   nodes:[["FactVentas","FacturaID · VentaNeta · %LinkKey","q46-fact"],["LinkTable","%LinkKey + ProductoID + CentroID + Fecha","q46-link"],["FactDevoluciones","NotaCreditoID · Devolucion · %LinkKey","q46-fact"]],
   diagram:"q46-diagram-link",count:"3 tablas",criterion:"Útil si varios hechos necesitan las mismas dimensiones compartidas.",script:linkScript},
  {label:"LLAVE DIRECTA · SIN TABLA INTERMEDIA",title:"Dos hechos conectados por una llave",
   explanation:"FactVentas y FactDevoluciones comparten únicamente %Relacion. No existe LinkTable ni una tabla central de dimensiones.",
   nodes:[["FactVentas","FacturaID · VentaNeta · %Relacion","q46-fact"],["FactDevoluciones","NotaCreditoID · Devolucion · %Relacion","q46-fact"]],
   diagram:"q46-diagram-direct",count:"2 tablas",criterion:"Solo si esa asociación directa es válida para las selecciones y el nivel de detalle.",script:directScript},
  {label:"CONCATENACIÓN · UN SOLO HECHO",title:"Unificar ventas y devoluciones",
   explanation:"Una sola tabla reúne ventas y devoluciones en Movimientos, diferenciadas por TipoMovimiento. No se necesita una Link Table.",
   nodes:[["FactMovimientos","DocumentoID · TipoMovimiento · ImporteNeto","q46-one"]],
   diagram:"q46-diagram-single",count:"1 tabla",criterion:"Alternativa cuando las dos fuentes pueden normalizarse en una estructura compatible.",script:unifiedScript}
 ];
 const item=options[selected];
 const improved='<div class="q46-model-description"><span class="q46-model-type">'+esc(item.label)+'</span>'+
  '<h5>'+esc(item.title)+'</h5><p>'+esc(item.explanation)+'</p></div>'+
  diagram(item.diagram,item.nodes)+
  '<div class="q46-model-result is-good"><b>'+esc(item.count)+'</b><span>'+esc(item.criterion)+'</span></div>'+
  '<details class="q27-detail q29-optional-code q46-code-detail"><summary>Ver el script de esta alternativa</summary>'+
   '<div class="q27-detail-body">'+pre("Qlik Script · "+item.title,item.script)+'</div></details>';
 return pair(mode,'<div class="q46-model-panel">'+baseline+'</div>',
                  '<div class="q46-model-panel">'+improved+'</div>');
}
function associative(choice,mode){
 // Dos selecciones, tres productos y cuatro combinaciones. No se requiere interpretar códigos.
 const rows=[["Bogotá","Leche"],["Bogotá","Queso"],["Costa","Queso"],["Costa","Yogur"]];
 const products=["Leche","Queso","Yogur"];
 const center=Number(choice)===1?"Costa":"Bogotá";
 const possible=new Set(rows.filter(row=>row[0]===center).map(row=>row[1]));
 const items=products.map(product=>{
  const available=possible.has(product);
  return '<div class="q47-assoc-product '+(available?'is-possible':'is-excluded')+'" aria-label="'+esc(product)+': '+(available?'posible':'excluido')+'">'+
   '<span class="q47-assoc-icon" aria-hidden="true">'+(available?'✓':'—')+'</span>'+
   '<strong>'+esc(product)+'</strong>'+
   '<span class="q47-assoc-state">'+(available?'Posible':'Excluido')+'</span></div>';
 }).join("");
 const explanation=center==="Bogotá"
  ?"Yogur existe en los datos, pero solo tiene registros en Costa. Por eso aparece excluido al elegir Bogotá."
  :"Leche existe en los datos, pero solo tiene registros en Bogotá. Por eso aparece excluida al elegir Costa.";
 const result='<div class="q47-assoc-demo">'+
  '<div class="q47-assoc-selected"><span>CENTRO SELECCIONADO</span><strong>'+esc(center)+'</strong></div>'+
  '<div class="q47-assoc-question">¿Qué productos tienen ventas en '+esc(center)+'?</div>'+
  '<div class="q47-assoc-products" role="group" aria-label="Productos posibles y excluidos">'+items+'</div>'+
  '<div class="q47-assoc-explanation"><strong>¿Por qué cambia?</strong><p>'+esc(explanation)+
  ' <b>Excluido no significa eliminado:</b> solo indica que no está asociado a la selección actual.</p></div>'+
  '<details class="q47-assoc-source"><summary>Ver las 4 combinaciones del ejemplo</summary>'+
  table(["Centro","Producto"],rows)+'</details></div>';
 return pair(mode,table(["Centro","Producto"],rows),result);
}
const qvs=[
 [
  "00_Parametros.qvs",
  "// Un único ambiente define conexiones y destinos.\nSET vAmbiente = QA;\nSET vConexionERP = ERP_LECTURA_$(vAmbiente);\nSET vRutaQVD = lib://QVD_$(vAmbiente);\nLET vControlOK = 0;",
  "Define ambiente y rutas sin contraseñas ni valores fijos en las reglas.",
  "DEV, QA y PROD se activan modificando vAmbiente; deben existir las conexiones correspondientes."
 ],
 [
  "01_Conexion.qvs",
  "// Debe existir una conexión autorizada en cada ambiente.\nLIB CONNECT TO '$(vConexionERP)';",
  "Utiliza la conexión que se configuró en 00_Parametros.",
  "No cambia el código de negocio al seleccionar un ambiente distinto."
 ],
 [
  "02_Extraccion.qvs",
  "FacturasRaw:\nSQL SELECT\n    FacturaID,\n    FechaModificacion,\n    Importe,\n    Estado\nFROM dbo.Facturas;",
  "Carga los datos de origen. La tabla se conserva hasta completar la conciliación.",
  "FacturasRaw permite comprobar que ninguna factura activa se perdió al transformar."
 ],
 [
  "03_Transformacion.qvs",
  "FactVentas:\nNoConcatenate LOAD\n    FacturaID,\n    FechaModificacion,\n    Importe AS VentaNeta\nRESIDENT FacturasRaw\nWHERE Estado = 'ACTIVA';\n// FacturasRaw se conserva para los controles posteriores.",
  "Aplica la regla de ventas activas sin destruir prematuramente los datos de origen.",
  "Quedan FactVentas y FacturasRaw para comparar filas e importes."
 ],
 [
  "04_Controles.qvs",
  "ControlClaves:\nLOAD FacturaID, Count(FacturaID) AS Repeticiones\nRESIDENT FactVentas GROUP BY FacturaID;\nDuplicados:\nLOAD FacturaID RESIDENT ControlClaves WHERE Repeticiones > 1;\nLET vDuplicados = NoOfRows('Duplicados');\n\nControlOrigen:\nLOAD Count(FacturaID) AS Filas, Sum(Importe) AS Total\nRESIDENT FacturasRaw WHERE Estado = 'ACTIVA';\nControlDestino:\nLOAD Count(FacturaID) AS Filas, Sum(VentaNeta) AS Total\nRESIDENT FactVentas;\nLET vFilasOrigen = Peek('Filas',0,'ControlOrigen');\nLET vFilasSalida = Peek('Filas',0,'ControlDestino');\nLET vDiferencia = Abs(Peek('Total',0,'ControlOrigen')-\n    Peek('Total',0,'ControlDestino'));\nLET vControlOK = If($(vDuplicados)=0 and\n    $(vFilasOrigen)=$(vFilasSalida) and\n    $(vFilasSalida)>0 and $(vDiferencia)<0.01,1,0);\nTRACE Aprobado=$(vControlOK); Duplicados=$(vDuplicados);\nDROP TABLE Duplicados, ControlClaves;\nDROP TABLE ControlOrigen, ControlDestino;\nDROP TABLE FacturasRaw;",
  "Comprueba duplicados, filas y totales antes de permitir la publicación.",
  "Solo si todas las verificaciones pasan se establece vControlOK=1; los casos incorrectos mantienen 0."
 ],
 [
  "05_Publicacion.qvs",
  "IF $(vControlOK) <> 1 THEN\n    TRACE Publicación bloqueada por el control de calidad;\n    Exit Error 'FactVentas no supera los controles';\nEND IF;\nSTORE FactVentas INTO [$(vRutaQVD)/FactVentas.qvd] (qvd);\nDROP TABLE FactVentas;",
  "Comprueba el estado definido por los controles antes de STORE y utiliza la ruta del ambiente.",
  "Si vControlOK=0 no se escribe el QVD. Exit Error marca la recarga fallida en Qlik Cloud; en Windows verifica compatibilidad y orquestación."
 ]
];
function modular(choice,mode){
 const item=qvs[choice];
 const main=qvs.map(x=>"$(Must_Include=lib://Scripts_Colanta/"+x[0]+");").join("\n");
 const overview='<div class="q28-qvs-overview"><div><span>ARCHIVO SELECCIONADO</span><h4>'+esc(item[0])+'</h4></div><div><span>PARA QUÉ SIRVE</span><p>'+esc(item[2])+'</p></div></div>';
 const extras='<details class="q27-detail q28-qvs-main"><summary>Ver cómo se conectan los 6 archivos QVS</summary><div class="q27-detail-body">'+
 pre("Script principal · orden de inclusión",main)+
 note("El script principal incluye los archivos en orden. Las rutas y conexiones son ilustrativas: adáptalas a tu entorno Qlik.")+'</div></details>';
 const before=pre("Script monolítico · ejemplo de riesgo","// Conexiones, reglas y publicación en un solo script.\nLIB CONNECT TO 'ERP_PRODUCCION';\n// Cambiar el ambiente obliga a editar código de negocio.")+
  note("Con todas las reglas en un solo archivo, cuesta reutilizarlas y cambiar de ambiente sin cometer errores.");
 const quality=choice===4?'<details class="q27-detail"><summary>Ver resultados de los controles</summary><div class="q27-detail-body">'+table(["Caso","Estado","Publicación"],[["Facturas únicas y totales coinciden","vControlOK=1","Permitida"],["FacturaID repetida","vControlOK=0","Bloqueada"],["Filas o importes diferentes","vControlOK=0","Bloqueada"]])+'</div></details>':'';
 const result='<div class="q29-result-banner"><strong>Resultado esperado</strong><p>'+esc(item[3])+'</p></div>';
 return pair(mode,before,overview+pre(item[0],item[1])+result+quality+extras);
}

const operations=[
 {name:"Mapping",before:"LEFT JOIN (FactVentas)\nLOAD ProductoID, NombreProducto\nRESIDENT Productos;",after:"MapaProducto:\nMAPPING LOAD\n    ProductoID,\n    NombreProducto\nRESIDENT Productos;\n\nFactVentas:\nLOAD\n    FacturaID,\n    ProductoID,\n    ApplyMap('MapaProducto', ProductoID, 'Sin clasificar') AS NombreProducto\nRESIDENT FactRaw;",result:"Trae el nombre del producto desde ProductoID sin unir el maestro completo a las ventas. Comprueba que el mapa tenga una descripción por producto."},
 {name:"KEEP",before:"INNER JOIN (FactVentas)\nLOAD ProductoID\nRESIDENT Productos;",after:"INNER KEEP (FactVentas)\nLOAD\n    ProductoID,\n    NombreProducto\nRESIDENT Productos;",result:"KEEP deja las tablas separadas y reduce los registros según sus claves comunes. Revisa qué filas se conservan en cada tabla."},
 {name:"JOIN",before:"// Intentar asociar cabecera y detalle\n// únicamente mediante dos campos similares.",after:"LEFT JOIN (LineasFactura)\nLOAD\n    FacturaID,\n    FechaFactura,\n    CentroID\nRESIDENT Cabeceras;",result:"Antes de unir, verifica que FacturaID sea único en Cabeceras. Si aparece repetido, una línea podría multiplicarse."},
 {"name":"IntervalMatch","before":"LEFT JOIN (Facturas)\nLOAD ProductoID,Costo RESIDENT CostosHistoricos;","after":"// Datos preparados: facturas y dos vigencias de P01.\nFacturas:\nLOAD FacturaID,ProductoID,\n     Date(Date#(FechaTexto,'YYYY-MM-DD')) AS FechaFactura\nINLINE [\nFacturaID,ProductoID,FechaTexto\nFV-101,P01,2026-06-15\nFV-102,P01,2026-07-15\n];\nCostosHistoricos:\nLOAD ProductoID,\n     Date(Date#(Inicio,'YYYY-MM-DD')) AS VigDesde,\n     Date(Date#(Fin,'YYYY-MM-DD')) AS VigHasta,\n     Costo\nINLINE [\nProductoID,Inicio,Fin,Costo\nP01,2026-01-01,2026-06-30,48\nP01,2026-07-01,2026-12-31,53\n];\n\n// 1. Relacionar fecha con intervalo y producto.\nVigenciasPorFactura:\nIntervalMatch (FechaFactura,ProductoID)\nLOAD VigDesde,VigHasta,ProductoID\nRESIDENT CostosHistoricos;\n\n// 2. Asociar el costo a la vigencia encontrada.\nLEFT JOIN (VigenciasPorFactura)\nLOAD ProductoID,VigDesde,VigHasta,Costo\nRESIDENT CostosHistoricos;\n\n// 3. Buscar solapes para el mismo producto y fecha.\nControlVigencias:\nLOAD FechaFactura,ProductoID,Count(*) AS Coincidencias\nRESIDENT VigenciasPorFactura\nGROUP BY FechaFactura,ProductoID;\nSolapes:\nLOAD FechaFactura,ProductoID\nRESIDENT ControlVigencias WHERE Coincidencias>1;\nLET vSolapes = NoOfRows('Solapes');\nDROP TABLE ControlVigencias,Solapes;\n\n// 4. Vincular el costo a cada factura y verificar cobertura.\nLET vAntes = NoOfRows('Facturas');\nLEFT JOIN (Facturas)\nLOAD FechaFactura,ProductoID,Costo\nRESIDENT VigenciasPorFactura;\nLET vDespues = NoOfRows('Facturas');\nSinCosto:\nLOAD FacturaID RESIDENT Facturas WHERE IsNull(Costo);\nLET vSinCosto = NoOfRows('SinCosto');\nDROP TABLE SinCosto,VigenciasPorFactura,CostosHistoricos;\n\nIF $(vSolapes)>0 OR $(vSinCosto)>0 OR $(vAntes)<>$(vDespues) THEN\n    Exit Error 'Vigencias inconsistentes: revisar costos';\nEND IF;\n// FV-101: costo 48; FV-102: costo 53.","result":"Comprueba que FV-101 recibe costo 48 y FV-102 recibe 53. Un solape o una fecha sin costo debe bloquearse."}
];
function operationsLab(choice,mode){
 const x=operations[choice];
 const question=[
 "Solo necesitas el nombre del producto. ¿Realmente hace falta unir toda la tabla maestra?",
 "Quieres conservar las tablas separadas, pero limitar las filas a las claves que tienen en común.",
 "El detalle necesita datos de la cabecera. Primero comprueba que la clave de la cabecera sea única.",
 "El costo cambia con el tiempo. ¿Cómo encuentras el que estaba vigente cuando se emitió cada factura?"
 ][choice];
 if(choice===3){
  const example=table(["Factura","Fecha","Costo esperado","Situación"],[
   ["FV-101","15 jun 2026","48","Una vigencia"],
   ["FV-102","15 jul 2026","53","Una vigencia"],
   ["Vigencias superpuestas","Misma fecha","Ambiguo","Bloquear"],
   ["Fecha sin vigencia","Sin cobertura","Sin costo","Bloquear"]]);
  const detail='<details class="q27-detail"><summary>Ver script completo de IntervalMatch</summary><div class="q27-detail-body">'+
   pre("Asociación de costos y validación",x.after)+
   note("Los intervalos son inclusivos y deben tener fechas numéricas. Verifica en tu versión de Qlik la instrucción de fallo de recarga.")+'</div></details>';
  return pair(mode,pre("Riesgo: JOIN únicamente por producto",x.before)+note(question),
   example+note(x.result)+detail);
 }
 return pair(mode,pre("Enfoque por revisar",x.before)+note(question),
  pre(x.name+" · ejemplo de implementación",x.after)+note(x.result));
}

function resident(choice,mode){
 const input=table(["Factura","Fecha texto","Importe texto"],[["F01","2026-10-01","120.00"],["F02","2026-10-02","80.00"]]);
 const preceding="Movimientos:\nLOAD\n    FacturaID,\n    Date(FechaInterpretada) AS Fecha,\n    ValorInterpretado AS Importe\nLOAD\n    FacturaID,\n    Date#(FechaTexto,'YYYY-MM-DD') AS FechaInterpretada,\n    Num#(ImporteTexto,'0.00','.',',') AS ValorInterpretado\nFROM [lib://Datos/Movimientos.csv]\n(txt, utf8, embedded labels, delimiter is ',');";
 const resident="MovRaw:\nLOAD\n    FacturaID,\n    FechaTexto,\n    ImporteTexto\nFROM [lib://Datos/Movimientos.csv]\n(txt, utf8, embedded labels, delimiter is ',');\n\nMovimientos:\nNoConcatenate LOAD\n    FacturaID,\n    Date(Date#(FechaTexto,'YYYY-MM-DD')) AS Fecha,\n    Num#(ImporteTexto,'0.00','.',',') AS Importe\nRESIDENT MovRaw;\n\nDROP TABLE MovRaw;";
 const sorted="MovOrdenados:\nNoConcatenate LOAD\n    FacturaID,\n    Fecha,\n    Importe\nRESIDENT Movimientos\nORDER BY Fecha DESC;\n\nDROP TABLE Movimientos;";
 const details=(title,body)=>'<details class="q27-detail q29-optional-code"><summary>'+esc(title)+'</summary><div class="q27-detail-body">'+body+'</div></details>';
 const before=note("Preceding LOAD encadena transformaciones sin crear una tabla residente intermedia.")+
  details("Ver script con Preceding LOAD",pre("Preceding LOAD",preceding));
 const after=stats([["Filas",2],["Importe total",200]])+
  note("RESIDENT parte de una tabla ya cargada. Si necesitas ORDER BY, crea la tabla ordenada y elimina la temporal que ya no vas a utilizar.")+
  details("Ver script con RESIDENT",pre("RESIDENT LOAD",resident))+
  (choice===1?details("Ver ordenamiento con ORDER BY",pre("RESIDENT ordenado",sorted)):"");
 return input+pair(mode,before,after);
}
function tradeoff(choice,mode){
 const cases=[
  ["Regla estable, volumen alto","Clasificación mensual aprobada por cliente","Precálculo candidato","Mide recarga, memoria y latencia antes de adoptarlo."],
  ["Regla estable, volumen bajo","Pocos clientes y un único gráfico","Comparar ambas","Una tabla adicional podría no compensar la mejora."],
  ["Depende de selecciones","Segmento basado en ventas filtradas","Cálculo dinámico","No congeles como fijo un resultado que debe responder a filtros."],
  ["Cardinalidad elevada","Muchas combinaciones de clasificación","Revisar granularidad","El precálculo podría aumentar memoria y recarga."]
 ];
 const x=cases[choice];
 const details=(label,content)=>'<details class="q27-detail q29-optional-code"><summary>'+esc(label)+'</summary><div class="q27-detail-body">'+content+'</div></details>';
 const risk=note("Aggr agrupa cálculos, pero por sí solo no clasifica clientes.")+
  details("Ver ejemplo de cálculo en el objeto",pre("Medida Qlik","=Aggr(Sum(VentaNeta),ClienteID,Periodo)"));
 const proposal=stats([["Condición",x[0]],["Decisión",x[2]]])+note(x[1]+" — "+x[3])+
  table(["Aspecto","Cálculo en objeto","Precálculo en script"],[
    ["Selecciones","Responde a filtros","No cambia si es categoría fija"],
    ["Recarga","Sin tabla de segmento","Requiere transformación"],
    ["Memoria","Depende del modelo","Puede aumentar"],
    ["Rendimiento","Medir latencia","Medir latencia"]])+
  details("Ver script de clasificación",pre("Clasificación solo si la regla es estable","ClientesClasificados:\nLOAD ClienteID,\n    If(VentaPeriodo >= 1000000,'Alto','Regular') AS Segmento\nRESIDENT VentaClientePeriodo;"))+
  note("No utilizamos tiempos de mejora inventados. Compara ambas opciones con la misma muestra y las mismas selecciones.");
 return pair(mode,risk,proposal);
}
const standards=[
 ["Tablas","Tab1, tabla_final, x","FactVentas, DimProducto, ControlRecaudo","Nombres con propósito y grano reconocible."],
 ["Campos y claves","Codigo, ID, ID2","ProductoID, CentroID, %CentroProducto","Una clave de asociación debe tener el mismo nombre cuando representa el mismo concepto."],
 ["Carpetas","proyecto/final/final3.qvd","lib://QVD_Extraccion/ y lib://QVD_Transformacion/","Separar responsabilidades y establecer contrato de actualización."],
 ["Variables y rutas","FROM [lib://QVD_PROD/...] en todos los scripts","$(vRutaQVD)/FactVentas.qvd","Gestionar conexiones y rutas por entorno, con variables controladas."],
 ["Documentación","// arreglo provisional","// Regla 2026-02: excluir anulaciones según negocio","Documentar decisiones, supuestos, validación y responsable."]
];
function standardsLab(choice,mode){let x=standards[choice];return pair(mode,stats([["Revisión",x[0]]])+pre("Antes",x[1]),stats([["Convención sugerida",x[0]]])+pre("Propuesta",x[2])+note(x[3]));}
const salesByCenter=[
 {name:"Bogotá",sales:[86,93,100,106],budget:[90,100,105,110]},
 {name:"Antioquia",sales:[75,76,81,79],budget:[80,82,85,85]},
 {name:"Occidente",sales:[58,60,62,67],budget:[70,72,74,76]},
 {name:"Costa",sales:[68,72,75,82],budget:[70,74,76,80]}
];
const months=[9,10,11,12];
const monthLabels=["octubre","noviembre","diciembre"];
function temporal(choice,mode){
 const ci=Math.floor(choice/3),mi=choice%3+1,r=salesByCenter[ci];
 const native=window.COLANTA_QLIK_NATIVE_LABS;
 if(native){
  const exp=(month,field)=>"Sum({1<Centro={'"+r.name+"'}, MesNum={"+month+"}>} "+field+")";
  const expressions='<details class="q27-detail"><summary>Ver expresiones para Qlik Sense</summary>'+pre('Mes anterior',exp(months[mi-1],'VentaNeta'))+pre('Mes actual',exp(months[mi],'VentaNeta'))+pre('Presupuesto',exp(months[mi],'Presupuesto'))+'</details>';
  return pair(mode,'',native.chart('months',choice)+note('Compara las ventas de '+r.name+' de '+monthLabels[mi-1]+' con el mes anterior y con su presupuesto. El conjunto {1} fija el escenario de los botones.')+expressions);
 }
 const current=r.sales[mi],old=r.sales[mi-1],budget=r.budget[mi];
 const variation=current-old,pct=old?variation/old*100:0;
 // Expresiones de gráfico Qlik (no script de carga): incluir Centro hace que
 // el ejemplo copiado reproduzca el mismo filtro que se selecciona aquí.
 const setFor=month=>`{$<Anio={2026}, MesNum={${month}}, Centro={'${r.name}'}>}`;
 const exprNow="Sum("+setFor(months[mi])+" VentaNeta)";
 const exprPrior="Sum("+setFor(months[mi-1])+" VentaNeta)";
 const exprBudget="Sum("+setFor(months[mi])+" Presupuesto)";
 const headline=stats([["Ventas actuales",fmt(current)+" M"],["Período anterior",fmt(old)+" M"],["Variación",(variation>=0?"+":"")+fmt(variation)+" M · "+(pct>=0?"+":"")+fmt(pct)+" %"]]);
 const max=Math.max(current,old,budget),size=value=>Math.round(value/max*100);
 const compare='<figure class="q27-temporal-chart" aria-label="Comparación de ventas en millones de pesos">'+
  '<figcaption>'+esc(r.name)+' · '+months[mi-1]+' frente a '+months[mi]+' de 2026</figcaption>'+
  '<div class="q27-temporal-row"><span>Anterior</span><div><i class="is-prior" style="width:'+size(old)+'%"></i></div><strong>'+fmt(old)+' M</strong></div>'+
  '<div class="q27-temporal-row"><span>Actual</span><div><i class="is-current" style="width:'+size(current)+'%"></i></div><strong>'+fmt(current)+' M</strong></div>'+
  '<div class="q27-temporal-row"><span>Presupuesto</span><div><i class="is-budget" style="width:'+size(budget)+'%"></i></div><strong>'+fmt(budget)+' M</strong></div>'+
  '</figure>';
 const support='<div class="q27-temporal-support"><span>Presupuesto '+fmt(budget)+' M</span><strong>Cumplimiento '+fmt(current/budget*100)+' %</strong></div>';
 const script='<details class="q27-detail"><summary>Ver expresiones para Qlik Sense</summary><div class="q27-detail-body">'+
  '<p class="q28-expression-intro">Son expresiones de medidas para usar en gráficos, no instrucciones del script de carga.</p>'+
  pre("Ventas · "+monthLabels[mi-1]+" 2026",exprNow)+
  pre("Ventas · mes anterior",exprPrior)+
  pre("Presupuesto · "+monthLabels[mi-1]+" 2026",exprBudget)+
  '<p class="q28-expression-help">El ejemplo utiliza los campos <code>Centro</code>, <code>Anio</code>, <code>MesNum</code>, <code>VentaNeta</code> y <code>Presupuesto</code>. Ajusta sus nombres a tu modelo y revisa las demás selecciones activas.</p>'+
  '</div></details>';
 const centerTable='<details class="q27-detail"><summary>Comparar todos los centros</summary><div class="q27-detail-body">'+
  table(["Centro","Anterior (M)","Actual (M)","Variación (M)"],salesByCenter.map(x=>[x.name,x.sales[mi-1],x.sales[mi],(x.sales[mi]-x.sales[mi-1])]))+'</div></details>';
 const interpretation=note("En "+r.name+", las ventas "+(variation>=0?"aumentaron":"disminuyeron")+" "+fmt(Math.abs(variation))+" M frente al mes anterior. Revisa presupuesto y factores operativos antes de decidir.");
 const risk=stats([["Ventas sin contexto",fmt(current)+" M"],["Período","No declarado"]])+note("Sin período explícito no se puede validar una comparación.");
 return pair(mode,risk,headline+compare+support+interpretation+script+centerTable);
}

const methods={link,associative,modular,operations:operationsLab,resident,tradeoff,standards:standardsLab,temporal};
function render(scene,mode,choice,h){
 if(!String(scene?.variant||"").startsWith("audit26-")){
  let html=previous.render(scene,mode,choice,h);
  if(scene?.variant==="integrity")html=html.replaceAll("No existe","Sin correspondencia");
  return html;
 }
 const v=Math.max(0,Math.min(scene.choices.length-1,Number(choice)||0)),type=scene.variant.slice(8);
 const tasks={link:"Compara dos modelos de relación entre ventas y devoluciones.",associative:"Elige un centro y descubre qué productos están relacionados.",modular:"Selecciona un archivo QVS para inspeccionar su función y contenido.",operations:"Selecciona una operación y observa su efecto en el código.",resident:"Compara Preceding LOAD con RESIDENT.",tradeoff:"Elige un contexto para evaluar el precálculo.",standards:"Selecciona el elemento que deseas normalizar.",temporal:"Selecciona centro y mes para comparar ventas y presupuesto."};
 const compare=["link","operations","resident","tradeoff","standards"].includes(type);
 const selected=compare?(["risk","proposal","compare"].includes(mode)?mode:"compare"):"explore";
 const body=methods[type](v,selected);
 const centerIndex=Math.floor(v/3),monthIndex=v%3;
 const temporalFilters='<div class="q28-temporal-filters" aria-label="Filtros del análisis">'+
  '<div class="q28-filter-block" role="group" aria-label="Seleccionar centro"><strong>Centro</strong><div class="q28-filter-options">'+
  salesByCenter.map((c,i)=>opt(c.name,i*3+monthIndex,v)).join("")+'</div></div>'+
  '<div class="q28-filter-block" role="group" aria-label="Seleccionar mes"><strong>Mes · 2026</strong><div class="q28-filter-options">'+
  monthLabels.map((m,i)=>opt(m.charAt(0).toUpperCase()+m.slice(1),centerIndex*3+i,v)).join("")+'</div></div></div>';
 return '<section class="q26-lab qs-technical-workbench" aria-label="'+esc(scene.title)+'">'+
  '<header class="q26-head q27-compact-head"><small>PRÁCTICA GUIADA</small><h3 id="qs-understand-heading-example">'+esc(tasks[type]||"Explora el escenario")+'</h3></header>'+
  (type==="temporal"?temporalFilters:'<div class="q26-controls"><strong>Escenario</strong><div>'+scene.choices.map((x,i)=>opt(x,i,v)).join("")+'</div></div>')+
  (compare?'<div class="q26-modes" role="group" aria-label="Vista del laboratorio">'+["risk","proposal","compare"].map((x,i)=>h.btn("techMode",["Riesgos","Propuesta","Comparar"][i],x,x===selected?"selected":"")).join("")+'</div>':'')+
  '<div class="q26-workspace">'+body+'</div></section>';
}

window.QLIK_VISUAL_LABS_V21={...previous,render,version:"26.0",remediatedCases:8};
document.addEventListener("click",event=>{
 const button=event.target.closest("[data-q26-copy]");
 if(!button)return;
 event.preventDefault();
 try{const value=decodeURIComponent(button.getAttribute("data-q26-copy")||"");navigator.clipboard.writeText(value).then(()=>button.textContent="Copiado").catch(()=>button.textContent="No disponible");}
 catch(e){button.textContent="No disponible";}
});
const sc=scenes["5-0"];
if(sc?.variant==="chart-choice"){
 sc.months=[{name:"Jul",sales:390,margin:18},{name:"Ago",sales:402,margin:19},{name:"Sep",sales:410,margin:19.5},{name:"Oct",sales:428,margin:20},{name:"Nov",sales:438,margin:21},{name:"Dic",sales:447,margin:22}];
 sc.questions[2].measure="Sum(VentaNeta) y Sum(MargenBruto)/Sum(VentaNeta)";
 sc.teaching.solution="Para comparar ventas monetarias con margen porcentual, usa un eje secundario y define MargenBruto como importe, no como porcentaje almacenado.";
}
const changes=[
 [0,1,{decision:"Registrar clave, fecha comercial y fecha de modificación; definir límite inclusivo, zona horaria, watermark y manejo de reintentos."}],
 [0,3,{decision:"Encadenar tareas y publicar únicamente un conjunto con cortes compatibles; si falla una etapa, mantener el último corte completo."}],
 [0,4,{decision:"Aplicar watermark de modificación y consolidar cambios idempotentes; reconciliar anulaciones, versiones y registros tardíos."}],
 [1,1,{decision:"Exigir vigencias no solapadas y determinar si la clasificación debe ser histórica o actual, antes de unir una familia a una factura."}],
 [2,1,{decision:"Interpretar texto mediante Date#, Timestamp# y Num# y después formatear; conservar nulos hasta conocer su significado."}],
 [2,3,{decision:"No confundir TRACE con fallo operativo. Definir una validación que impida publicar y gestione correctamente el estado de la tarea."}],
 [3,1,{decision:"Usar condición de cálculo si el detalle carece de contexto, pero medir por separado su latencia cuando sí se ejecuta."}],
 [3,2,{decision:"Estudiar cardinalidad, precisión temporal y campos sin uso. No atribuir reducciones de memoria sin medición."}],
 [3,3,{decision:"Acordar ventana temporal y demostrar qué comparaciones siguen siendo posibles; medir el efecto sobre lectura QVD."}],
 [3,5,{decision:"Comparar mediana y dispersión en múltiples ejecuciones, con las mismas condiciones, caché y concurrencia documentadas."}],
 [4,1,{decision:"Mantener catálogo de indicadores con versión, fórmula, filtros, granularidad, dueño y aplicaciones consumidoras."}],
 [4,2,{decision:"Establecer puerta de aceptación DEV → QA → PROD con evidencia, severidad, responsable y decisión de promoción."}],
 [4,3,{decision:"Mostrar cambios revisables, aprobación, pruebas y reversión. Un TRACE con versión no equivale a control de cambios."}],
 [4,4,{decision:"Distinguir permisos de app y reducción de filas; validar Section Access con identidades representativas en Cloud o Windows."}],
 [4,5,{decision:"Medir fin de recarga, última modificación en origen, corte efectivo y SLA; Max(FechaFactura) por sí solo no certifica frescura."}],
 [5,1,{decision:"Crear estados alternos, asignar filtros y medidas al estado correspondiente y comparar resultados sin mezclar selecciones."}],
 [5,2,{decision:"Colorear por expresión cuando se representa una condición comercial; tratar presupuesto cero y etiquetar los umbrales."}],
 [5,3,{decision:"Priorizar indicadores y objetos por dispositivo. Validar realmente la experiencia en Qlik, no solo la maqueta web."}],
 [5,4,{decision:"Separar Dashboard, Analysis y Reporting sin perder centro y período; verificar totales y redondeos del semestre."}]
];
changes.forEach(([m,c,patch])=>Object.assign(modules[m].concepts[c],patch));
window.QLIK_REMEDIATION_V26={version:"26.0",remediated:8,contextualAdjustments:changes.length};
})();