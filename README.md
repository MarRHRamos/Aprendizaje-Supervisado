# Dashboard Interactivo de Aprendizaje Supervisado
---- URL: https://github.com/MarRHRamos/Aprendizaje-Supervisado
## Descripción del Proyecto
Este proyecto es un trabajo parcial de la unidad de aprendizaje "Aprendizaje Supervisado". Su objetivo principal es desarrollar un dashboard interactivo que integre y documente todos los algoritmos de modelos abordados durante la unidad. Busca consolidar el aprendizaje práctico mediante la implementación, visualización y análisis de los algoritmos estudiados.

## Requisitos y Características
El dashboard ha sido diseñado y desarrollado siguiendo los siguientes requisitos:

1.  **Integración de Algoritmos:** Incluye todos los algoritmos vistos en clase, organizados por tema o tipo de problema que resuelven.
    *   **Semana 1:** Fundamentos teóricos: Álgebra matricial, limpieza de datos antes de comenzar un algoritmo.
    *   **Semana 2:** Mínimos cuadrados, vectores y matrices.
    *   **Semana 3:** Regresión Lineal, Regularización, Regresión Ridge, Cálculo de matriz de covarianza, Detección de Multicolinealidad.
    *   **Semana 4:** Regresión Logística.
    *   **Semana 5:** Curva ROC.
    *   **Semana 6:** Árbol CART.

2.  **Especificación Técnica por Algoritmo:** Para cada algoritmo, se documenta:
    *   Las entradas requeridas, incluyendo tipo de dato, formato y restricciones.
    *   Las salidas esperadas, con ejemplos ilustrativos o visualizaciones si aplica.

3.  **Tecnología de Desarrollo:** Implementado como una aplicación web interactiva (HTML/CSS/JavaScript).

4.  **Documentación Complementaria:** Este archivo `README.md` describe el propósito de cada algoritmo, su contexto de aplicación y los criterios de validación o evaluación del modelo.

5.  **Pruebas y Ejemplos:** Incluye casos de prueba o simulaciones con datos (como `sample.csv`) para demostrar el comportamiento de los algoritmos.

## Mejoras Recientes en Interfaz y Rendimiento

*   **Diseño Moderno y Cohesivo:** Se ha renovado la interfaz de usuario con una paleta de colores más suave, tipografía mejorada, sombras sutiles en las tarjetas y una organización más clara de los elementos. La sección de resultados ahora presenta un estilo más limpio y legible.
*   **Web Workers para Responsividad:** Las operaciones intensivas como el parseo de archivos CSV grandes y la ejecución de algoritmos de Machine Learning ahora se realizan en un **Web Worker**. Esto asegura que la interfaz de usuario permanezca responsiva y no se congele, incluso al procesar conjuntos de datos considerables.
*   **Regresión Logística Implementada:** El algoritmo de Regresión Logística ha sido completamente implementado utilizando descenso de gradiente.
*   **Árbol CART Mejorado:**
    *   Ahora calcula y muestra el **coeficiente de determinación R2** para evaluar su rendimiento.
    *   La visualización del árbol es más informativa, mostrando el número de **muestras** y la **predicción** en cada nodo, lo que facilita la interpretación del modelo.

## Estructura del Proyecto
El proyecto está organizado de la siguiente manera:

*   `index.html`: El archivo principal HTML que estructura el dashboard.
*   `style.css`: Hoja de estilos CSS para la presentación visual del dashboard.
*   `script.js`: Archivo JavaScript principal que maneja la interacción con la UI y la comunicación con el Web Worker.
*   `worker.js`: Archivo JavaScript que contiene la lógica de procesamiento de datos y la implementación de los algoritmos de Machine Learning, ejecutándose en un hilo separado.
*   `data/`: Directorio que contiene los conjuntos de datos de ejemplo, como `sample.csv`, utilizados para las pruebas y demostraciones.
*   `estructura/`: (Pendiente de definir su contenido específico, pero podría albergar componentes reutilizables, módulos o recursos adicionales).

## Tecnologías Utilizadas
*   HTML5
*   CSS3
*   JavaScript
*   Bootstrap 5 (para el diseño responsivo)
*   Bootstrap Icons (para los iconos)
*   PapaParse (para el parseo de CSV)
*   Math.js (para operaciones de álgebra matricial)
*   Web Workers (para procesamiento en segundo plano)

## Cómo Ejecutar el Proyecto
Para visualizar y interactuar con el dashboard, sigue estos pasos:

1.  Clona o descarga este repositorio.
2.  Abre el archivo `index.html` en tu navegador web preferido (Chrome, Firefox, Edge, etc.).

No se requiere un servidor web para la funcionalidad básica, ya que es una aplicación de frontend puro.

## Limitaciones y Futuras Mejoras
*   **Volumen de Datos:** Aunque los Web Workers mejoran la responsividad, la cantidad máxima de datos que la aplicación puede manejar sigue limitada por la memoria RAM disponible en el navegador del usuario. Para análisis de "big data", se recomendaría una arquitectura con un backend dedicado.
*   **Curva ROC:** Implementar la funcionalidad y visualización de la Curva ROC para la Regresión Logística.
*   **Regresión Ridge Completa:** Desarrollar la implementación completa del algoritmo de Regresión Ridge.
*   **Árbol CART para Clasificación:** Adaptar el algoritmo de Árbol CART para problemas de clasificación.
*   **Inputs de Parámetros:** Añadir controles en la UI para que el usuario pueda ajustar los parámetros de los algoritmos (ej. `learningRate`, `iterations`, `maxDepth`).
*   **Visualizaciones Gráficas Avanzadas:** Integrar librerías de gráficos (ej. Chart.js) para visualizaciones más interactivas y detalladas de los resultados de los algoritmos (ej. gráficos de dispersión para regresión lineal, curvas ROC).

## Evaluación
La evaluación de este trabajo se basará en:
*   La correcta implementación funcional de los algoritmos.
*   La claridad en la presentación de entradas/salidas.
*   La organización y estética del dashboard.
*   La capacidad de explicar el funcionamiento de cada componente.
