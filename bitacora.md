# BITÁCORA DE APRENDIZAJE — CAFÉ ORIGEN ANALÍTICA

**Semana:** Resolución de problemas con arreglos. **Producto:** Motor Café Origen v1.0 (JavaScript/Node.js). **Periodo de trabajo:** días 1, 2 y 3 de la semana. **Estudiante:** [COMPLETAR]. **Clan y jornada:** [COMPLETAR]. **Repositorio GitHub:** [AGREGAR ENLACE].

> **Nota de transparencia:** este es un borrador técnico fundamentado en los enunciados de los 12 MiniRetos y en el código preparado y probado. Las mediciones registradas provienen de una ejecución de prueba incluida en `mediciones.json`; las acciones personales, dificultades efectivamente vividas, revisión de compañeros, fechas reales de trabajo y commits de GitHub deben ser revisadas/completadas por la estudiante. No se afirma que hayan ocurrido acciones humanas que todavía no se han evidenciado.

# Descripción general de la semana

El propósito fue transformar un historial de 12 ventas en un motor de análisis comercial que pudiera escalar a 100.000 registros. El Día 1 desarrolló el modelo de datos y los reportes de negocio (v0.1). El Día 2 estudió el costo temporal y espacial mediante Big O y produjo un diagnóstico (v0.2). El Día 3 aplicó Map, Set, complementos, dos punteros y ventana deslizante para optimizar el motor (v1.0). La tecnología utilizada en los archivos entregados es JavaScript con Node.js.

# DÍA 1 — Resolución de problemas con arreglos

**Objetivo general:** Construir el motor v0.1 con arreglos de objetos, recorridos, filtros, transformaciones, acumulaciones y agrupaciones; versionarlo en GitHub.

**Objetivos específicos:** modelar y explorar las ventas; calcular totales y máximos con ciclos; usar métodos para rankings y agrupaciones; integrar un reporte y depurar errores.

## MiniReto 1. Primer tueste: repositorio y datos

**Entrada:** doce registros con `id`, `fecha`, `cliente`, `producto`, `ciudad`, `cantidad` y `precio`. **Proceso:** representarlos sin cambiar la muestra en `src/datos.js` y examinarlos con `src/explorar.js`. **Salida:** 12 objetos exportados e inspección de calidad.

### Diccionario de datos

| Campo | Tipo en JavaScript | Significado |
|---|---|---|
| `id` | `number` | Número de registro |
| `fecha` | `string` | Fecha de venta `AAAA-MM-DD` |
| `cliente` | `string` | Identificador del comprador (`C01`, etc.) |
| `producto` | `string` | Nombre del artículo vendido |
| `ciudad` | `string` | Ciudad declarada en el origen |
| `cantidad` | `number` | Unidades de la operación |
| `precio` | `number` | Precio unitario en pesos colombianos |

### Casos borde detectados y decisión

1. Ciudad `medellín` frente a `Medellín` (y posibles espacios): **conservar el original** y normalizar con `trim().toLowerCase()` al comparar o agrupar.
2. Venta ID 8 con `cantidad = 0`: conservar el registro como evidencia; aporta cero ingresos y cero unidades y **no cuenta como venta válida** para el promedio.
3. Clientes repetidos (`C01`, `C02`, `C03`): no son registros duplicados; expresan compras recurrentes y se preservan para el informe.
4. Posibles consultas sin coincidencia: devolver `[]`, 0 o `null` según el contrato, evitando `NaN`/`undefined` no deseados.

**Verificación disponible:** `node src/explorar.js` muestra la tabla, primer/último registro y producto del índice 4. **Acciones del repositorio:** inicialización, enlace remoto y commit [VERIFICAR/COMPLETAR].

## MiniReto 2. Los números del día

**Patrón:** acumuladores, contadores y máximo con `for...of`; en las funciones principales se emplea `valorVenta(venta) = venta.cantidad * venta.precio`.

### Pseudocódigo de los indicadores

- **valorVenta:** recibir venta → multiplicar cantidad por precio → devolver importe.
- **totalVendido:** iniciar total=0 → recorrer ventas → sumar importe → devolver total.
- **unidadesVendidas:** iniciar unidades=0 → recorrer ventas → sumar cantidad → devolver unidades.
- **ventaMayor:** iniciar mayor=null → recorrer ventas → guardar primera → comparar importe actual con el mayor → devolver objeto o null.
- **ticketPromedio:** contar registros con cantidad>0 → si no hay válidos devolver 0 → dividir dinero vendido entre válidos.
- **ventasPorCiudad:** normalizar ciudad consultada → recorrer ventas → normalizar cada ciudad → acumular solo las coincidencias.

