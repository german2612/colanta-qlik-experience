# Colanta · Buenas prácticas de desarrollo en Qlik Sense

Aplicación web de aprendizaje técnico, interactiva y autónoma. Su contenido está organizado en **seis prácticas** que se explican, experimentan y comprueban mediante un caso ficticio de distribución de productos lácteos.

## Programa

| Práctica | Qué se aprende | Actividad aplicada |
| --- | --- | --- |
| Arquitectura y organización de datos | Fuentes, capas, QVD, carga optimizada e incremental | Diseñar capas y diagnosticar una recarga |
| Modelamiento de datos y motor asociativo | Estados de selección, granularidad, llaves sintéticas y circularidad | Inspeccionar asociaciones y validar presupuesto centro-mes |
| Scripts de carga y transformación | Organización del script, JOIN, KEEP, Mapping y llaves | Diagnosticar el JOIN que multiplica ventas |
| Rendimiento de las aplicaciones | Memoria, cardinalidad, campos, QVD y evidencia de medición | Manipular variables y planear una prueba de rendimiento |
| Estándares, documentación y mantenimiento | Nombres, métricas, pruebas, permisos y Section Access | Evaluar riesgos y autorización de producción |
| Visualización y experiencia de usuario | Jerarquía, escalas, tipos de gráfico y patrón DAR | Corregir un dashboard y navegar los tres niveles |

**En cada práctica:** Comprender (tres conceptos técnicos con comparador), Experimentar (laboratorios reactivos) y Comprobar (dos decisiones con retroalimentación). Una **auditoría técnica final** integra cinco casos y permite descargar un checklist reutilizable.

## Datos

- 1.570 ventas sintéticas; 24 presupuestos centro-mes; cuatro centros de operación; clientes y productos ficticios.
- Distinguir las granularidades es parte intencional del problema. No se usan datos operativos reales de Colanta.
- Los cálculos pedagógicos en JavaScript no ejecutan Qlik Engine. Los índices de memoria/rendimiento ilustrativos no constituyen benchmarks.

## Tecnologías y archivos

- `index.html` — datos ficticios, simuladores y navegación.
- `curriculum-v5.js` — contenido técnico del programa (18 conceptos, 12 preguntas de comprobación).
- `curriculum-v5.css` — diseño para el recorrido educativo.
- `experience-v4.css` — capa base del diseño editorial.
- `vercel.json` — configuración de despliegue estático.

No requiere instalación, compilación, API keys ni sesión de Qlik.

## Revisión y publicación

Repositorio: `german2612/colanta-qlik-experience`, rama `main`.
Los cambios enviados a esta rama se publican automáticamente cuando Vercel tiene habilitada la integración Git.

Para desarrollo local: servir esta carpeta con un servidor estático (`python -m http.server 8080`) y abrir `http://localhost:8080`. No es recomendable abrir el HTML directamente desde disco, porque el currículo se carga como recurso JavaScript.

## Calidad y alcance

Validar accesos, que cada práctica muestre los tres momentos, navegación de todos los laboratorios, comparación de scripts, respuestas y su evaluación y cierre del caso integrador. La puntuación y la continuidad son locales a la sesión del navegador; no hay registro centralizado de participantes.

**Fuentes principales:** [Documentación de Qlik Cloud](https://help.qlik.com/en-US/cloud-services/), [QVD](https://help.qlik.com/en-US/cloud-services/Subsystems/Hub/Content/Sense_Hub/Scripting/QVD-files-scripting.htm), [modelo de datos](https://help.qlik.com/en-US/cloud-services/Subsystems/Hub/Content/Sense_Hub/DataModeling/view-data-model.htm), [rendimiento](https://help.qlik.com/en-US/cloud-services/Subsystems/Hub/Content/Sense_Hub/Apps/app-performance.htm) y [visualización](https://help.qlik.com/en-US/cloud-services/Subsystems/Hub/Content/Sense_Hub/Visualizations/create-viz-best-practices.htm).

Se trata de un entorno educativo independiente; no suplanta Qlik ni afirma utilizar su motor real.
