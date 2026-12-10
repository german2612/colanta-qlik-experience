# Qlik Sense Practice Studio · Colanta

**Aplicación web interactiva con apariencia y navegación de producto**, creada para enseñar y aplicar buenas prácticas de desarrollo en Qlik Sense. Se presenta como un estudio de desarrollo: no como presentación, página promocional ni material para un instructor.

## Experiencia v6

- **Centro de desarrollo:** panorama de seis áreas y monitor comercial que responde a filtros sobre ventas sintéticas.
- **Fundamentos:** 36 conceptos técnicos (seis por práctica), diagramas manipulables, ejemplos de negocio y fragmentos de script comparados antes/después. Cada concepto indica riesgo, recomendación y evidencia esperada.
- **Laboratorios:** 23 prácticas, con una misión explícita, simulador y panel de verificación. Seis experiencias principales se rediseñaron como mesas de trabajo especializadas.
- **Comprobación:** 12 decisiones comentadas (dos por práctica). El avance se conserva en sesión.
- **Auditoría final:** cinco casos técnicos con evaluación y checklist descargable.
- **Herramientas:** explorador de datos, biblioteca de términos y búsqueda de conceptos (Ctrl+K).

### Las seis prácticas

1. Arquitectura y organización de datos: fuentes, capas, QVD e incrementalidad.
2. Modelamiento y motor asociativo: asociaciones, llaves, granularidad, presupuestos y selecciones.
3. Scripts de carga y transformación: estructura, JOIN/KEEP/Mapping, claves, fechas y pruebas.
4. Rendimiento y optimización: cardinalidad, memoria, evaluación de objetos y protocolo de pruebas.
5. Estándares, documentación y mantenimiento: calidad, indicadores, seguridad, Section Access y operación.
6. Visualización y experiencia: jerarquía, contexto, gráficos, escalas, selección y patrón DAR.

## Caso común

Operación ficticia de productos lácteos, con 1.570 ventas, 24 presupuestos, cuatro centros y catálogos sintéticos. Las ventas tienen granularidad por transacción-producto y los presupuestos por centro-mes. Este contraste permite enseñar por qué las decisiones técnicas pueden afectar los resultados de negocio.

**No hay integración con sistemas reales de Colanta ni acceso a datos privados.** Los ejercicios son cálculos educativos implementados en JavaScript; no ejecutan el motor Qlik Sense. Los índices de rendimiento son abstractos, no predicciones de RAM, bytes o tiempos.

## Implementación

El sitio se sirve como aplicación estática desde Vercel con código fuente en GitHub:

- `index.html`: estructura y simuladores originales reutilizados.
- `curriculum-v5.js`: currículo técnico de referencia.
- `studio-v6-content.js`: 18 conceptos nuevos y glosario, complementa a 36.
- `studio-v6.js`: interfaz principal, flujo de práctica, misión, datos y verificador.
- `studio-v6.css`: diseño de aplicación, layout adaptable, transiciones y talleres especializados.
- `experience-v4.css` y `curriculum-v5.css`: estilos heredados para simuladores no migrados.

El repositorio utiliza HTML, CSS y JavaScript sin dependencia de un proceso de compilación ni credenciales. Para servirlo localmente ejecuta `python -m http.server 8080` desde la raíz y visita `http://localhost:8080`. Abrir `index.html` directamente desde disco no es el método recomendado porque otros módulos JS se cargan por rutas relativas.

## Validación realizada

- Inicio, seis módulos, 36 conceptos y 23 accesos a talleres.
- Casos interactivos destacados para arquitectura, asociación, JOIN, rendimiento, gobierno y visualización.
- Doce preguntas con retroalimentación por práctica, auditoría final y herramientas de datos.
- Búsqueda y enlaces entre etapas.
- Sintaxis JavaScript verificada en la versión publicada.

**Alcance de estas verificaciones:** pruebas automatizadas de renderizado, estado y flujo de acciones. Se requiere una inspección visual final en navegador real y pruebas específicas en Qlik Engine antes de usar patrones conceptuales como código productivo.

## Documentación técnica oficial

- [Qlik Cloud · documentación general](https://help.qlik.com/en-US/cloud-services/)
- [Modelo de datos y rendimiento](https://help.qlik.com/en-US/cloud-services/Subsystems/Hub/Content/Sense_Hub/DataModeling/view-data-model.htm)
- [Optimización de aplicaciones](https://help.qlik.com/en-US/cloud-services/Subsystems/Hub/Content/Sense_Hub/Apps/app-performance.htm)
- [Buenas prácticas de visualización](https://help.qlik.com/en-US/cloud-services/Subsystems/Hub/Content/Sense_Hub/Visualizations/create-viz-best-practices.htm)

## Versiones

- `main`: interfaz de producto v6.
- `respaldo-v5`: currículo y diseño anterior.
- `respaldo-v3`: interfaz previa.

Los commits en `main` se despliegan automáticamente al proyecto Vercel conectado.