### Trazas a mano

**Traza 1: total monetario de las primeras tres ventas**

| Venta ID | Cantidad × precio | Acumulado |
|---:|---:|---:|
| Inicial | — | 0 |
| 1 | 2 × 42.000 = 84.000 | 84.000 |
| 2 | 1 × 26.000 = 26.000 | 110.000 |
| 3 | 1 × 95.000 = 95.000 | 205.000 |

**Traza 2: búsqueda del máximo (primeras cuatro ventas)**

| ID | Importe | Mayor después de visitar |
|---:|---:|---|
| 1 | 84.000 | ID 1 |
| 2 | 26.000 | ID 1 |
| 3 | 95.000 | ID 3 |
| 4 | 42.000 | ID 3 |

En los 12 registros, la mayor venta es la **ID 10**, con 4 × 42.000 = **168.000**. El total general es **985.000** y las unidades vendidas son **21**. El ticket promedio usa 11 ventas válidas: **985.000 / 11 ≈ 89.545,45**.

**Casos borde:** `ventaMayor([]) → null`, totales de `[] → 0`, `ticketPromedio([]) → 0`; para un registro se calcula el resultado de ese único objeto. La venta con cantidad 0 produce 0 y no suma al denominador del promedio.

## MiniReto 3. Del ciclo al método

Se reescribieron indicadores con `map`, `filter`, `reduce` y agrupaciones por objetos, sin alterar los datos originales. La verificación compara versiones equivalentes.

| Función | ¿Qué recorro? | ¿Qué filtro? | ¿Qué transformo? | ¿Qué acumulo? | ¿Cómo agrupo? |
|---|---|---|---|---|---|
| `totalVendidoM` | Todas las ventas | Nada | Venta a importe | Ingresos | No agrupa |
| `unidadesVendidasM` | Todas | Nada | Venta a cantidad | Unidades | No agrupa |
| `ventasPorCiudadM` | Todas | Ciudad normalizada | Venta a importe | Ingresos de ciudad | No agrupa |
| `totalPorCiudad` | Todas | Nada | Importe por registro | Dinero por ciudad | Objeto clave ciudad |
| `unidadesPorProducto` | Todas | Nada | Unidades por registro | Unidades por producto | Objeto clave producto |
| `topProductosPorValor` | Todas | Nada | Grupos a pares | Dinero por producto | Objeto y posterior ordenamiento |

**Resultados principales:** cuatro ciudades, sin doble Medellín; los tres productos más valiosos son **Origen Huila 500 g (294.000), Origen Sierra 500 g (225.000) y Prensa francesa (190.000)**. `sort()` se aplica a un arreglo de grupos nuevo, no al historial de ventas. Las pruebas incluyen la conservación del orden original.

## MiniReto 4. Analítica v0.1: reporte y depuración

Se integraron resumen, ciudades, unidades por producto, ranking de tres productos y resumen de un día con/sin ventas; se formatea moneda mediante `toLocaleString('es-CO')`.

### Registro de depuración técnica reproducible

**Caso A — grupo duplicado de Bogotá/Medellín:** síntoma: una ciudad puede aparecer dos veces con distinta capitalización o espacios. Entrada: `[{ciudad:' Bogotá ',cantidad:1,precio:26000},{ciudad:'bogotá',cantidad:1,precio:26000}]`. Hipótesis: las cadenas difieren aunque representan la misma ciudad. Prueba: agrupación de ese arreglo. Causa: comparación de textos sin normalización. Corrección: `trim().toLowerCase()` antes de agrupar; en salida se presenta capitalización uniforme. Resultado esperado: **Bogotá: 52.000** en un solo grupo.

**Caso B — ticket NaN en día vacío:** síntoma: dividir 0 entre 0 genera `NaN`. Entrada: `ventasDelDia(ventas,'2026-10-01') → []`. Hipótesis: no existen ventas válidas para el divisor. Prueba: `ticketPromedio([])`. Causa: división sin comprobar denominador. Corrección: devolver cero cuando cantidad válida es cero. Resultado: **0**, no `NaN`.

**Salida verificable:** `node src/reporte.js`; reporte y pruebas en `node src/verificar.js`. **Commit de v0.1:** [COMPLETAR CUANDO EXISTA].

# DÍA 2 — Análisis de algoritmos Big O

**Objetivo general:** analizar la eficiencia temporal y espacial de la versión v0.2 con tamaños crecientes y notación Big O.

**Objetivos específicos:** generar datos y contar operaciones; diagnosticar la versión cuadrática; medir memoria adicional; documentar `RENDIMIENTO.md`.

