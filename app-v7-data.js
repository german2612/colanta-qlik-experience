/* Qlik Sense Studio | Datos de demostración y contenido didáctico. No son datos reales de Colanta. */
(function(){
 const products=[
 {id:'P01',name:'Leche entera 1L',family:'Leches',unit:'Caja'},
 {id:'P02',name:'Queso campesino 500g',family:'Quesos',unit:'Unidad'},
 {id:'P03',name:'Yogur griego 150g',family:'Yogures',unit:'Unidad'},
 {id:'P04',name:'Kumis 1L',family:'Fermentados',unit:'Unidad'},
 {id:'P05',name:'Mantequilla 250g',family:'Derivados',unit:'Unidad'},
 {id:'P06',name:'Leche deslactosada 1L',family:'Leches',unit:'Caja'},
 {id:'P07',name:'Producto sin movimiento',family:'Otros',unit:'Unidad'}
 ];
 const regions=['Norte','Centro','Occidente'], months=['2026-01','2026-02','2026-03'];
 const clients=Array.from({length:18},(_,i)=>({id:'C'+String(i+1).padStart(2,'0'),name:'Cliente '+String(i+1).padStart(2,'0'),channel:['Distribuidor','Tienda','Institucional'][i%3],region:regions[i%3]}));
 const sales=[
 {id:'F001',product:'P01',client:'C01',region:'Norte',month:'2026-01',date:'2026-01-08',amount:2000000,qty:100},
 {id:'F002',product:'P01',client:'C02',region:'Norte',month:'2026-01',date:'2026-01-10',amount:1000000,qty:50},
 {id:'F003',product:'P02',client:'C03',region:'Norte',month:'2026-01',date:'2026-01-18',amount:2000000,qty:80}
 ];
 let seq=4;
 for(let m=0;m<months.length;m++)for(let r=0;r<regions.length;r++){
  if(m===0&&r===0)continue;
  for(let i=0;i<13;i++){
   const p=(i+r+m)%6,amount=(180000+((i*37+r*19+m*43)%11)*49000)*((i%3)+1);
   sales.push({id:'F'+String(seq++).padStart(3,'0'),product:products[p].id,client:clients[(i*2+r+m)%18].id,region:regions[r],month:months[m],date:months[m]+'-'+String((i%26)+1).padStart(2,'0'),amount,qty:10+i*3});
  }
 }
 const budgets=[];
 for(let m=0;m<3;m++)for(let r=0;r<3;r++){
  for(let p=0;p<6;p++){
   if(m===0&&r===0&&p>=2)continue;
   const amount=m===0&&r===0?(p===0?4000000:2500000):260000+(((m+2)*(r+3)*(p+4)*17)%13)*89000;
   budgets.push({id:`B${m}-${r}-${p}`,region:regions[r],month:months[m],product:products[p].id,amount});
  }
 }
 const returns=sales.filter((_,i)=>i%11===4).map((s,i)=>({id:'D'+String(i+1).padStart(3,'0'),saleId:s.id,product:s.product,region:s.region,month:s.month,amount:Math.round(s.amount*.08),reason:i%2?'Avería':'Vencimiento'}));
 const inventory=regions.flatMap((region,r)=>products.slice(0,6).map((p,i)=>({region,product:p.id,period:'2026-03',units:120+i*47+r*30})));
 const q=(v)=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const modules=[
 {id:'architecture',name:'Arquitectura y organización de datos',short:'Arquitectura',icon:'layers',
  promise:'Convertir cinco desarrollos aislados en un flujo trazable y reutilizable.',
  problem:'Cinco aplicaciones duplican extracción y reglas de ingresos; los cortes de datos no coinciden.',
  issue:'3 procesos leen el ERP · 2 fórmulas distintas · datos con cortes incompatibles.',
  topics:[
  ['Inventario de fuentes','Registrar sistema, propietario, granularidad, llave, frecuencia, horario, controles y cortes de información.','Sin contrato, no sabes si una ausencia es un cero, un retraso o un error de extracción.'],
  ['Diseño por capas','Separar extracción, transformación, presentación y consumo. Es un patrón de referencia, no un número obligatorio de capas.','Las aplicaciones finales no deberían repetir transformaciones comunes sin justificación.'],
  ['Reutilización de QVD','Compartir datos preparados para reducir consultas al origen; el uso de QVD por sí solo no garantiza buena arquitectura.','La lectura optimizada puede perderse si aplicas operaciones que descompriman registros.'],
  ['Nomenclatura y partición','Definir nombres de QVD, períodos de partición, vigencia, retención y reglas de versionamiento.','Particionar no siempre mejora rendimiento: depende del volumen y patrón de consulta.'],
  ['Dependencias y recargas','Secuenciar ERP → extracción → transformación → modelo → consumo y verificar el resultado de cada etapa.','El dashboard puede mostrar un corte antiguo aunque una recarga técnica haya terminado.'],
  ['Trazabilidad','Relacionar indicadores con fuentes, pasos de transformación y versión del modelo.','No publicar un KPI cuyo origen no se puede explicar.'],
  ['Gobierno técnico','Diferenciar permisos, ambientes, responsables y estrategia de recuperación.','El mínimo privilegio debe comprobarse en cada entorno.'],
  ['Decisiones de aislamiento','Centralizar reglas comunes, pero aislar procesos con frecuencias, costos o confidencialidad que lo requieren.','No existe una arquitectura única para todos los casos.']
  ],
  activities:[
   {id:'architect',title:'El arquitecto de datos',kind:'architecture',goal:'Diseñar un flujo que minimice extracciones duplicadas y centralice el cálculo comercial.',challenge:'El ERP solo estará disponible en una ventana restringida. ¿Dónde ubicas la extracción y las reglas comunes?'},
   {id:'lineage',title:'¿Dónde se rompió el dato?',kind:'lineage',goal:'Identificar la etapa responsable de la desactualización.',challenge:'ERP hasta el día 10, QVD hasta el 9 y aplicación hasta el 8. Investiga antes de corregir.'}
  ], docs:'https://help.qlik.com/en-US/cloud-services/Subsystems/Hub/Content/Sense_Hub/Scripting/QVD-files-scripting.htm'
 },
 {id:'model',name:'Modelamiento y motor asociativo',short:'Modelo asociativo',icon:'network',
  promise:'Conservar ventas y presupuesto correctos a pesar de sus diferentes niveles de detalle.',
  problem:'Un JOIN válido sintácticamente duplica el presupuesto de P01; el cumplimiento cae del 76,92 % al 47,62 %.',
  issue:'Ventas $5.000.000 · Presupuesto $6.500.000 · JOIN erróneo $10.500.000.',
  topics:[
  ['Granularidad','Una fila de ventas representa factura-producto; una fila de presupuesto representa producto-región-mes.','Filtrar por cliente no crea automáticamente un presupuesto por cliente.'],
  ['Estrella y copo de nieve','Evaluar cuándo conviene consolidar dimensiones y cuándo mantener sus jerarquías.','La legibilidad del modelo importa tanto como las cifras.'],
  ['Múltiples tablas de hechos','Ventas, devoluciones, presupuesto e inventario pueden tener distintos granos.','Evita un JOIN físico que replique medidas.'],
  ['Llaves y asociaciones','Identificar claves compartidas, compuestas, sintéticas y referencias circulares.','Una llave sintética requiere diagnóstico, no eliminación automática.'],
  ['JOIN, KEEP y Link Table','Elegir estructura según cardinalidad y semántica, no porque una opción sea siempre mejor.','Múltiples coincidencias pueden multiplicar filas en una unión.'],
  ['Estados asociativos','Valores seleccionados, posibles y excluidos cambian con el conjunto filtrado.','Una categoría de maestro sin venta no es automáticamente un dato faltante.'],
  ['Roles de fecha','Creación, compromiso y entrega representan preguntas diferentes; evalúa calendario canónico o roles explícitos.','El calendario canónico tampoco es una obligación universal.'],
  ['Integridad y Set Analysis','Probar duplicados, huérfanos, conteos y expresiones en contexto {$} frente a {1}.','Ignorar selecciones cambia el universo del KPI.'],
  ['Control de indicadores','Conciliar por granularidad con un valor externo antes y después de cambiar el modelo.','El resultado correcto del caso Norte enero es 76,92 %.']
  ],
  activities:[
   {id:'budget',title:'Rescata el modelo',kind:'budget',goal:'Recuperar $5.000.000 de ventas, $6.500.000 de presupuesto y cumplimiento de 76,92 %.',challenge:'Selecciona una estrategia de relación que no replique el presupuesto.'},
   {id:'associations',title:'Exploración de lo excluido',kind:'associations',goal:'Distinguir un producto sin venta de un registro perdido y comprobar estados de selección.',challenge:'P07 existe en el maestro y no tiene ventas. Selecciona región y producto para analizar el universo.'},
   {id:'dates',title:'El desafío de las fechas',kind:'dates',goal:'Conservar análisis comercial por creación y medir entregas tardías por compromiso.',challenge:'Tienes creación, fecha comprometida y entrega. ¿Cómo separas ambos análisis?'}
  ], docs:'https://help.qlik.com/en-US/cloud-services/Subsystems/Hub/Content/Sense_Hub/DataModeling/view-data-model.htm'
 },
 {id:'script',name:'Scripts de carga y transformación',short:'Scripts y cargas',icon:'code',
  promise:'Refactorizar scripts y sobrevivir a actualizaciones, bajas y fuentes defectuosas.',
  problem:'Consultas repetidas, costo histórico unido sin vigencia y un incremental que conserva facturas anuladas.',
  issue:'Sin pruebas de filas · reglas duplicadas · maestro P99 no homologado.',
  topics:[
  ['Estructura de script','Organizar configuración, variables, extracción, transformación, controles y limpieza de temporales.','Comentarios útiles explican decisiones y dependencias.'],
  ['LOAD y SELECT','Elegir qué computar en el origen y qué en Qlik considerando volumen y capacidades.','No ejecutar la misma lógica costosa en cada aplicación.'],
  ['Preceding y Resident LOAD','Distinguir encadenamiento de transformaciones frente a tablas intermedias materializadas.','Resident permite pasos explícitos, pero también consume recursos.'],
  ['JOIN, KEEP y ApplyMap','Validar unicidad, temporalidad y faltantes antes de incorporar atributos.','ApplyMap requiere un mapeo válido; no resuelve automáticamente un historial multivaluado.'],
  ['Lectura QVD optimizada','Separar cuando convenga lectura QVD y transformación, y medir tiempo total.','Transformaciones sobre la carga pueden desactivar la lectura optimizada.'],
  ['Incremental completo','Contemplar nuevas, modificadas y eliminadas usando identificador, marca de cambio y política de bajas.','Las fechas de creación no bastan para detectar todas las modificaciones.'],
  ['Normalización','Fechas, tipos, nulos, códigos y reglas de negocio requieren tratamiento explícito.','No convertir todos los nulos en cero por comodidad.'],
  ['TRACE y errores','Registrar conteos, alertas, dependencias y controles; distinguir error bloqueante de advertencia.','Recarga exitosa no equivale a prueba funcional.'],
  ['Reutilización y QVS','Diferenciar variables, archivos QVS e Include / Must_Include.','Las dependencias externas deben versionarse y probarse.'],
  ['Optimización verificable','Eliminar cálculos y campos innecesarios conservando resultados de negocio.','Script más corto no significa modelo más rápido.']
  ],
  activities:[
   {id:'refactor',title:'Duelo de scripts',kind:'refactor',goal:'Conservar la cifra neta y agregar controles sin multiplicar filas.',challenge:'Revisa el script original, cambia el enfoque y ejecuta un análisis estático didáctico.'},
   {id:'incremental',title:'Incremental bajo presión',kind:'incremental',goal:'Actualizar F002, insertar F003 y aplicar la anulación de F001 sin duplicados.',challenge:'Tres incidentes suceden después de la carga histórica.'},
   {id:'silent',title:'El script que falla silenciosamente',kind:'silent',goal:'Definir cuándo detener recarga y cuándo aislar datos defectuosos.',challenge:'Falta un archivo, llega un maestro vacío y P99 carece de homologación.'}
  ], docs:'https://help.qlik.com/en-US/cloud-services/Subsystems/Hub/Content/Sense_Hub/LoadData/use-QVD-files-incremental-load.htm'
 },
 {id:'performance',name:'Rendimiento y optimización',short:'Rendimiento',icon:'gauge',
  promise:'Diagnosticar por evidencia, optimizar sin alterar cifras y medir resultados.',
  problem:'Una app tarda en recargar, otra ocupa mucha memoria y una tercera responde lentamente a los filtros.',
  issue:'La causa raíz depende de recarga, estructura del modelo o costo de los objetos.',
  topics:[
  ['Tiempo de recarga','Diferenciar demora del origen, lectura de QVD, transformación y recarga final.','Un cambio de hardware no reemplaza el diagnóstico del script.'],
  ['Cardinalidad','Evaluar campos con muchos distintos, textos y timestamps innecesarios.','No eliminar el detalle que una necesidad de negocio realmente exige.'],
  ['Memoria y relaciones','Analizar tablas, asociaciones y granularidad con evidencia.','Una llave reducida puede ayudar en ciertos contextos; medir antes/después.'],
  ['Expresiones de alto costo','Investigar Aggr(), Count(DISTINCT), dimensiones calculadas y cálculos duplicados.','Precalcular no siempre preserva las selecciones dinámicas.'],
  ['Objetos y hojas','Priorizar pocas visualizaciones útiles; controlar tablas masivas y carga simultánea.','Cantidad de gráficos no equivale a riqueza analítica.'],
  ['Precálculos','Ubicar cálculos estables en preparación cuando conserve semántica.','Un precálculo incorrecto puede dar buen rendimiento y cifras equivocadas.'],
  ['Prueba comparable','Repetir mismas condiciones, dataset, filtros y contexto de infraestructura.','Los índices didácticos no son métricas del motor.'],
  ['Herramientas Cloud / Windows','Distinguir evaluación de rendimiento en Qlik Cloud y herramientas disponibles en Qlik Sense on Windows.','Documentar versión y capacidad del motor.']
  ],
  activities:[
   {id:'patients',title:'Consultorio de rendimiento',kind:'patients',goal:'Clasificar el síntoma y seleccionar la investigación correcta.',challenge:'Tres aplicaciones presentan cuellos de botella distintos.'},
   {id:'measure',title:'Optimización medible',kind:'measure',goal:'Construir una comparación controlada antes/después sin alterar el indicador.',challenge:'Registra valores simulados o tus propias mediciones y concilia el KPI.'},
   {id:'optdecide',title:'¿Optimizarías o no?',kind:'optdecide',goal:'Detectar cambios que mejoran rendimiento sin sacrificar validez.',challenge:'Decide qué investigar antes de intervenir cuatro situaciones.'}
  ], docs:'https://help.qlik.com/en-US/cloud-services/Subsystems/Hub/Content/Sense_Hub/Apps/app-performance-evaluation.htm'
 },
 {id:'standards',name:'Estándares y mantenimiento',short:'Gobierno técnico',icon:'clipboard',
  promise:'Hacer que otra persona pueda comprender, revisar y soportar tu desarrollo.',
  problem:'No hay catálogo de métricas ni control de versiones; las credenciales están en un script y dos KPIs difieren.',
  issue:'Una aplicación puede funcionar hoy y ser imposible de auditar mañana.',
  topics:[
  ['Nombres y convenciones','Acordar nombres de aplicaciones, tablas, QVD, campos técnicos y métricas.','Los estándares deben reducir ambigüedad, no multiplicar reglas vacías.'],
  ['Scripts legibles','Dividir por responsabilidades y comentar supuestos de negocio.','Documentar no equivale a comentar cada línea.'],
  ['Indicadores certificados','Definir fórmula, responsable, dimensión, corte, excepciones y validación.','Dos definiciones para el mismo KPI erosionan confianza.'],
  ['Elementos maestros','Reutilizar medidas y dimensiones con definiciones coherentes.','Cambios de indicador necesitan pruebas de regresión.'],
  ['Documentación técnica','Conservar fuentes, modelo, dependencias, controles y operación.','Un README sin trazabilidad real es insuficiente.'],
  ['Gestión de cambios','Registrar versión, motivo, pruebas, aprobaciones y reversión.','Una corrección no verificada puede perjudicar otras hojas.'],
  ['Pruebas y seguridad','Revisar conciliación, duplicados, huérfanos, permisos y reducción de datos.','Acceso a aplicación y Section Access cumplen funciones diferentes.'],
  ['Mantenimiento','Monitorear frescura, recargas, incidentes y transferencia de conocimiento.','Publicado no significa desatendido.']
  ],
  activities:[
   {id:'audit',title:'Auditoría cruzada de código',kind:'audit',goal:'Clasificar cinco defectos y justificar hallazgos bloqueantes.',challenge:'Revisa un desarrollo heredado con métricas, credenciales y llaves problemáticas.'},
   {id:'conventions',title:'Construyamos nuestro estándar',kind:'conventions',goal:'Definir nombres y criterios verificables para futuras aplicaciones.',challenge:'Configura convenciones y exporta una guía técnica de referencia.'}
  ], docs:'https://help.qlik.com/en-US/cloud-services/Subsystems/Hub/Content/Sense_Hub/Scripting/Security/manage-security-with-section-access.htm'
 },
 {id:'ux',name:'Visualización y experiencia de usuario',short:'Visualización',icon:'chart',
  promise:'Convertir gráficos dispersos en un recorrido que responde preguntas de negocio.',
  problem:'Una hoja con demasiados KPI, filtros ocultos, escalas confusas y colores sin significado.',
  issue:'El usuario no identifica qué región incumple ni cómo llegar a las facturas.',
  topics:[
  ['Decisión antes del gráfico','Definir pregunta, audiencia y acción esperada antes de seleccionar visualización.','Un gráfico atractivo sin decisión es decoración.'],
  ['Jerarquía de información','Separar síntesis, explicación y detalle para no saturar una sola pantalla.','Evitar repetición de KPI.'],
  ['Selección de objetos','Usar barras para comparaciones, líneas para tendencias y tablas para detalle.','Preferir la representación que conserve lectura precisa.'],
  ['KPIs con contexto','Mostrar período, unidad, meta y variación según las reglas de negocio.','Una cifra sin unidad y corte puede inducir error.'],
  ['Interacción asociativa','Mostrar filtros activos, navegación y estados de selección.','Evitar que un usuario confunda selección con ausencia de datos.'],
  ['Diseño visual','Aplicar contraste, tipografía legible, alineación y color semántico.','Nunca depender solo del color para comunicar estado.'],
  ['Tablas progresivas','Permitir llegar de KPI a producto, cliente y factura.','No cargar 10.000 filas de detalle en la vista inicial.'],
  ['Accesibilidad','Probar teclado, contraste, móvil y proyección.','No resolver todo reduciendo la tipografía.'],
  ['Rendimiento visual','Controlar objetos simultáneos y condiciones de cálculo.','Una buena UX también es una app responsiva.'],
  ['Pruebas sin instrucciones','Pedir a usuarios completar tareas sin intervención del desarrollador.','Registrar errores, rutas de navegación y decisiones.']
  ],
  activities:[
   {id:'redesign',title:'Rescata el dashboard',kind:'redesign',goal:'Rediseñar jerarquía y llegar de la región al producto que explica el resultado.',challenge:'Parte de una hoja saturada y decide qué conservar, destacar o mover a detalle.'},
   {id:'usability',title:'Prueba sin instrucciones',kind:'usability',goal:'Identificar región de menor cumplimiento, producto y factura que respaldan el hallazgo.',challenge:'Resuelve tres preguntas sin pistas, usando filtros y detalle.'}
  ], docs:'https://help.qlik.com/en-US/cloud-services/Subsystems/Hub/Content/Sense_Hub/Visualizations/create-viz-best-practices.htm'
 }
 ];
 window.STUDIO_DATA={products,clients,sales,budgets,returns,inventory,regions,months,modules,escape:q};
})();