# Revisión visual y editorial de los 36 fundamentos — Qlik Studio Colanta v28

**Fecha de la intervención:** 12 de diciembre de 2026. **Resultado de regresión:** 36/36 componentes visibles en Chromium; los 18 talleres renovados y el banco de 60 preguntas siguen disponibles.

## Dictamen

Se comprobó el contenido y comportamiento visual de los 36 fundamentos. El recorrido en Chromium utilizó **las páginas JavaScript y CSS realmente publicadas en Vercel**, con una sesión autenticada simulada mediante interceptación local de llamadas API. **No se utilizó una contraseña real ni se modificaron datos de Neon.**

Resultado: los 36 fundamentos se abrieron correctamente, sin errores JavaScript durante el recorrido, sin desbordamiento horizontal en el contenedor de sus laboratorios, sin paneles explicativos repetidos y con botones de al menos 13 px en los componentes inspeccionados. La prueba de 390 px no detectó scroll horizontal en la página.

**Alcance del OK:** estructura, textos revisados, renderizado e interacción principal simulada. No significa que las evaluaciones se hayan enviado con un usuario real, que los gráficos ejecuten Qlik Engine, ni que toda la app haya pasado una auditoría de accesibilidad con usuarios.

## Hallazgos de las tres capturas aportadas

| Captura | Problema detectado | Corrección aplicada |
|---|---|---|
| 6.1 Comparación por centro | Cabecera amplia, tres explicaciones redundantes, controles y leyendas pequeños. Colores distintos para barras de una misma medida. | Encabezado compacto, eliminación de las tarjetas redundantes, textos mayores, barras en una familia de verde y etiquetas de gráfico más claras. |
| 6.1 Tendencia mensual | Los seis puntos del gráfico de líneas quedaban fuera del SVG: la escala suponía un máximo de 160 M y las ventas estaban entre 390 y 447 M. | Escala automática a partir de los datos; los seis puntos ahora aparecen dentro del área visible. |
| 3.1 Archivos QVS | La explicación de responsabilidad se presentaba como un KPI demasiado grande y el script principal siempre ocupaba espacio. | Tarjeta compacta con propósito del archivo, código seleccionado y script de inclusión bajo un desplegable. |

## Revisión editorial

- **22 fundamentos ajustados:** textos de problema, explicación, decisión y ejemplo donde el lenguaje era excesivamente formal o abstracto.
- **14 fundamentos conservados:** su redacción ya era suficientemente natural, clara y pertinente.
- **36 explicaciones adicionales mejoradas:** 19 frases del conjunto v26 y 17 del conjunto v26.1; se quitaron formulaciones innecesariamente académicas sobre JOIN, KEEP, Mapping, IntervalMatch, validaciones, fechas, QVS, versionamiento y publicación.
- Se conservaron los nombres técnicos indispensables y el sentido de los ejemplos. No se cambiaron datos reales, fórmulas de calificación ni preguntas.

### Ejemplos

**Antes:** «Una combinación física no es equivalente a una búsqueda, a una reducción de conjuntos ni a una unión temporal».

**Ahora:** «No uses JOIN para todo. Primero identifica si necesitas unir tablas, buscar un valor, reducir registros o relacionar fechas con períodos de vigencia».

**Antes:** «Relaciona fecha con rangos vigentes; después se necesita asociar Costo y comprobar intervalos solapados y huecos».

**Ahora:** «Busca qué costo estaba vigente en la fecha de cada factura. Después incorpora Costo y comprueba que ninguna fecha tenga dos costos ni se quede sin uno».

## Matriz de los 36 fundamentos