## MiniReto 5. ¿Cuánto cuesta cada reporte?

**Plan previo / predicción:** cuando `n` se multiplica por diez, el trabajo de `totalVendido`, `ventaMayor` y `totalPorCiudad` debe multiplicarse aproximadamente por diez, mientras `primeraVenta` permanece en una operación.

**Instrumentación:** cada función recibe opcionalmente un objeto `{ops:0}` y lo incrementa en las visitas; en `ventaMayor` también se cuenta cada comparación de importes. Esto **no representa todas las instrucciones internas del motor de JavaScript**, sino las operaciones elegidas para el experimento.

| n | Total | Mayor | Ciudad | Primera |
|---:|---:|---:|---:|---:|
| 100 | 100 | 199 | 100 | 1 |
| 1,000 | 1,000 | 1,999 | 1,000 | 1 |
| 10,000 | 10,000 | 19,999 | 10,000 | 1 |
| 100,000 | 100,000 | 199,999 | 100,000 | 1 |

**Comparación:** predicción consistente con los conteos. Clasificaciones: O(n), O(n), O(n), O(1) respectivamente. **Análisis:** una pasada por n ventas crece linealmente; acceder a la primera posición es constante. `src/generador.js` produce n objetos con clientes, ciudad, producto/costo correctos y cantidades de 1 a 5.

## MiniReto 6. El reporte que se volvió lento

**Entrada:** arreglo de ventas. **Salida:** identificadores de clientes que aparecen más de una vez sin duplicarlos. **Fuerza bruta:** cada venta se compara con las posteriores mediante dos ciclos anidados. **Resultado esperado del Día 1:** C01, C02, C03.

### Traza de cinco registros

`[C01, C02, C01, C03, C02]`. Las parejas de índices visitadas son `(0,1),(0,2),(0,3),(0,4),(1,2),(1,3),(1,4),(2,3),(2,4),(3,4)`. Son **10 comparaciones**. Para n: **n(n-1)/2**.

### Tabla de tiempos medidos en la ejecución guardada

| n | Parejas | Tiempo (ms) |
|---:|---:|---:|
| 1,000 | 499,500 | 4.8606 |
| 2,000 | 1,999,000 | 12.6183 |
| 4,000 | 7,998,000 | 53.5857 |
| 8,000 | 31,996,000 | 206.8264 |
| 16,000 | 127,992,000 | 959.0598 |

**Interpretación:** al duplicar n el número de comparaciones entre parejas tiende a multiplicarse por cuatro. Los tiempos pueden variar debido a distribución de clientes, `includes`, sistema y compilación del motor. **Costo oculto:** `recurrentes.includes` puede recorrer una lista de r recurrentes; una cota conservadora de peor caso total es O(n³), aunque las comparaciones entre parejas siempre son O(n²).

**Proyecciones basadas en la medición de 16.000:**

- **100,000 ventas:** `37463.27 ms`, es decir ~37.46 s, suponiendo crecimiento cuadrático.
- **1,000,000 ventas:** `3746327.34 ms`, es decir ~3746.33 s, suponiendo crecimiento cuadrático.

Estas son estimaciones, no tiempos ejecutados; pueden infravalorar el costo si aumenta el trabajo de `includes`. No se ejecutó la versión lenta sobre 100.000 ventas.

**Conclusión para la gerente:** el programa vuelve a revisar muchísimas parejas a medida que llegan más compras. El historial multiplica la cantidad de trabajo y el reporte deja de responder con rapidez. Conviene guardar lo que ya sabemos de cada cliente en vez de buscarlo de nuevo continuamente.

## MiniReto 7. Tiempo, memoria y cadenas de métodos

**Cadena:** `map` normaliza los n elementos → `filter` examina n → segundo `map` procesa m coincidencias → `reduce` procesa m importes. **Cuatro recorridos de etapa**, `2n+2m` visitas a elementos y **tres arreglos nuevos**, espacio O(n). Una pasada: un `for...of` de n ventas, **cero arreglos intermedios**, espacio O(1). Las dos soluciones son O(n) temporal porque m≤n y Big O elimina constantes.

**Decisión:** dejar `totalCiudadUnaPasada` como opción principal del motor final, porque procesa menos elementos por etapas y evita arreglos temporales grandes. `totalCiudadCadena` se mantiene para comparación y aprendizaje. La igualdad entre ambas se prueba con 10.000 registros en `src/verificar.js`.

**Espacio de las funciones:** se clasifica función por función en `RENDIMIENTO.md`. Un número en el acumulador requiere O(1); `filter`/`map` generalmente crean O(n) memoria; los diccionarios de ciudades/productos requieren O(c) u O(p), que pueden ser O(1) para el catálogo fijo, pero hasta O(n) si crece el número de claves únicas.

