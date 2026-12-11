// Scoring is intentionally server-side. The browser supplies only the actions.
const modules=[
  ['Arquitectura y organización de datos',[
    ['Ventas obtiene datos del conjunto compartido',15,a=>a?.apps?.Ventas==='qvd'],
    ['Margen obtiene datos del conjunto compartido',15,a=>a?.apps?.Margen==='qvd'],
    ['Distribución obtiene datos del conjunto compartido',15,a=>a?.apps?.Distribucion==='qvd'],
    ['Regla de venta neta definida una sola vez',25,a=>a?.rule==='central'],
    ['Se realiza una conciliación con el ERP',15,a=>a?.reconciliation===true],
    ['La actualización respeta el orden de cargas',15,a=>a?.dependency==='orchestrated']
  ]],
  ['Modelamiento y motor asociativo',[
    ['Hechos vinculados sin replicar presupuesto',20,a=>a?.link==='associate'],
    ['Granularidad por producto y período',20,a=>a?.grain==='product_month'],
    ['Presupuesto conservado en tabla independiente',20,a=>a?.budgetTreatment==='separate'],
    ['Presupuesto aprobado de $6.500.000',20,a=>Number(a?.budget)===6500000],
    ['Cumplimiento recalculado con F004 (89,23 %)',20,a=>Math.abs(Number(a?.compliance)-89.23)<0.015]
  ]],
  ['Scripts de carga y transformación',[
    ['F001 anulada se excluye',20,a=>a?.f001==='exclude'],
    ['F002 se reemplaza por la última versión',20,a=>a?.f002==='replace'],
    ['F003 repetida se conserva una sola vez',20,a=>a?.f003==='keep'],
    ['Se concilian $220.000 de dos facturas',40,a=>Number(a?.total)===220000]
  ]],
  ['Rendimiento y optimización',[
    ['Reconoce que dos volúmenes distintos no son comparables',25,a=>a?.comparable==='no'],
    ['Plantea una prueba con igual volumen y entorno',25,a=>a?.next==='equal'],
    ['Evalúa recarga, memoria y latencia de objetos',25,a=>Array.isArray(a?.dimensions)&&a.dimensions.length===3&&['reload','memory','objects'].every(k=>a.dimensions.includes(k))],
    ['No atribuye una mejora sin evidencia',25,a=>a?.conclusion==='not_proven']
  ]],
  ['Estándares, documentación y mantenimiento',[
    ['Define el propietario del KPI',25,a=>a?.owner==='assign'],
    ['Unifica la métrica como medida maestra',25,a=>a?.metric==='master'],
    ['Concilia cifras contra la fuente',25,a=>a?.reconciliation==='check'],
    ['Prueba reducción de datos por perfil',25,a=>a?.access==='section']
  ]],
  ['Visualización y experiencia de usuario',[
    ['Utiliza un gráfico comparativo adecuado',25,a=>a?.chart==='bar'],
    ['Prioriza ventas, presupuesto y cumplimiento',25,a=>Array.isArray(a?.kpis)&&a.kpis.length===3&&['sales','budget','compliance'].every(k=>a.kpis.includes(k))],
    ['Identifica la región de menor cumplimiento',25,a=>a?.region==='Costa'],
    ['Calcula la desviación de $29.000.000',25,a=>Number(a?.gap)===29000000]
  ]]
];
export const moduleNames=modules.map(m=>m[0]);
export function gradeAssessment(moduleId,answers){
 if(!Number.isInteger(moduleId)||moduleId<0||moduleId>=modules.length)throw new Error('Módulo inválido');
 if(!answers||typeof answers!=='object'||Array.isArray(answers))throw new Error('Respuestas inválidas');
 const metrics=modules[moduleId][1].map(([label,points,test])=>{
   let passed=false;
   try{passed=Boolean(test(answers));}catch{passed=false;}
   return {label,points,earned:passed?points:0,passed};
 });
 const score=metrics.reduce((sum,m)=>sum+m.earned,0);
 return {moduleId,module:modules[moduleId][0],score,passed:score>=80,metrics};
}
