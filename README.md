# Qlik Studio · Colanta — aplicación evolutiva de buenas prácticas

Aplicación interactiva de aprendizaje técnico desarrollada para Colanta, con un caso ficticio de distribución láctea que **evoluciona a medida que se corrigen seis problemas de desarrollo**. La interfaz está diseñada como espacio de trabajo de producto y no como sitio promocional o presentación para un expositor.

## Estructura funcional

La barra lateral permite acceder a las seis áreas. Arriba se alterna entre **Diagnóstico** (errores intencionales), **Laboratorio** (versión que se mejora al completar retos) y **Referencia** (resultado esperado). El menú, la cabecera y la selección de versión permanecen fijos; **solo se desplaza el panel central**. No se utilizan transiciones globales que muevan toda la página al cambiar de concepto o pulsar «Siguiente».

Cada práctica incluye: caso inicial, seis fundamentos técnicos desarrollados (36 en total), comparador de Qlik Script, mapa interactivo riesgo/buena práctica, reto y criterio de validación. La aplicación contiene 14 retos guiados, repartidos en las seis áreas.

| Área | Retos del caso |
| --- | --- |
| Arquitectura y organización de datos | El arquitecto de datos; ¿Dónde se rompió el dato? |
| Modelamiento y motor asociativo | El presupuesto multiplicado; Exploración de lo excluido; Desafío de fechas |
| Scripts y transformación | Duelo de scripts; Incremental bajo presión; El script que falla silenciosamente |
| Rendimiento | Consultorio de rendimiento; Optimización medible |
| Estándares y mantenimiento | Auditoría cruzada de código; Construyamos nuestro estándar |
| Visualización y UX | Rescata el dashboard; Prueba de usuario sin instrucciones |

## Caso de validación del presupuesto

Se reproduce exactamente el problema de modelamiento del diseño pedagógico:

| Registro | Producto | Ventas | Presupuesto en el producto |
| --- | --- | ---: | ---: |
| F001 | P01 | $2.000.000 | P01 → $4.000.000 |
| F002 | P01 | $1.000.000 | P01 → $4.000.000 |
| F003 | P02 | $2.000.000 | P02 → $2.500.000 |

**Control correcto:** ventas $5.000.000, presupuesto $6.500.000, cumplimiento 76,92 %.

**Con JOIN incorrecto:** presupuesto repetido por factura $10.500.000 y cumplimiento 47,62 %. El laboratorio permite corregir la estrategia y ver el cambio inmediatamente. El caso enseña a respetar la granularidad **producto-región-mes** del presupuesto, distinta del detalle factura-producto.

## Dataset

El entorno genera datos **sintéticos**, de forma reproducible, para regiones, productos, familias, clientes, ventas, devoluciones y presupuestos. No se extrae ni se expone información operativa real de Colanta.

Los ejemplos y reglas muestran conceptos técnicos de Qlik Sense, pero el entorno se ejecuta en JavaScript y **no utiliza el motor Qlik Sense real ni ejecuta un script Qlik en un servidor**. Los indicadores de rendimiento de los ejercicios son ilustraciones, no benchmarks.

## Archivos de la versión actual

- `index.html`: shell mínimo de la nueva aplicación.
- `colanta-evolving-v7.js`: estado del caso, datos ficticios, navegación y 14 retos con validación.
- `colanta-evolving-v7.css`: interfaz fija, diseño adaptable y panel central con desplazamiento independiente.
- `curriculum-v5.js`: fundamentos y ejemplos de código del programa.
- `studio-v6-content.js`: 18 ampliaciones técnicas para un total de 36 conceptos.
- `assets/colanta-logo.svg`: identidad gráfica suministrada en el desarrollo anterior.

La aplicación es estática y se puede publicar mediante la integración GitHub → Vercel, sin compilación ni servidor de datos. Para desarrollo local, utilizar un servidor HTTP estático.

## Pruebas realizadas

- Sintaxis y carga de JavaScript.
- Navegación y renderizado del espacio de trabajo.
- Alternancia de las tres versiones de la aplicación.
- Datos y métricas iniciales/corregidas del caso presupuestal.
- Filtros de familia, región y período.
- Navegación por conceptos, mapas, comparación de scripts y retos.
- Validación de decisiones y continuidad de los seis módulos.
- Conservación del desplazamiento en cambios de opciones, sin scroll global.
- Adaptación CSS para escritorio y dispositivos compactos.

Queda pendiente la inspección visual exhaustiva en navegadores físicos y la validación de scripts conceptuales directamente en Qlik. No usar las simulaciones como evidencia de performance productiva.

## Recursos oficiales

- [Qlik Help](https://help.qlik.com/en-US/cloud-services/)
- [Modelo de datos](https://help.qlik.com/en-US/cloud-services/Subsystems/Hub/Content/Sense_Hub/DataModeling/view-data-model.htm)
- [QVD](https://help.qlik.com/en-US/cloud-services/Subsystems/Hub/Content/Sense_Hub/Scripting/QVD-files-scripting.htm)
- [Visualización](https://help.qlik.com/en-US/cloud-services/Subsystems/Hub/Content/Sense_Hub/Visualizations/create-viz-best-practices.htm)

La versión previa permanece en las ramas de respaldo.