## MiniReto 8. Informe v0.2

Se preparó `RENDIMIENTO.md` con la clasificación, justificación, mediciones de operaciones y tiempos, proyecciones, riesgos, decisión de memoria y plan de optimización. **Riesgo principal:** `clientesRecurrentes` original. **Propuesta (sin implementarla en la fase v0.2):** utilizar estructuras de búsqueda para registrar clientes vistos y contar compras, evitando comparar cada venta contra las demás.

**Revisión de compañero:** [PENDIENTE DE RECIBIR UNA OBSERVACIÓN REAL]. **Respuesta y corrección:** [COMPLETAR DESPUÉS DE LA REVISIÓN]. **Commit de v0.2:** [VERIFICAR].

# DÍA 3 — Estrategias de resolución: Map, Set y técnicas de recorrido

**Objetivo general:** optimizar el motor con estructuras clave–valor, dos punteros y ventana deslizante; integrar y documentar la v1.0.

**Objetivos específicos:** reemplazar la búsqueda cuadrática; resolver complementos y frecuencias; aplicar ventana/dos punteros; publicar y verificar la versión final.

## MiniReto 9. Clientes recurrentes en tiempo lineal

### Método de resolución en seis fases

1. **Entender:** entrada: ventas con cliente; salida: clientes repetidos sin duplicados.
2. **Ejemplos:** `[C01,C02,C01] → [C01]`; vacío `[] → []`; una compra `[C01] → []`.
3. **Fuerza bruta:** comparar parejas: n(n−1)/2, costo cuadrático mínimo y posible costo de `includes`.
4. **Optimizar:** registrar `vistos` y `recurrentes` mediante `Set`, evitando revisar el historial anterior; como alternativa usar frecuencias en un `Map`.
5. **Implementar:** `clientesRecurrentesSet`, `comprasPorCliente` y `clientesRecurrentesMap`.
6. **Probar:** comparar arreglos ordenados con muestra y 5.000 generadas; confirmar C01, C02, C03.

### Tiempos de prueba

| n | Original (ms) | Set (ms) | Map (ms) |
|---:|---:|---:|---:|
| 1,000 | 2.9808 | 0.2043 | 0.3032 |
| 10,000 | 382.4283 | 1.7977 | 1.7550 |
| 100,000 | No medido | 31.2300 | 11.8109 |

**Complejidad esperada:** Set y Map O(n) tiempo, O(c) espacio. La velocidad mejora a costa de guardar información de clientes en memoria. Los tiempos observados en 100.000 ventas fueron inferiores a un segundo en este entorno.

## MiniReto 10. Combos y frecuencias

**Fuerza bruta:** comparar parejas de productos: O(p²). **Optimización con complementos:** `falta = valor - precio`, consultar `Map` de precios vistos, devolver productos si existe el complemento; O(p) tiempo esperado y O(p) espacio.

### Traza del combo de 87.000

| Producto actual | Precio | Complemento necesario | ¿En el Map de vistos? |
|---|---:|---:|---|
| Nariño 250 g | 26.000 | 61.000 | No; guardar 26.000 |
| Huila 500 g | 42.000 | 45.000 | No; guardar 42.000 |
| Sierra 500 g | 45.000 | 42.000 | **Sí: Huila + Sierra** |

**Pruebas:** 87.000 produce Huila + Sierra; 61.000 produce Nariño (26.000) + Taza de cerámica (35.000); valores sin pareja devuelven `null`. `productoEstrellaPorCiudad` usa un `Map` externo para ciudades y uno por ciudad para contar apariciones de nombres de producto, tiempo O(n) esperado; en empate gana el primer producto visto en esa ciudad. `primerClienteUnico` cuenta compras y luego recorre el historial desde el inicio; con los 12 registros resulta **C04** y usa O(n) tiempo esperado, O(c) espacio.

## MiniReto 11. Mejor racha y presupuesto exacto

**Fuerza bruta:** para cada inicio suma k días desde cero, O(nk). **Ventana deslizante:** suma los primeros k y para cada paso utiliza `suma += dias[i] - dias[i-k]`, O(n) temporal y O(1) espacio. Si `k < 1` o `k > n`, devuelve `null`. En empates se conserva la primera racha.

### Traza de las primeras tres ventanas de siete días de septiembre

Serie expresada en miles de pesos. Las tres primeras ventanas son:

- Días **1 a 7**: `320 + 410 + 280 + 390 + 510 + 620 + 700 = 3230` miles de pesos.
- Días **2 a 8**: `410 + 280 + 390 + 510 + 620 + 700 + 300 = 3210` miles de pesos.
- Días **3 a 9**: `280 + 390 + 510 + 620 + 700 + 300 + 290 = 3090` miles de pesos.

**Mejor semana de siete días:** inicio en día **24**, total **$3,670,000** COP. Se contrastó la fuerza bruta con la ventana deslizante, incluida una prueba de 100.000 días simulados.

**Dos punteros:** copiar y ordenar catálogo por precio; comparar el producto izquierdo (menor) y derecho (mayor). Si exceden presupuesto, disminuir `derecha`; si no, guardar mejor suma y avanzar `izquierda`. `sort` cuesta O(p log p); el recorrido con punteros cuesta O(p) y espacio de la copia O(p).

### Traza de presupuesto de 100.000 (precios ordenados: 18, 26, 35, 42, 45, 79, 95, 120 miles)

| Izquierda | Derecha | Suma | Movimiento |
|---:|---:|---:|---|
| 18 | 120 | 138 | Excede; derecha retrocede |
| 18 | 95 | 113 | Excede; derecha retrocede |
| 18 | 79 | 97 | Válido; guardar 97 y avanzar izquierda |
| 26 | 79 | 105 | Excede; derecha retrocede |
| 26 | 45 | 71 | Válido; avanzar izquierda |
| 35 | 45 | 80 | Válido; avanzar izquierda |
| 42 | 45 | 87 | Válido; finalizar |

**Resultado:** Filtros de papel x100 ($18.000) + Origen Huila 1 kg ($79.000) = **$97.000**. Para 140.000 se encuentra $140.000; para 40.000 no existe par. Los punteros nunca reutilizan la misma posición.

## MiniReto 12. Integración y lanzamiento v1.0

**Integración:** `src/reporte.js` usa la solución Set para recurrentes y añade productos estrella, combo, primer cliente único, mejor semana y presupuesto. `process.argv[2]` permite pasar tamaño del conjunto de prueba (`node src/reporte.js 100000`). La opción sin argumento conserva la muestra original de 12 registros.

**Comparación registrada:**

| n | v0.1 (ms) | v1.0 (ms) |
|---:|---:|---:|
| 10,000 | 23.9924 | 11.1574 |
| 100,000 | 30.0763 | 61.8242 |

**Interpretación responsable:** v1.0 no necesariamente tarda menos que v0.1 en el total, porque incorpora varias secciones nuevas. La mejora decisiva es sustituir el reporte cuadrático de recurrentes por Set o Map. La versión antigua se conserva para demostrar diferencias, pero no se ejecuta en el reporte v1.0. La ejecución de 100.000 registros se observó por debajo de cinco segundos en el entorno de prueba.

**Documentación final:** README.md explica instalación, comandos y propósito; RENDIMIENTO.md documenta complejidades, mediciones y riesgos; `verificar.js` comprueba resultados y casos borde.

**Verificación de clon limpio y push:** [PENDIENTE DE REALIZAR EN TU REPOSITORIO PERSONAL]. **Commits por minirreto:** [COMPLETAR EN GIT, NO CREAR HISTORIAL FICTICIO].

# Cierre y reflexión personal

Durante la semana se desarrolló la lógica de un producto que inicialmente calculaba indicadores comerciales y posteriormente pudo comparar su costo y sustituir las estrategias menos eficientes. El patrón principal de aprendizaje fue **entender → proponer → probar → medir → optimizar → documentar**. Los contadores y ciclos sirvieron como base para comprender por qué una búsqueda dentro de otra búsqueda es costosa. Set, Map y ventana deslizante permitieron reorganizar el trabajo y evitar operaciones repetidas.

**Dificultades personales realmente presentadas:** [ESCRIBIR CON TUS PROPIAS PALABRAS; NO INVENTAR].

**Qué comprendí mejor y qué necesito seguir practicando:** [COMPLETAR].

**Observación real de un compañero y mi respuesta:** [PENDIENTE].

## Evidencias y lista de entrega

- [ ] Verificar `node src/explorar.js`.
- [ ] Verificar `node src/verificar.js`.
- [ ] Ejecutar `node src/reporte.js` y `node src/reporte.js 100000`.
- [ ] Ejecutar `node src/medir.js` en mi propio equipo y adjuntar resultados reales.
- [ ] Revisión real de un compañero y respuesta documentada.
- [ ] Publicar README, RENDIMIENTO y bitácora.
- [ ] Registrar los 12 commits reales conforme al proceso y hacer push.
- [ ] Probar clon limpio del repositorio público.