| ID | Fundamento | Redacción | Revisión de interfaz |
|---|---|---|---|
| 1.1 | Capas con propósito | Conservada | OK · Chromium de solo lectura |
| 1.2 | Marca de agua y cambios tardíos | Reescrita | OK · Chromium de solo lectura |
| 1.3 | QVD y cargas optimizadas | Conservada | OK · Chromium de solo lectura |
| 1.4 | Dependencias y consistencia de cortes | Reescrita | OK · Chromium de solo lectura |
| 1.5 | Incrementalidad con integridad | Reescrita | OK · Chromium de solo lectura |
| 1.6 | Calidad de datos: ventas sin producto en el maestro | Conservada | OK · Chromium de solo lectura |
| 2.1 | Cómo funciona la asociación | Reescrita | OK · Chromium de solo lectura |
| 2.2 | Familia histórica y vigencias | Reescrita | OK · Chromium de solo lectura |
| 2.3 | Llaves sintéticas y caminos ambiguos | Conservada | OK · Chromium de solo lectura |
| 2.4 | Tablas de enlace para múltiples hechos | Reescrita | OK · Chromium de solo lectura |
| 2.5 | Hechos con distinta granularidad | Conservada | OK · Chromium de solo lectura |
| 2.6 | Diagnosticar selecciones y valores excluidos | Reescrita | OK · Chromium de solo lectura |
| 3.1 | Organizar scripts QVS reutilizables | Reescrita | OK · Chromium de solo lectura |
| 3.2 | Fechas, números y ausencias | Reescrita | OK · Chromium de solo lectura |
| 3.3 | Elegir JOIN, KEEP, Mapping o IntervalMatch | Reescrita | OK · Chromium de solo lectura |
| 3.4 | Controles y resultado de recarga | Reescrita | OK · Chromium de solo lectura |
| 3.5 | Llaves y conversiones | Conservada | OK · Chromium de solo lectura |
| 3.6 | Preceding LOAD frente a RESIDENT | Reescrita | OK · Chromium de solo lectura |
| 4.1 | No confundir indicadores de rendimiento | Conservada | OK · Chromium de solo lectura |
| 4.2 | Condición de cálculo frente a optimización | Reescrita | OK · Chromium de solo lectura |
| 4.3 | Cardinalidad y estructuras | Reescrita | OK · Chromium de solo lectura |
| 4.4 | Elegir qué datos cargar | Conservada | OK · Chromium de solo lectura |
| 4.5 | Precalcular o resolver en el objeto | Reescrita | OK · Chromium de solo lectura |
| 4.6 | Pruebas de rendimiento justas | Conservada | OK · Chromium de solo lectura |
| 5.1 | Convenciones y estructura de desarrollo | Reescrita | OK · Chromium de solo lectura |
| 5.2 | Catálogo de indicadores | Conservada | OK · Chromium de solo lectura |
| 5.3 | Puerta de aceptación DEV · QA · PROD | Reescrita | OK · Chromium de solo lectura |
| 5.4 | Control de versiones y reversión | Reescrita | OK · Chromium de solo lectura |
| 5.5 | Seguridad y mantenibilidad | Reescrita | OK · Chromium de solo lectura |
| 5.6 | Frescura, corte y monitoreo | Reescrita | OK · Chromium de solo lectura |
| 6.1 | Elegir el gráfico según la pregunta | Conservada | OK · Chromium de solo lectura |
| 6.2 | Comparaciones independientes con estados alternos | Conservada | OK · Chromium de solo lectura |
| 6.3 | Color por expresión y significado de los indicadores | Conservada | OK · Chromium de solo lectura |
| 6.4 | Responsive: prioridad de información | Reescrita | OK · Chromium de solo lectura |
| 6.5 | DAR: navegar según necesidad | Conservada | OK · Chromium de solo lectura |
| 6.6 | Comparación temporal y decisiones con Set Analysis | Reescrita | OK · Chromium de solo lectura |

## Evidencias técnicas

- **Prueba principal 36/36:** https://github.com/german2612/colanta-qlik-experience/actions/runs/49017529392
- **Regresión de lógica:** https://github.com/german2612/colanta-qlik-experience/actions/runs/49017529319
- **Prueba del dominio y conexión Neon:** https://github.com/german2612/colanta-qlik-experience/actions/runs/49017529398
- Las capturas incluyen 2.4, 3.1, 6.1, 6.4, 6.6 y un estado móvil.
- En 6.1 se comprobaron las alturas de los seis puntos de la línea dentro del `viewBox`; el gráfico ya no sale del área de dibujo.

## Aspectos todavía no certificados

1. La sesión fue simulada localmente en el navegador: no se realizaron pruebas autenticadas con cuentas reales, ni cambios a usuarios o intentos.
2. La prueba móvil de 390 px corresponde a una pantalla representativa, no a los 36 fundamentos individualmente.
3. No se validó la legibilidad mediante un proyector físico ni mediante un lector de pantalla.
4. Los laboratorios siguen siendo simulaciones web: el código de Qlik debe comprobarse por separado dentro del producto Qlik Sense.
5. Algunos talleres avanzados tienen código o tablas largos; el scroll es intencional. No se eliminó información técnica para hacerlos artificialmente cortos.
6. El pipeline histórico de GitHub Pages puede mostrar fallo por configuración de Pages; no afecta al despliegue en Vercel. Los dos proyectos Vercel y su prueba de salud están comprobados.

**Resultado:** OK técnico y de renderizado para 36/36; la aprobación absoluta del diseño en sesión real queda condicionada a las validaciones indicadas.